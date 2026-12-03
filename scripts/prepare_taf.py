#!/usr/bin/env python3
"""تفاسير اللغات من github.com/spa5k/tafsir_api إلى data/<مجلد>/{1..114}.json
(مصفوفة بعدد آيات السورة، وnull للآية التي فُسِّرت مع ما قبلها) — بصيغة prepare_en.py نفسها.
الاستعمال: prepare_taf.py <مجلد خام> <مجلد data> <المسار داخل data، مثل taf/fr>"""
import json, os, re, sys
src, out, name = sys.argv[1], sys.argv[2], sys.argv[3]
counts = json.load(open(os.path.join(out, 'ayah_counts.json')))
dst = os.path.join(out, name)
os.makedirs(dst, exist_ok=True)
missing = 0
for s in range(1, 115):
    d = json.load(open(os.path.join(src, '%d.json' % s), encoding='utf-8'))
    by = {}
    for x in d:
        t = re.sub(r'<[^>]+>', '', x.get('text') or '')       # بعض النصوص فيها وسوم HTML
        t = re.sub(r'[ \t]+', ' ', t).strip()
        if t: by[x['ayah']] = (by[x['ayah']] + '\n' + t) if x['ayah'] in by else t
    arr, last = [], None
    for a in range(1, counts[s - 1] + 1):
        # بعض المصادر تكرر نص المقطع نفسه لكل آية فيه؛ نبقيه عند أولها فقط (والبقية: «فُسِّرت مع الآية …»)
        if a in by and by[a] != last: arr.append(by[a]); last = by[a]
        else: missing += 1; arr.append(None)
    json.dump(arr, open(os.path.join(dst, '%d.json' % s), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(name, ': ayahs without own entry =', missing)
