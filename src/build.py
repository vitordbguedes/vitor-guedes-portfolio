# -*- coding: utf-8 -*-
"""Gera o site final (index.html e assets/ na raiz do repositório) a partir do template, do CSS, do JS e do conteúdo em src/.
Uso: python3 src/build.py"""
import re, json, shutil, os, html as H
from content import PT, EN, ES, IT, FR
SRC = os.path.dirname(os.path.abspath(__file__)); OUT = os.environ.get('OUT') or os.path.dirname(SRC); V = '20261204a'
for d in ('css', 'js', 'img', 'fonts'): os.makedirs(OUT + '/assets/' + d, exist_ok=True)

def val(key):
    parts = key.split('|'); v = PT[parts[0]]
    for p in parts[1:]: v = v[int(p)]
    return v
def strip(s): return re.sub(r'<[^>]+>', '', str(s))

tpl = open(SRC + '/index.tpl.html', encoding='utf-8').read()
def fill(attr, getter):
    global tpl
    pat = re.compile(r'<(\w+)([^>]*?)\s' + attr + r'="([^"]+)"([^>]*)></\1>')
    def rep(m):
        tag, a1, key, a2 = m.groups(); v = getter(key)
        if tag in ('title', 'textPath'): v = H.escape(strip(v), quote=False)
        return f'<{tag}{a1} {attr}="{key}"{a2}>{v}</{tag}>'
    tpl, n = pat.subn(rep, tpl); return n
n1 = fill('data-i18n', lambda k: PT[k])
n2 = fill('data-ix', lambda k: val(k))
n3 = fill('data-list', lambda k: ''.join(f'<li>{x}</li>' for x in PT[k]))
n4 = fill('data-chips', lambda k: ''.join(f'<span class="chip">{x}</span>' for x in PT[k]))
def attr_rep(m):
    a, k = m.group(1).split('|'); return m.group(0) + f' {a}="{H.escape(strip(PT[k]), quote=True)}"'
tpl, n5 = re.subn(r'data-i18n-attr="([^"]+)"', attr_rep, tpl)
tpl = tpl.replace('__V__', V)
missing = sorted({k for k in re.findall(r'data-(?:i18n|ix|list|chips)="([^"|]+)', tpl) if k not in PT})
missing += sorted({k.split('|')[1] for k in re.findall(r'data-i18n-attr="([^"]+)"', tpl) if k.split('|')[1] not in PT})
print('filled', n1, n2, n3, n4, n5, '| missing keys:', missing)
open(OUT + '/index.html', 'w', encoding='utf-8').write(tpl)

open(OUT + '/assets/css/styles.css', 'w', encoding='utf-8').write(open(SRC + '/styles.css', encoding='utf-8').read() + open(SRC + '/quiz.css', encoding='utf-8').read())
js = '/* VITOR · conteúdo do site em PT (padrão), EN, ES, IT e FR */\nwindow.I18N = ' + json.dumps({'pt': PT, 'en': EN, 'es': ES, 'it': IT, 'fr': FR}, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(OUT + '/assets/js/i18n.js', 'w', encoding='utf-8').write(js)
shutil.copy(SRC + '/app.js', OUT + '/assets/js/app.js')
# quiz de cápsulas: dados nas 5 línguas, interface e cena 3D (carregados só quando o jogo abre)
from quiz_data import build as quiz_build
open(OUT + '/assets/js/quiz-data.js', 'w', encoding='utf-8').write('/* Quiz de Cápsulas · textos */\nwindow.QZD = ' + json.dumps(quiz_build(), ensure_ascii=False, separators=(',', ':')) + ';\n')
for f in ('quiz.js', 'quiz3d.js'): shutil.copy(SRC + '/' + f, OUT + '/assets/js/' + f)
open(OUT + '/.nojekyll', 'w').write('')
# fontes e imagens que o novo design não usa mais
for f in ('fonts/anton.woff2', 'fonts/caveat-600.woff2', 'img/tcc-apresentacao.jpg', 'img/peek-praia.webp', 'img/peek-solo.webp', 'img/peek-elev.webp', 'img/peek-preto.webp', 'img/vitor-sobre.webp', 'js/pet.js', 'img/vesper-sit.webp', 'img/vesper-lie.webp', 'img/vesper-belly.webp', 'img/vesper-stalk.webp'):
    p = OUT + '/assets/' + f
    if os.path.exists(p): os.remove(p)
keys = [set(PT), set(EN), set(ES), set(IT), set(FR)]
print('keys', [len(k) for k in keys], 'diff', set().union(*[keys[0] ^ k for k in keys[1:]]))
print('ok', len(tpl), len(js))
