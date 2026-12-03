#!/usr/bin/env python3
"""يعرض دفعة من النصوص العربية للترجمة: show.py fawaid|tdx <من> <عدد> [لغة: يتخطى ما تُرجم]"""
import json, os, sys, re
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(os.path.dirname(H))
kind, a, n = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
src = json.load(open(f'{H}/fawaid_ar.json', encoding='utf-8')) if kind == 'fawaid' else [x[3] for x in json.load(open(f'{R}/static/data/tadabbur_x.json', encoding='utf-8'))['items']]
for i in range(a, min(a + n, len(src))):
    print(f'{i}|' + src[i].replace('\n', '\\n'))
