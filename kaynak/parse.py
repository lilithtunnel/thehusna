import docx, json, re, sys
from docx.table import Table
from docx.text.paragraph import Paragraph

SRC = sys.argv[1]; OUT = sys.argv[2]
d = docx.Document(SRC)
items = []
for ch in d.element.body.iterchildren():
    tag = ch.tag.split('}')[1]
    if tag == 'p': items.append(('p', Paragraph(ch, d)))
    elif tag == 'tbl': items.append(('t', Table(ch, d)))

def esc(s): return s.replace('&','&amp;').replace('<','&lt;').replace('>','&gt;')

def ph(p):
    """paragraph -> html with em/strong preserved"""
    out = []
    for r in p.runs:
        t = esc(r.text)
        if not t: continue
        if r.italic: t = f'<em>{t}</em>'
        if r.bold: t = f'<strong>{t}</strong>'
        out.append(t)
    return ''.join(out).strip()

def ptxt(p): return re.sub(r'\s+', ' ', p.text).strip()

def cell_paras(t):
    res = []
    seen = set()
    for r in t.rows:
        for c in r.cells:
            if id(c._tc) in seen: continue
            seen.add(id(c._tc))
            res.append([p for p in c.paragraphs if p.text.strip()])
    return res

# --- front matter ---
mukaddime = {}
refakat = None
steps = []
hatime = {}
entries = []

# locate indices
def find_p(prefix, start=0):
    for i in range(start, len(items)):
        k, o = items[i]
        if k == 'p' and o.text.strip().startswith(prefix): return i
    return -1

i_rehber = find_p('OKUMA REHBERİ')
i_mukad = find_p('MUKADDİME')
i_hatime = find_p('HÂTİME')

# okuma rehberi: intro paragraph + 7 step table
rehber_intro = ptxt(items[i_rehber+2][1])
t = items[i_rehber+3][1]
for r in t.rows:
    cells = [c for c in r.cells]
    roman = cells[0].text.strip()
    ps = [p for p in cells[1].paragraphs if p.text.strip()]
    title = ptxt(ps[0]); desc = ptxt(ps[1]) if len(ps) > 1 else ''
    steps.append({'roman': roman, 'title': title, 'desc': desc})

# mukaddime paragraphs
mk = []
j = i_mukad + 1
while j < len(items):
    k, o = items[j]
    if k == 't': break
    if k == 'p' and o.text.strip():
        mk.append(ph(o))
    j += 1
mukaddime['kicker'] = ptxt(items[i_mukad][1])
mukaddime['title'] = mk[0]
mukaddime['lead'] = mk[1]
mukaddime['paras'] = mk[2:]
# refakat disiplini table
cp = cell_paras(items[j][1])[0]
refakat = {'title': ptxt(cp[0]), 'paras': [ph(p) for p in cp[1:]]}

# --- entries ---
hdr_re = re.compile(r'^(\d{2}) / 99')
i = 0
cur = None
levels_re = re.compile(r'^(I|II|III|IV|V|VI)\s+·')
while i < i_hatime:
    k, o = items[i]
    if k == 't':
        cps = cell_paras(o)
        first = cps[0][0].text if cps and cps[0] else ''
        m = hdr_re.match(first)
        if m:
            left = [ptxt(p) for p in cps[0]]
            right = [ptxt(p) for p in cps[1]]
            cat = re.sub(r'^\d{2} / 99\s*·\s*', '', left[0])
            kokm = re.match(r'Kök:\s*(.*?)\s*·\s*Ebced:\s*(\d+)', right[1])
            cur = {'num': m.group(1), 'category': cat, 'name': left[1], 'subtitle': left[2],
                   'arabic': right[0], 'root': kokm.group(1), 'ebced': kokm.group(2), 'levels': [], 'reflection': ''}
            entries.append(cur)
        elif cur is not None and first.startswith('✦') and 'VII' in first:
            cur['levels'].append(ph(cps[0][1]))
            refl = ptxt(cps[0][2])
            cur['reflection'] = re.sub(r'^Tefekkür İşareti:\s*', '', refl)
    elif cur is not None:
        txt = o.text.strip()
        if levels_re.match(txt):
            # next non-empty paragraph is the body
            n = i + 1
            while items[n][0] != 'p' or not items[n][1].text.strip(): n += 1
            cur['levels'].append(ph(items[n][1]))
            i = n
    i += 1

# --- hatime ---
hp = []
j = i_hatime + 1
while j < len(items):
    k, o = items[j]
    if k == 'p' and o.text.strip(): hp.append(ph(o))
    if k == 't': break
    j += 1
cps = cell_paras(items[j][1])[0]
hatime = {'kicker': ptxt(items[i_hatime][1]), 'title': hp[0], 'lead': hp[1], 'paras': hp[2:],
          'final_title': ptxt(cps[0]), 'final_q': ph(cps[1]), 'final_amin': ptxt(cps[2]) if len(cps) > 2 else ''}

book = {'rehber_intro': rehber_intro, 'steps': steps, 'mukaddime': mukaddime, 'refakat': refakat,
        'entries': entries, 'hatime': hatime}
json.dump(book, open(OUT, 'w'), ensure_ascii=False, indent=1)

# sanity report
print('entries', len(entries))
bad = [(e['num'], len(e['levels'])) for e in entries if len(e['levels']) != 7 or not e['reflection'] or not e['arabic']]
print('bad', bad)
print('nums ok', [e['num'] for e in entries] == [f'{n:02d}' for n in range(1, 100)])
print('mukaddime paras', len(mukaddime['paras']), 'refakat paras', len(refakat['paras']), 'hatime paras', len(hatime['paras']), 'steps', len(steps))
tot = sum(len(re.sub('<[^>]+>', '', l)) for e in entries for l in e['levels'])
print('total chars', tot)
