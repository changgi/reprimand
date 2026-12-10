#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""index.html 의 한국어 문자열을 뽑아 목록으로 보여 준다 (번역 작성용).

사용법: python3 _dump_nodes.py
"""
from __future__ import annotations

import json
import pathlib
import re
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parent


class P(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.skip = 0
        self.nodes: list[str] = []

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "noscript"):
            self.skip += 1
        for k, v in attrs:
            if k in ("aria-label", "title", "alt", "placeholder") and v and re.search(r"[\uac00-\ud7af]", v):
                self.nodes.append(re.sub(r"\s+", " ", v).strip())

    def handle_endtag(self, tag):
        if tag in ("script", "style", "noscript") and self.skip:
            self.skip -= 1

    def handle_data(self, d):
        if self.skip:
            return
        s = re.sub(r"\s+", " ", d).strip()
        if s and re.search(r"[\uac00-\ud7af]", s):
            self.nodes.append(s)


def main() -> int:
    p = P()
    p.feed((ROOT / "index.html").read_text(encoding="utf-8"))
    nodes = list(dict.fromkeys(p.nodes))
    print(json.dumps(nodes, ensure_ascii=False, indent=1))
    print(len(nodes), "nodes", file=__import__("sys").stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
