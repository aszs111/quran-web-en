#!/usr/bin/env python3
"""يجمع ترجمات Claude في ملفات البيانات التي تقرؤها الواجهة (انظر README.md)."""
import json, os, re
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(os.path.dirname(H))
def load(path):
    out = {}
    if os.path.exists(path):
        for line in open(path, encoding='utf-8'):
            m = re.match(r'^(\d+)\|(.+)$', line.rstrip('\n'))
            if m: out[int(m.group(1))] = m.group(2).replace('\\n', '\n').strip()
    return out
SRC = {'en': 'Lessons from “Al-Mukhtasar in Interpreting the Noble Qur’an” (Tafsir Center) — translated by Claude (AI); not an official translation',
       'ur': '«المختصر فی تفسیر القرآن الکریم» (مرکزِ تفسیر) کے فوائد — Claude (مصنوعی ذہانت) کا ترجمہ، سرکاری ترجمہ نہیں',
       'ru': 'Уроки из «Аль-Мухтасар фи тафсир аль-Куран аль-Карим» (Центр тафсира) — перевод Claude (ИИ), не официальный перевод'}
fa = json.load(open(f'{H}/fawaid_ar.json', encoding='utf-8')); idx = {t: i for i, t in enumerate(fa)}
T = json.load(open(f'{R}/static/data/tadabbur.json', encoding='utf-8'))
os.makedirs(f'{R}/static/data/tad', exist_ok=True); os.makedirs(f'{R}/static/data/tdx', exist_ok=True)
for L in ['en', 'ur', 'ru']:
    tr = load(f'{H}/fawaid_{L}.txt')
    pages = [[('• ' + tr[idx[r]].lstrip('• ')) if idx[r] in tr else None for r in p['r']] for p in T['pages']]
    json.dump({'src': SRC[L], 'ai': True, 'pages': pages}, open(f'{R}/static/data/tad/{L}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(f'fawaid {L}: {len(tr)}/{len(fa)}')
X = json.load(open(f'{R}/static/data/tadabbur_x.json', encoding='utf-8'))['items']
for L in ['en', 'id', 'tr', 'fa', 'ru']:
    tr = load(f'{H}/tdx_{L}.txt')
    if not tr: continue   # لا ملف قبل البدء بالترجمة، فيظهر التدبر الخاص بالعربية
    json.dump({'ai': True, 'items': [tr.get(i) for i in range(len(X))]}, open(f'{R}/static/data/tdx/{L}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(f'tdx {L}: {len(tr)}/{len(X)}')
