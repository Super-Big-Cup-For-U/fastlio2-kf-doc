#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Lightweight offline validator for the FAST-LIO2 notes repository.

Usage:
    python tools/check_links.py

Checks every .html file under the repository for:
  - local href/src targets that do not exist
  - in-page anchors (#id) that do not exist
  - duplicate id attributes
  - unbalanced <details>/<summary> counts
It does not require network access.
"""
import os, re, sys
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HTML_FILES = []
for dirpath, dirnames, filenames in os.walk(ROOT):
    dirnames[:] = [d for d in dirnames if not d.startswith('.') and d not in ('node_modules', '_work')]
    for f in filenames:
        if f.endswith('.html'):
            HTML_FILES.append(os.path.join(dirpath, f))

class IdParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = []
        self.details = 0
        self.summary = 0
    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        if 'id' in d:
            self.ids.append(d['id'])
        if tag == 'details':
            self.details += 1
        elif tag == 'summary':
            self.summary += 1

errors = 0
print(f'Scanning {len(HTML_FILES)} HTML files under {ROOT}\n')
for path in sorted(HTML_FILES):
    rel = os.path.relpath(path, ROOT)
    raw = open(path, encoding='utf-8').read()
    p = IdParser(); p.feed(raw)
    dup = sorted({i for i in p.ids if p.ids.count(i) > 1})
    if dup:
        errors += 1
        print(f'[dup id] {rel}: {dup}')
    if p.details != p.summary:
        errors += 1
        print(f'[details/summary] {rel}: {p.details} <details> vs {p.summary} <summary>')
    ids = set(p.ids)
    for m in re.finditer(r'(?:href|src)="([^"]+)"', raw):
        url = m.group(1)
        if url.startswith(('http://', 'https://', 'mailto:', 'data:', 'javascript:')):
            continue
        if url.startswith('#'):
            if url[1:] and url[1:] not in ids:
                errors += 1
                print(f'[anchor] {rel}: {url} not found')
            continue
        target, _, frag = url.partition('#')
        if not target:
            continue
        target_path = os.path.normpath(os.path.join(os.path.dirname(path), target))
        if not os.path.exists(target_path):
            errors += 1
            print(f'[missing file] {rel}: {url} -> {os.path.relpath(target_path, ROOT)}')
        elif frag and target_path.endswith('.html'):
            t = IdParser(); t.feed(open(target_path, encoding='utf-8').read())
            if frag not in set(t.ids):
                errors += 1
                print(f'[anchor target] {rel}: {url} (no id="{frag}" in target)')

print('\nOK' if errors == 0 else f'\n{errors} issue(s) found')
sys.exit(1 if errors else 0)
