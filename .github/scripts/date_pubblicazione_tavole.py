#!/usr/bin/env python3
"""Registra la data del primo commit di ogni tavola in tutte le collane.
Non modifica mai date già registrate, anche se una tavola viene sostituita.
"""
import json
from pathlib import Path
import subprocess

for catalog in sorted(Path('fumetti').glob('*/tavole.json')):
    items = json.loads(catalog.read_text(encoding='utf-8'))
    changed = False
    for item in items:
        if item.get('published_at') or not item.get('pages'):
            continue
        dates = []
        for relative in item['pages']:
            file = catalog.parent / relative
            if not file.is_file():
                continue
            proc = subprocess.run(['git', 'log', '--diff-filter=A', '--format=%cI', '--', file.as_posix()],
                                  capture_output=True, text=True, check=True)
            found = [line.strip() for line in proc.stdout.splitlines() if line.strip()]
            if found:
                dates.append(min(found))
        if dates:
            item['published_at'] = min(dates)[:10]
            changed = True
    if changed:
        catalog.write_text(json.dumps(items, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'{catalog}: ' + ('date registrate' if changed else 'nessuna nuova data'))
