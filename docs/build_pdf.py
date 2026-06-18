#!/usr/bin/env python3
"""
Build docs/TECHNICAL_DOCUMENTATION.pdf from docs/TECHNICAL_DOCUMENTATION.md
Steps:
  1. Parse markdown, extract every ```mermaid block
  2. Render each block to PNG via mmdc
  3. Substitute each block with a markdown image reference
  4. Run pandoc (pdflatex) on the modified markdown
"""

import json
import os
import re
import subprocess
import sys
import tempfile
import shutil
from pathlib import Path

DOCS_DIR   = Path(__file__).parent
SRC_MD     = DOCS_DIR / "TECHNICAL_DOCUMENTATION.md"
OUT_PDF    = DOCS_DIR / "TECHNICAL_DOCUMENTATION.pdf"
IMG_DIR    = DOCS_DIR / "_diagrams"
PUPPET_CFG = DOCS_DIR / "_puppeteer.json"

IMG_DIR.mkdir(exist_ok=True)
PUPPET_CFG.write_text(json.dumps({"args": ["--no-sandbox", "--disable-setuid-sandbox"]}))


def render_mermaid(index: int, code: str) -> Path:
    """Write mermaid code to a temp file and render to PNG."""
    src = IMG_DIR / f"diagram_{index:02d}.mmd"
    out = IMG_DIR / f"diagram_{index:02d}.png"
    src.write_text(code, encoding="utf-8")
    result = subprocess.run(
        [
            "mmdc",
            "-i", str(src),
            "-o", str(out),
            "-p", str(PUPPET_CFG),
            "--backgroundColor", "white",
            "--width", "1200",
        ],
        capture_output=True, text=True
    )
    if result.returncode != 0:
        print(f"  [warn] diagram {index:02d} failed:\n{result.stderr[:400]}")
        return None
    return out


def process_markdown(text: str) -> str:
    """Replace ```mermaid ... ``` blocks with rendered image references."""
    pattern = re.compile(r"```mermaid\n(.*?)```", re.DOTALL)
    counter = [0]

    def replacer(match):
        idx = counter[0]
        counter[0] += 1
        code = match.group(1).strip()
        print(f"  Rendering diagram {idx:02d} …")
        img_path = render_mermaid(idx, code)
        if img_path and img_path.exists():
            rel = img_path.relative_to(DOCS_DIR)
            return f"![]({rel})"
        # fallback: keep as a plain code block
        return f"```\n{code}\n```"

    return pattern.sub(replacer, text)


def build_pdf(md_text: str):
    tmp_md = DOCS_DIR / "_processed.md"
    tmp_md.write_text(md_text, encoding="utf-8")

    pandoc_cmd = [
        "pandoc",
        str(tmp_md),
        "-o", str(OUT_PDF),
        "--pdf-engine=xelatex",
        "-V", "geometry:margin=2cm",
        "-V", "fontsize=11pt",
        "-V", "colorlinks=true",
        "-V", "linkcolor=blue",
        "-V", "urlcolor=blue",
        "-V", "toccolor=gray",
        "--toc",
        "--toc-depth=2",
        "--highlight-style=tango",
        "--variable", "title=SkillBridge — Technical Documentation",
        "--variable", "author=SkillBridge Engineering",
        "--variable", "date=June 2026",
    ]

    print("  Running pandoc …")
    result = subprocess.run(pandoc_cmd, capture_output=True, text=True, cwd=str(DOCS_DIR))

    if result.returncode != 0:
        print(f"[error] pandoc failed:\n{result.stderr}")
        sys.exit(1)

    tmp_md.unlink(missing_ok=True)
    PUPPET_CFG.unlink(missing_ok=True)


def main():
    print(f"Reading {SRC_MD} …")
    text = SRC_MD.read_text(encoding="utf-8")

    print("Rendering Mermaid diagrams …")
    processed = process_markdown(text)

    print("Building PDF …")
    build_pdf(processed)

    size_kb = OUT_PDF.stat().st_size // 1024
    print(f"\nDone!  {OUT_PDF}  ({size_kb} KB)")

    # clean up temp images
    shutil.rmtree(IMG_DIR, ignore_errors=True)


if __name__ == "__main__":
    main()
