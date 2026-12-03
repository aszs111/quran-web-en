#!/usr/bin/env python3
"""المختصر في تفسير القرآن الكريم بالإنجليزية (مركز تفسير للدراسات القرآنية)، من github.com/spa5k/tafsir_api (en-tafsir-al-mukhtasar).
الناتج data/en/{1..114}.json: مصفوفة بعدد آيات السورة، وnull للآية التي فُسِّرت مع ما قبلها.
الاستعمال: prepare_en.py <مجلد en الخام> <مجلد data>"""
import json, os, sys
src, out = sys.argv[1], sys.argv[2]
counts = json.load(open(os.path.join(out, 'ayah_counts.json')))
os.makedirs(os.path.join(out, 'en'), exist_ok=True)
missing = 0
for s in range(1, 115):
    d = json.load(open(os.path.join(src, '%d.json' % s), encoding='utf-8'))
    by = {x['ayah']: x['text'].strip() for x in d if x['text'].strip()}
    arr = []
    for a in range(1, counts[s - 1] + 1):
        if a in by: arr.append(by[a])
        else: missing += 1; arr.append(None)
    json.dump(arr, open(os.path.join(out, 'en', '%d.json' % s), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('en mukhtasar: ayahs without own entry =', missing)
