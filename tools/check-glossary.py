#!/usr/bin/env python3
"""Fail when site copy uses a term the Embra glossary bans.

Run from anywhere: python3 -I tools/check-glossary.py
The banned -> replacement table is in AGENTS.md.
"""
import re
import sys
import unicodedata
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
# Legal pages keep legal wording; tools/ and v/ are not published copy.
SKIP_DIRS = {'terms', 'privacy', 'tools', 'v'}
SKIP_FILES = {'chinh-sach-du-lieu.html', 'AGENTS.md', 'README.md'}

# Ordinary Vietnamese that contains a banned word but is not the product term.
ALLOWED = [
    'lệnh chạy thử trên PostgreSQL',  # running shell commands, not a migration
    'thêm giao diện web',             # the web UI, not the Frontend service kind
    'nơi lưu file',                   # generic storage, not the Bucket service
]

BANNED = [
    (r'diễn tập', 'rehearsal (migration) / restore thử'),
    (r'chạy thử', 'rehearsal'),
    (r'bản sao', 'snapshot / backup offsite / fork / export'),
    (r'bản (copy|clone)', 'snapshot'),
    (r'kho[ẻẽ]|khỏe', 'Online / health check'),
    (r'giao diện web', 'Frontend'),
    (r'lưu file', 'Bucket'),
    (r'quay về bản (trước|cũ)', 'rollback'),
    (r'khôi phục', 'restore'),
    (r'thất bại', 'Failed / fail / "Không … được"'),
    (r'\b(mức|lớp) [A-F]\b', 'loại A–F'),
    (r'restore[- ]verify', 'restore thử (EN: restore test)'),
    (r'copy of (the|your) (database|data)|\bdata copy\b', 'snapshot'),
    (r'\bweb frontend\b', 'Frontend'),
    (r'\bfile storage\b', 'Bucket'),
]

TEXT_ATTRS = {'alt', 'title', 'aria-label', 'placeholder'}
BLOCK = {'address', 'article', 'aside', 'br', 'dd', 'details', 'div', 'dt', 'figcaption',
         'footer', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'li', 'main', 'nav', 'p',
         'section', 'summary', 'td', 'th', 'tr'}


class Text(HTMLParser):
    """Collect visible text, text attributes, meta content and JSON-LD."""

    def __init__(self):
        super().__init__()
        self.chunks = []  # (line, text)
        self.hidden = None

    def add(self, text):
        self.chunks.append((self.getpos()[0], text))

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'style' or (tag == 'script' and a.get('type') != 'application/ld+json'):
            self.hidden = tag
        if tag in BLOCK:
            self.add('\n')
        for k, v in attrs:
            if v and (k in TEXT_ATTRS or (tag == 'meta' and k == 'content')):
                self.add('\n' + v + '\n')

    def handle_endtag(self, tag):
        if tag == self.hidden:
            self.hidden = None
        if tag in BLOCK:
            self.add('\n')

    def handle_data(self, data):
        if not self.hidden:
            line = self.getpos()[0]
            for i, part in enumerate(data.split('\n')):
                self.chunks.append((line + i, part + ' ' if i < data.count('\n') else part))


def chunks(path):
    source = unicodedata.normalize('NFC', path.read_text(encoding='utf-8'))
    if path.suffix != '.html':
        return [(n, line + '\n') for n, line in enumerate(source.split('\n'), 1)]
    parser = Text()
    parser.feed(source)
    parser.close()
    return parser.chunks


def check(path):
    text, starts = '', []  # starts: (offset, line)
    for line, part in chunks(path):
        starts.append((len(text), line))
        text += part
    text = re.sub(r'[^\S\n]', ' ', text)
    for phrase in ALLOWED:
        text = re.sub(re.escape(phrase), lambda m: '_' * len(m[0]), text, flags=re.I)
    found = []
    for pattern, use in BANNED:
        for m in re.finditer(pattern.replace(' ', r' +'), text, re.I):
            line = next(n for offset, n in reversed(starts) if offset <= m.start())
            found.append((line, m[0], use))
    return sorted(found)


def main():
    failures = 0
    files = 0
    for path in sorted(ROOT.rglob('*')):
        rel = path.relative_to(ROOT)
        if path.suffix not in ('.html', '.md', '.txt') or not path.is_file():
            continue
        if rel.parts[0] in SKIP_DIRS or rel.name in SKIP_FILES or any(p.startswith('.') for p in rel.parts):
            continue
        files += 1
        for line, term, use in check(path):
            print(f'{rel}:{line}: "{term}" -> {use}')
            failures += 1
    print(f'{files} files checked, {failures} banned term(s)')
    return 1 if failures else 0


if __name__ == '__main__':
    sys.exit(main())
