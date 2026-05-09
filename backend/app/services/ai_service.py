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
    pass


class GeminiService:
    """Thin wrapper around the Gemini Flash REST API.

    Implements:
      - Retry with exponential backoff
      - Structured JSON output enforcement (extracts the first JSON block)
      - Streaming for chat experiences (Server-Sent style chunks)
      - Token-aware truncation for very long inputs
    """

    def __init__(
        self,
        api_key: str | None = None,
        model: str | None = None,
        base_url: str | None = None,
    ) -> None:
        self.api_key = api_key or settings.GEMINI_API_KEY
        self.model = model or settings.GEMINI_MODEL
        self.base_url = base_url or settings.GEMINI_BASE_URL

    @property
    def _headers(self) -> dict[str, str]:
        return {
            "Content-Type": "application/json",
            "X-goog-api-key": self.api_key,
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
            return payload["candidates"][0]["content"]["parts"][0]["text"]
        except (KeyError, IndexError, TypeError):
            return ""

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
    ) -> dict[str, Any]:
        body: dict[str, Any] = {
            "contents": [{"parts": [{"text": self._truncate(prompt)}]}],
            "generationConfig": {
                "temperature": temperature,
                "topP": 0.95,
                "maxOutputTokens": 4096,
            },
        }
        if system:
            body["systemInstruction"] = {"parts": [{"text": system}]}
        if json_mode:
            body["generationConfig"]["responseMimeType"] = "application/json"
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
            raise AIServiceError("GEMINI_API_KEY is not configured")

        url = f"{self.base_url}/models/{self.model}:generateContent"
        body = self._build_body(prompt, system=system, temperature=temperature, json_mode=json_mode)

        async for attempt in AsyncRetrying(
            stop=stop_after_attempt(3),
            wait=wait_exponential(multiplier=1, min=1, max=10),
            retry=retry_if_exception_type((httpx.HTTPError, AIServiceError)),
            reraise=True,
        ):
            with attempt:
                async with httpx.AsyncClient(timeout=60.0) as client:
                    resp = await client.post(url, headers=self._headers, json=body)
                    if resp.status_code >= 500:
                        raise AIServiceError(f"Gemini upstream error: {resp.status_code}")
                    if resp.status_code >= 400:
                        logger.warning("Gemini error %s: %s", resp.status_code, resp.text[:500])
                        resp.raise_for_status()
                    return self._extract_text(resp.json())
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
            logger.warning("Failed to parse JSON from Gemini response: %s", raw[:300])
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
            raise AIServiceError("GEMINI_API_KEY is not configured")

        url = f"{self.base_url}/models/{self.model}:streamGenerateContent?alt=sse"
        body = self._build_body(prompt, system=system, temperature=temperature)

        async with httpx.AsyncClient(timeout=120.0) as client:
            async with client.stream("POST", url, headers=self._headers, json=body) as resp:
                resp.raise_for_status()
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
                    text = self._extract_text(chunk)
                    if text:
                        yield text


ai_service = GeminiService()
