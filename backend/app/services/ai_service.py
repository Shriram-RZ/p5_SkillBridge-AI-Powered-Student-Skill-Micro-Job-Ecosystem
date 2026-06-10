from __future__ import annotations

import json
import logging
import re
from collections.abc import AsyncIterator
from typing import Any

import httpx
from tenacity import (
    AsyncRetrying,
    retry_if_exception_type,
    stop_after_attempt,
    wait_exponential,
)

from app.core.config import settings

logger = logging.getLogger(__name__)


class AIServiceError(RuntimeError):
    """Terminal AI failure. Routes translate this into a 502 response."""


class AIRetryableError(AIServiceError):
    """Transient upstream failure (5xx) worth retrying."""


class GroqService:
    """Thin wrapper around the Groq OpenAI-compatible chat completions API.

    Implements:
      - Retry with exponential backoff (network errors and upstream 5xx only)
      - Structured JSON output enforcement (extracts the first JSON block)
      - Streaming for chat experiences (Server-Sent style chunks)
      - Token-aware truncation for very long inputs
      - All failures surface as AIServiceError so routes can map them to 502
    """

    def __init__(
        self,
        api_key: str | None = None,
        model: str | None = None,
        base_url: str | None = None,
    ) -> None:
        self.api_key = api_key or settings.GROQ_API_KEY
        self.model = model or settings.GROQ_MODEL
        self.base_url = base_url or settings.GROQ_BASE_URL

    @property
    def _headers(self) -> dict[str, str]:
        return {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self.api_key}",
        }

    @staticmethod
    def _truncate(text: str, max_chars: int = 24_000) -> str:
        if len(text) <= max_chars:
            return text
        head = text[: max_chars // 2]
        tail = text[-max_chars // 2 :]
        return head + "\n…\n[truncated]\n…\n" + tail

    @staticmethod
    def _extract_text(payload: dict[str, Any]) -> str:
        try:
            return payload["choices"][0]["message"]["content"] or ""
        except (KeyError, IndexError, TypeError):
            return ""

    @staticmethod
    def _extract_stream_text(payload: dict[str, Any]) -> str:
        try:
            return payload["choices"][0]["delta"].get("content") or ""
        except (KeyError, IndexError, TypeError):
            return ""

    @staticmethod
    def _upstream_detail(resp: httpx.Response) -> str:
        """Pull a human-readable error message out of a Groq error body."""
        try:
            data = resp.json()
            msg = data.get("error", {}).get("message")
            if msg:
                return str(msg)[:300]
        except Exception:  # noqa: BLE001
            pass
        return resp.text[:300]

    @staticmethod
    def _extract_json(raw: str) -> dict | list | None:
        """Extract the first JSON object/array from a possibly-fenced response."""
        if not raw:
            return None
        fenced = re.search(r"```(?:json)?\s*([\s\S]*?)```", raw)
        candidate = fenced.group(1) if fenced else raw
        for opener, closer in (("{", "}"), ("[", "]")):
            start = candidate.find(opener)
            end = candidate.rfind(closer)
            if start != -1 and end != -1 and end > start:
                snippet = candidate[start : end + 1]
                try:
                    return json.loads(snippet)
                except json.JSONDecodeError:
                    continue
        return None

    def _build_body(
        self,
        prompt: str,
        *,
        system: str | None = None,
        temperature: float = 0.7,
        json_mode: bool = False,
        stream: bool = False,
    ) -> dict[str, Any]:
        prompt = self._truncate(prompt)
        if json_mode and "json" not in prompt.lower() and "json" not in (system or "").lower():
            # Groq (like OpenAI) requires the word "JSON" in the messages
            # when response_format json_object is requested.
            prompt += "\n\nRespond with a single valid JSON object."

        messages: list[dict[str, str]] = []
        if system:
            messages.append({"role": "system", "content": system})
        messages.append({"role": "user", "content": prompt})

        body: dict[str, Any] = {
            "model": self.model,
            "messages": messages,
            "temperature": temperature,
            "top_p": 0.95,
            "max_tokens": 4096,
        }
        if json_mode:
            body["response_format"] = {"type": "json_object"}
        if stream:
            body["stream"] = True
        return body

    async def generate(
        self,
        prompt: str,
        *,
        system: str | None = None,
        temperature: float = 0.7,
        json_mode: bool = False,
    ) -> str:
        if not self.api_key:
            raise AIServiceError(
                "GROQ_API_KEY is not configured. Add it to your .env and restart the backend."
            )

        url = f"{self.base_url}/chat/completions"
        body = self._build_body(prompt, system=system, temperature=temperature, json_mode=json_mode)

        try:
            async for attempt in AsyncRetrying(
                stop=stop_after_attempt(3),
                wait=wait_exponential(multiplier=1, min=1, max=10),
                retry=retry_if_exception_type((httpx.TransportError, AIRetryableError)),
                reraise=True,
            ):
                with attempt:
                    async with httpx.AsyncClient(timeout=60.0) as client:
                        resp = await client.post(url, headers=self._headers, json=body)
                        if resp.status_code >= 500:
                            raise AIRetryableError(f"Groq upstream error: {resp.status_code}")
                        if resp.status_code >= 400:
                            detail = self._upstream_detail(resp)
                            logger.warning("Groq error %s: %s", resp.status_code, detail)
                            raise AIServiceError(f"Groq error {resp.status_code}: {detail}")
                        return self._extract_text(resp.json())
        except AIServiceError:
            raise
        except Exception as exc:  # noqa: BLE001 - translate everything to a clean 502
            raise AIServiceError(f"Could not reach Groq API: {exc}") from exc
        return ""  # pragma: no cover

    async def generate_json(
        self,
        prompt: str,
        *,
        system: str | None = None,
        temperature: float = 0.4,
    ) -> dict | list:
        raw = await self.generate(prompt, system=system, temperature=temperature, json_mode=True)
        parsed = self._extract_json(raw)
        if parsed is None:
            logger.warning("Failed to parse JSON from Groq response: %s", raw[:300])
            raise AIServiceError("AI returned non-JSON output")
        return parsed

    async def stream(
        self,
        prompt: str,
        *,
        system: str | None = None,
        temperature: float = 0.7,
    ) -> AsyncIterator[str]:
        if not self.api_key:
            raise AIServiceError(
                "GROQ_API_KEY is not configured. Add it to your .env and restart the backend."
            )

        url = f"{self.base_url}/chat/completions"
        body = self._build_body(prompt, system=system, temperature=temperature, stream=True)

        try:
            async with httpx.AsyncClient(timeout=120.0) as client:
                async with client.stream("POST", url, headers=self._headers, json=body) as resp:
                    if resp.status_code >= 400:
                        await resp.aread()
                        raise AIServiceError(
                            f"Groq error {resp.status_code}: {self._upstream_detail(resp)}"
                        )
                    async for line in resp.aiter_lines():
                        if not line or not line.startswith("data:"):
                            continue
                        payload = line[5:].strip()
                        if not payload or payload == "[DONE]":
                            continue
                        try:
                            chunk = json.loads(payload)
                        except json.JSONDecodeError:
                            continue
                        text = self._extract_stream_text(chunk)
                        if text:
                            yield text
        except AIServiceError:
            raise
        except Exception as exc:  # noqa: BLE001 - translate everything to a clean 502
            raise AIServiceError(f"Could not reach Groq API: {exc}") from exc


ai_service = GroqService()
