#!/usr/bin/env python3
"""ترجمة فوائد «المختصر في تفسير القرآن الكريم» (التدبرات) بلغات الواجهة، من موسوعة القرآن الكريم quranenc.com.
في صفحات التصفح (https://quranenc.com/ar/browse/<الترجمة>/<سورة>-<رقم صفحتها>) بعد آخر آية في الصفحة قسم
«من فوائد الآيات في هذه الصفحة»: كل فائدة بالعربية («• …») يليها عنصر فيه ترجمتها.
نربط كل فائدة عربية بترجمتها بالنص، ثم نرتبها على ترتيب static/data/tadabbur.json.
الناتج data/tad/<لغة>.json: {src, pages: [[ترجمة الفائدة ١، …] لكل صفحة]} (null لما لم تُوجد ترجمته).
ما يُنزَّل يُحفظ في QENC_CACHE (افتراضيًّا .cache/qenc) فلا يُطلب مرة أخرى.
الاستعمال: prepare_tadabbur_i18n.py <tadabbur.json> <mushaf.json> <مجلد الناتج>"""
import json, os, re, sys, time, html, urllib.request
from html.parser import HTMLParser
from concurrent.futures import ThreadPoolExecutor

TAD, MUSHAF, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
CACHE = os.environ.get('QENC_CACHE', '.cache/qenc')
LANGS = {
    'fr': ('french_mokhtasar', 'Traduction française du « Résumé de l’exégèse du noble Coran » (Al-Mukhtasar) — Centre Tafsir des études coraniques · quranenc.com'),
    'es': ('spanish_mokhtasar', 'Traducción al español de «Al-Mukhtasar en la exégesis del Noble Corán» — Centro Tafsir de Estudios Coránicos · quranenc.com'),
    'it': ('italian_mokhtasar', 'Traduzione italiana di «Al-Mukhtasar nell’esegesi del Nobile Corano» — Centro Tafsir per gli studi coranici · quranenc.com'),
    'id': ('indonesian_mokhtasar', 'Terjemahan Indonesia «Al-Mukhtashar fi Tafsir Al-Qur’an Al-Karim» — Markaz Tafsir li Ad-Dirasat Al-Qur’aniyyah · quranenc.com'),
    'tr': ('turkish_mokhtasar', 'Kur’an-ı Kerim Tefsiri Muhtasarı (El-Muhtasar) Türkçe tercümesi — Tefsir Kur’an Araştırmaları Merkezi · quranenc.com'),
    'fa': ('persian_mokhtasar', 'ترجمهٔ فارسی «المختصر در تفسیر قرآن کریم» — مرکز تفسیر برای مطالعات قرآنی · quranenc.com'),
    # لا ترجمة روسية للمختصر في الموسوعة (russian_mokhtasar غير موجود)، فتظهر الفوائد بالعربية مع تنبيه
}
only = os.environ.get('QENC_LANGS')
if only: LANGS = {k: v for k, v in LANGS.items() if k in only.split(',')}

def fetch(url, path):
    if os.path.exists(path) and os.path.getsize(path) > 2000:
        return open(path, encoding='utf-8').read()
    for i in range(4):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Mathani app build; github.com/aszs111/quran-web-en)'})
            with urllib.request.urlopen(req, timeout=40) as r:
                t = r.read().decode('utf-8', 'replace')
            os.makedirs(os.path.dirname(path), exist_ok=True)
            open(path, 'w', encoding='utf-8').write(t)
            return t
        except Exception as e:
            err = e; time.sleep(2 + 3 * i)
    print('  fail', url, err); return None

# ---------- شجرة HTML مبسطة ----------
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}
class Node:
    __slots__ = ('tag', 'kids', 'parent')
    def __init__(s, tag, parent): s.tag, s.kids, s.parent = tag, [], parent
class Tree(HTMLParser):
    def __init__(s):
        super().__init__(convert_charrefs=True); s.root = Node('root', None); s.cur = s.root; s.skip = 0
    def handle_starttag(s, tag, attrs):
        if tag in ('script', 'style', 'svg'): s.skip += 1; return
        if s.skip: return
        n = Node(tag, s.cur); s.cur.kids.append(n)
        if tag not in VOID: s.cur = n
    def handle_endtag(s, tag):
        if tag in ('script', 'style', 'svg'): s.skip = max(0, s.skip - 1); return
        if s.skip or tag in VOID: return
        n = s.cur
        while n is not s.root and n.tag != tag: n = n.parent
        if n is not s.root: s.cur = n.parent
    def handle_data(s, d):
        if not s.skip and d.strip(): s.cur.kids.append(d)
def text(n):
    return ' '.join(text(k) if isinstance(k, Node) else k for k in n.kids)
def clean(t): return re.sub(r'\s+', ' ', html.unescape(t)).strip()
AR = re.compile('[ء-ي]')
def norm(t):
    t = re.sub('[ً-ٰٟۖ-ۭـ]', '', t)
    t = re.sub('[•\\s«»"\'(),.؛،:؟!\\-–—]', '', t)
    return t.replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا').replace('ى', 'ي').replace('ة', 'ه')

FA = re.compile('[یکپچژگ]')   # حروف فارسية: الترجمة الفارسية بحروف عربية، فتُعرف بها لا بخلوّها من العربية
def pairs(doc, fa=False):
    """[(فائدة عربية، ترجمتها)] من صفحة واحدة"""
    tr = Tree(); tr.feed(doc); out = []
    def walk(n):
        for i, k in enumerate(n.kids):
            if not isinstance(k, Node): continue
            t = clean(text(k))
            if t.startswith('•') and AR.search(t[:30]):
                inner = [c for c in k.kids if isinstance(c, Node) and clean(text(c)).startswith('•')]
                if not inner:   # أصغر عنصر يبدأ بالنقطة: الترجمة في العنصر الذي يليه
                    nxt = next((c for c in n.kids[i + 1:] if isinstance(c, Node) and clean(text(c))), None)
                    if nxt is not None:
                        v = clean(text(nxt))
                        if v and (FA.search(v) and not v.startswith('•') if fa else not AR.search(v[:40].replace('﴿', ''))): out.append((t, v))
                    continue
            walk(k)
    walk(tr.root)
    return out

T = json.load(open(TAD, encoding='utf-8'))
os.makedirs(OUT, exist_ok=True)
for lang, (key, src) in LANGS.items():
    t0 = time.time()
    base = f'https://quranenc.com/ar/browse/{key}/'
    firsts = {}
    with ThreadPoolExecutor(6) as ex:
        for s, doc in zip(range(1, 115), ex.map(lambda s: fetch(f'{base}{s}-1', f'{CACHE}/{key}/{s}-1.html'), range(1, 115))):
            firsts[s] = doc
    jobs = []
    for s, doc in firsts.items():
        if not doc: continue
        n = max([1] + [int(m) for m in re.findall(rf'/browse/{key}/{s}-(\d+)', doc)])
        jobs += [(s, k) for k in range(2, n + 1)]
    docs = list(firsts.values())
    with ThreadPoolExecutor(6) as ex:
        docs += list(ex.map(lambda sk: fetch(f'{base}{sk[0]}-{sk[1]}', f'{CACHE}/{key}/{sk[0]}-{sk[1]}.html'), jobs))
    M = {}
    for d in docs:
        if d:
            for a, v in pairs(d, lang == 'fa'): M.setdefault(norm(a), re.sub(r'^[•\s]+', '', v))
    pages, have, total = [], 0, 0
    for pg in T['pages']:
        row = [M.get(norm(r)) for r in pg['r']]
        total += len(row); have += sum(1 for x in row if x)
        pages.append(['• ' + x if x else None for x in row])
    json.dump({'src': src, 'pages': pages}, open(f'{OUT}/{lang}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(f'{lang}: pages fetched {sum(1 for d in docs if d)}/{len(docs)}, benefits translated {have}/{total}, {time.time() - t0:.0f}s')
    if have == 0 and docs and docs[0]:   # لتشخيص بنية الصفحة إن تغيّرت
        d = docs[0]; i = d.find('•'); print('  sample:', d[max(0, i - 600): i + 900].replace('\n', ' ')[:1500])
