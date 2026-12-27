"""يولّد ملفات public/data من المصادر المفتوحة (انظر CREDITS.md). لا يلزم تشغيله إلا عند تحديث المصادر.
Usage: python3 scripts/build-data.py <hafs.json> <align_dir> <tafsir_dir> <adhkar.json>"""
import json, os, re, sys, unicodedata
hafs, align, taf, adh = sys.argv[1:5]
out = os.path.join(os.path.dirname(__file__), '..', 'public', 'data')
def dump(p, o):
    p = os.path.join(out, p); os.makedirs(os.path.dirname(p), exist_ok=True)
    json.dump(o, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
q = json.load(open(hafs, encoding='utf-8'))
dump('quran.json', {'w': q['words'], 'im': q['rasm_imlai'], 'a': q['ayah_starts'], 'p': q['page_starts'],
  'l': q['line_starts'], 'j': q['juz_starts'], 'm': q['marks'],
  'mt': [[t['kind'], t['side'], t['sign']] for t in q['mark_types']],
  's': [[s['name_ar'], 1 if s['revelation'] == 'makki' else 0, 1 if s['has_basmalah'] else 0, s['ayah_count']] for s in q['surahs']]})
A = q['ayah_starts'] + [len(q['words'])]
counts, i = {}, 0
for s in q['surahs']:
    for a in range(1, s['ayah_count'] + 1):
        counts[s['number'], a] = A[i + 1] - A[i]; i += 1
# توقيت الكلمات: لكل آية قائمة مسطحة [كلمة من، إلى، بداية مث، نهاية مث، ...]
for name, f in (('husary', 'Husary_64kbps'), ('muallim', 'Husary_Muallim_128kbps')):
    T = {(t['surah'], t['ayah']): t['segments'] for t in json.load(open(f'{align}/{f}.json'))}
    skipped = 0
    for s in q['surahs']:
        rows = []
        for a in range(1, s['ayah_count'] + 1):
            seg = T[s['number'], a]
            if any(x[1] > counts[s['number'], a] for x in seg): seg = []; skipped += 1
            rows.append([v for x in seg for v in (x[0] + 1, x[1], x[2], x[3])])
        dump(f'timing/{name}/{s["number"]}.json', rows)
    print(name, 'ayahs without word timing:', skipped)
for name, slug in (('muyassar', 'ar-tafsir-muyassar'), ('gharib', 'al-muyassar-fi-al-gharib'), ('irab', 'al-i-rab-al-muyassar')):
    for s in q['surahs']:
        rows = [''] * s['ayah_count']
        d = json.load(open(f'{taf}/{slug}/{s["number"]}.json', encoding='utf-8'))
        for r in (d['ayahs'] if isinstance(d, dict) else d):
            rows[r['ayah'] - 1] = re.sub(r'\n{3,}', '\n\n', r['text'].strip())
        dump(f'{name}/{s["number"]}.json', rows)
D = json.load(open(adh, encoding='utf-8'))
clean = lambda t: re.sub(r'\s+', ' ', t.replace('((', '').replace('))', '').replace('ﻬ', 'ه')).strip()
bare = lambda t: re.sub('[\u064b-\u0652]', '', t)
def times(text, n):  # بعض الأبواب كتبت العدد في النص وتركت العداد ١
    if n != 1: return n
    m = re.search(r'\((ثلاث|أربع|سبع|عشر|مائة) ?مر', bare(text)[-30:])
    return {'ثلاث': 3, 'أربع': 4, 'سبع': 7, 'عشر': 10, 'مائة': 100}[m[1]] if m else n
dump('adhkar.json', [{'t': clean(unicodedata.normalize('NFKC', c['category'])), 'i': [[clean(x['text']), times(x['text'], x['count'])] for x in c['array']]} for c in D])
