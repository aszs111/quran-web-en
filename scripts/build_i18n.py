#!/usr/bin/env python3
"""يولّد ملفات ترجمة الواجهة static/lang/<لغة>.js من الجداول:
  scripts/i18n_table_1.py و scripts/i18n_table_2.py (النص العربي ثم ترجماته)، و scripts/i18n_tips.py (التلميحات بترتيبها في app.js).
أي تعديل في الترجمات يكون في الجداول، ثم يُشغَّل هذا السكربت: python3 scripts/build_i18n.py"""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from i18n_table_1 import ROWS as R1
from i18n_table_2 import ROWS as R2
from i18n_tips import TIPS as TT
import i18n_more_tr, i18n_more_fa, i18n_more_ru
MORE = [i18n_more_tr, i18n_more_fa, i18n_more_ru]   # لغات أُضيفت لاحقًا: كل ملف بترتيب الصفوف نفسه
LANGS = ['en', 'fr', 'es', 'it', 'ur', 'id', 'tr', 'fa', 'ru']
for m in MORE:
    if len(m.ROWS) != len(R1) + len(R2) or len(m.TIPS) != len(TT): sys.exit(f'عدد الصفوف أو التلميحات في {m.__name__} يخالف الجداول')
R1 = [tuple(r) + tuple(m.ROWS[i] for m in MORE) for i, r in enumerate(R1)]
R2 = [tuple(r) + tuple(m.ROWS[len(R1) + i] for m in MORE) for i, r in enumerate(R2)]
TT = [tuple(t) + tuple(m.TIPS[i] for m in MORE) for i, t in enumerate(TT)]
EXTRA = {   # ما ليس نصًّا عربيًّا يُطابَق
    '__title': ['Mathani · Qur’an', 'Mathani · Coran', 'Mathani · Corán', 'Mathani · Corano', 'مثانی · قرآن', 'Mathani · Al-Qur’an'],
    '__days': [['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'],
               ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'], ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'],
               ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'], ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']],
}
for m in MORE:
    EXTRA['__title'].append(m.EXTRA['__title']); EXTRA['__days'].append(m.EXTRA['__days'])
src = open(os.path.join(ROOT, 'static/app.js'), encoding='utf-8').read()
tips_ar = re.findall(r"^\s*'([^'\n]+)',?\s*$", src[src.index('const TIPS = ['):src.index('];', src.index('const TIPS = ['))], re.M)
if len(tips_ar) != len(TT):
    sys.exit(f'عدد التلميحات في app.js ({len(tips_ar)}) يخالف عدد ترجماتها ({len(TT)})')
norm = lambda s: re.sub(r'\s+', ' ', s).strip()
rows = [(norm(r[0]), r[1:]) for r in R1 + R2] + [(norm(a), t) for a, t in zip(tips_ar, TT)]
seen = {}
for k, t in rows:
    if len(t) != len(LANGS): sys.exit(f'عدد الترجمات خطأ: {k}')
    if k in seen and seen[k] != t: print('تكرار بترجمة مختلفة:', k)
    seen[k] = t
def js(v):
    if isinstance(v, str) and v.startswith('JS:'): return v[3:]
    return json.dumps(v, ensure_ascii=False)
os.makedirs(os.path.join(ROOT, 'static/lang'), exist_ok=True)
for i, L in enumerate(LANGS):
    out = [f'/* ترجمة واجهة «مثاني» — {L}. مولَّد بـ scripts/build_i18n.py من جداول الترجمة؛ لا تعدّله يدويًّا. */', 'LANG_DICT = {']
    for k, v in EXTRA.items(): out.append(f'  {json.dumps(k)}: {js(v[i])},')
    for k, t in seen.items(): out.append(f'  {json.dumps(k, ensure_ascii=False)}: {js(t[i])},')
    out.append('};')
    open(os.path.join(ROOT, f'static/lang/{L}.js'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print('keys:', len(seen), '· tips:', len(tips_ar))
