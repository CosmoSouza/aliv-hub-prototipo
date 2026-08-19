# -*- coding: utf-8 -*-
"""
Gera REQUISITOS.pdf a partir de docs/requisitos.data.json.

Fonte única: docs/requisitos.data.js  ->  (node) requisitos.data.json  ->  este script.
Uso:
    node -e "require('fs').writeFileSync('docs/requisitos.data.json', JSON.stringify(require('./docs/requisitos.data.js'),null,1))"
    python docs/build-pdf.py
"""
import io
import json
import os
import sys

from reportlab.lib import colors
from reportlab.lib.enums import TA_JUSTIFY, TA_RIGHT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import cm, mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (BaseDocTemplate, Frame, KeepTogether, NextPageTemplate,
                                PageBreak, PageTemplate, Paragraph, Spacer, Table, TableStyle)
from reportlab.platypus.tableofcontents import TableOfContents

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
DATA = json.load(io.open(os.path.join(HERE, 'requisitos.data.json'), encoding='utf-8'))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(REPO, 'REQUISITOS.pdf')

# ----------------------------------------------------------------- tipografia
FONTS = r'C:\Windows\Fonts'
_reg = [
    ('Body', 'georgia.ttf'), ('Body-B', 'georgiab.ttf'), ('Body-I', 'georgiai.ttf'),
    ('Head', 'seguisb.ttf'), ('Head-R', 'segoeui.ttf'), ('Mono', 'consola.ttf'),
]
for name, fn in _reg:
    pdfmetrics.registerFont(TTFont(name, os.path.join(FONTS, fn)))
pdfmetrics.registerFontFamily('Body', normal='Body', bold='Body-B', italic='Body-I', boldItalic='Body-B')

ACCENT = colors.HexColor('#C4491A')
INK    = colors.HexColor('#1A1512')
MID    = colors.HexColor('#40382F')
MUTED  = colors.HexColor('#7A6F66')
LINE   = colors.HexColor('#E4DED6')
LINE2  = colors.HexColor('#CFC6BB')
SOFT   = colors.HexColor('#FBF8F5')

PRIO = {1: 'Essencial', 2: 'Importante', 3: 'Desejável'}


def esc(s):
    return (str(s).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;'))


S = {
    'title': ParagraphStyle('title', fontName='Head', fontSize=30, leading=34, textColor=INK, spaceAfter=10),
    'sub':   ParagraphStyle('sub', fontName='Body', fontSize=12, leading=17, textColor=MID, spaceAfter=4),
    'eyebrow': ParagraphStyle('eyebrow', fontName='Mono', fontSize=8, leading=11, textColor=ACCENT, spaceAfter=14),
    'part':  ParagraphStyle('part', fontName='Head', fontSize=17, leading=21, textColor=ACCENT,
                            spaceBefore=6, spaceAfter=3),
    'parttoc': ParagraphStyle('parttoc', fontName='Head', fontSize=17, leading=21, textColor=ACCENT,
                              spaceBefore=6, spaceAfter=3),
    'partnote': ParagraphStyle('partnote', fontName='Body', fontSize=9.5, leading=14, textColor=MUTED, spaceAfter=12),
    'sec':   ParagraphStyle('sec', fontName='Head', fontSize=12.5, leading=16, textColor=INK,
                            spaceBefore=14, spaceAfter=7),
    'req':   ParagraphStyle('req', fontName='Head', fontSize=10, leading=13.5, textColor=INK, spaceAfter=3),
    'body':  ParagraphStyle('body', fontName='Body', fontSize=9.5, leading=14, textColor=MID,
                            alignment=TA_JUSTIFY, spaceAfter=3),
    'critT': ParagraphStyle('critT', fontName='Mono', fontSize=6.8, leading=10, textColor=MUTED,
                            spaceBefore=3, spaceAfter=1),
    'crit':  ParagraphStyle('crit', fontName='Body', fontSize=9, leading=13, textColor=MID,
                            leftIndent=10, bulletIndent=2, spaceAfter=1),
    'meta':  ParagraphStyle('meta', fontName='Mono', fontSize=7.4, leading=11, textColor=MUTED, spaceAfter=1),
    'cell':  ParagraphStyle('cell', fontName='Body', fontSize=8.8, leading=12.6, textColor=MID),
    'cellb': ParagraphStyle('cellb', fontName='Head', fontSize=8.8, leading=12.6, textColor=INK),
    'cellm': ParagraphStyle('cellm', fontName='Mono', fontSize=7.6, leading=11.6, textColor=MID),
    'big':   ParagraphStyle('big', fontName='Head', fontSize=21, leading=25, textColor=INK),
    'biglbl':ParagraphStyle('biglbl', fontName='Mono', fontSize=6.6, leading=9.4, textColor=MUTED),
    'toc0':  ParagraphStyle('toc0', fontName='Head', fontSize=10, leading=17, textColor=INK, spaceBefore=7),
    'toc1':  ParagraphStyle('toc1', fontName='Body', fontSize=9.2, leading=14, textColor=MID, leftIndent=16),
}

PAGE_W, PAGE_H = A4
ML, MR, MT, MB = 2.1 * cm, 2.1 * cm, 2.3 * cm, 1.9 * cm
CONTENT_W = PAGE_W - ML - MR


# ----------------------------------------------------------------- moldura
def _chrome(canvas, doc, header=True):
    canvas.saveState()
    if header:
        canvas.setFont('Mono', 6.8)
        canvas.setFillColor(MUTED)
        canvas.drawString(ML, PAGE_H - MT + 12, 'REQUISITOS DO ALIV HUB'.upper())
        canvas.drawRightString(PAGE_W - MR, PAGE_H - MT + 12, 'v%s  ·  %s' % (DATA['meta']['versao'], DATA['meta']['data']))
        canvas.setStrokeColor(LINE)
        canvas.setLineWidth(0.5)
        canvas.line(ML, PAGE_H - MT + 7, PAGE_W - MR, PAGE_H - MT + 7)
    canvas.setFont('Mono', 7.2)
    canvas.setFillColor(MUTED)
    canvas.drawRightString(PAGE_W - MR, MB - 12, '%d' % canvas.getPageNumber())
    canvas.restoreState()


class Doc(BaseDocTemplate):
    def afterFlowable(self, flowable):
        if not isinstance(flowable, Paragraph):
            return
        st = flowable.style.name
        if st == 'part':
            self.notify('TOCEntry', (0, flowable.getPlainText(), self.page))
        elif st == 'sec':
            self.notify('TOCEntry', (1, flowable.getPlainText(), self.page))


def build_doc():
    doc = Doc(OUT, pagesize=A4, leftMargin=ML, rightMargin=MR, topMargin=MT, bottomMargin=MB,
              title='Requisitos do ALIV Hub', author=DATA['meta']['autor'],
              subject=DATA['meta']['subtitulo'], creator='reportlab')
    frame = Frame(ML, MB, CONTENT_W, PAGE_H - MT - MB, id='f', leftPadding=0, rightPadding=0,
                  topPadding=0, bottomPadding=0)
    doc.addPageTemplates([
        PageTemplate(id='capa', frames=[frame], onPage=lambda c, d: _chrome(c, d, header=False)),
        PageTemplate(id='corpo', frames=[frame], onPage=lambda c, d: _chrome(c, d, header=True)),
    ])
    return doc


# ----------------------------------------------------------------- componentes
def rule(color=LINE, w=0.5, space=6):
    t = Table([['']], colWidths=[CONTENT_W], rowHeights=[0.1])
    t.setStyle(TableStyle([
        ('LINEABOVE', (0, 0), (-1, 0), w, color),
        ('TOPPADDING', (0, 0), (-1, -1), 0), ('BOTTOMPADDING', (0, 0), (-1, -1), 0),
    ]))
    return [Spacer(1, space), t, Spacer(1, space)]


def kv_table(rows, widths, repeat=0):
    """repeat=1 mantém a linha de cabeçalho ao quebrar a tabela entre páginas."""
    t = Table(rows, colWidths=widths, hAlign='LEFT', repeatRows=repeat)
    t.setStyle(TableStyle([
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('LINEBELOW', (0, 0), (-1, -2), 0.4, LINE),
        ('LINEABOVE', (0, 0), (-1, 0), 0.8, LINE2),
        ('LINEBELOW', (0, -1), (-1, -1), 0.8, LINE2),
        ('TOPPADDING', (0, 0), (-1, -1), 6), ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('LEFTPADDING', (0, 0), (0, -1), 0), ('RIGHTPADDING', (-1, 0), (-1, -1), 0),
        ('ROWBACKGROUNDS', (0, 0), (-1, -1), [colors.white, SOFT]),
    ]))
    return t


def requisito(r):
    """Um requisito funcional: ID em mono + título, descrição, critérios e rodapé."""
    parts = [Paragraph(
        '<font name="Mono" size="7.6" color="#C4491A">%s</font>&nbsp;&nbsp;%s' % (r['id'], esc(r['t'])),
        S['req'])]
    parts.append(Paragraph(esc(r['d']), S['body']))
    if r.get('crit'):
        parts.append(Paragraph('CRITÉRIOS DE ACEITE', S['critT']))
        for c in r['crit']:
            parts.append(Paragraph(esc(c), S['crit'], bulletText='\u2022'))
    parts.append(Spacer(1, 3))
    parts.append(Paragraph(
        '%s&nbsp;&nbsp;·&nbsp;&nbsp;Origem: %s' % (PRIO[r['p']].upper(), esc(r['o'])), S['meta']))
    parts.append(Spacer(1, 9))
    return KeepTogether(parts) if len(parts) <= 6 else parts


# ----------------------------------------------------------------- conteúdo
def story():
    M = DATA['meta']
    mods = DATA['modulos']
    rf_do = lambda mid: [r for r in DATA['rf'] if r['mod'] == mid]
    cats = []
    for r in DATA['rnf']:
        if r['cat'] not in cats:
            cats.append(r['cat'])

    st = []

    # ---------------- capa ----------------
    st.append(Spacer(1, 2.4 * cm))
    st.append(Paragraph('ESPECIFICAÇÃO FUNCIONAL', S['eyebrow']))
    st.append(Paragraph('Requisitos do %s' % M['produto'], S['title']))
    st.append(Paragraph(esc(M['subtitulo']), S['sub']))
    st.append(Spacer(1, 4))
    st.append(Paragraph(
        'Especificação derivada do protótipo navegável de 50 telas. '
        'Cada requisito funcional aponta a tela que o originou.', S['sub']))
    st.append(Spacer(1, 22))

    meta_rows = [
        [Paragraph('VERSÃO', S['meta']), Paragraph(M['versao'], S['cellb'])],
        [Paragraph('DATA', S['meta']), Paragraph(M['data'], S['cellb'])],
        [Paragraph('RESPONSÁVEL', S['meta']), Paragraph(esc(M['autor']), S['cellb'])],
        [Paragraph('BASE', S['meta']), Paragraph(esc(M['base']), S['cell'])],
        [Paragraph('PROTÓTIPO', S['meta']), Paragraph(esc(M['prototipo']), S['cellm'])],
        [Paragraph('REPOSITÓRIO', S['meta']), Paragraph(esc(M['repo']), S['cellm'])],
    ]
    st.append(kv_table(meta_rows, [3.6 * cm, CONTENT_W - 3.6 * cm]))
    st.append(Spacer(1, 26))

    counts = [
        (len(DATA['rf']), 'REQUISITOS\nFUNCIONAIS'), (len(DATA['rnf']), 'NÃO\nFUNCIONAIS'),
        (len(DATA['rn']), 'REGRAS DE\nNEGÓCIO'), (len(DATA['atores']), 'PAPÉIS'),
        (len(DATA['foraEscopo']), 'FORA DE\nESCOPO'),
    ]
    ct = Table(
        [[Paragraph('%d' % n, S['big']) for n, _ in counts],
         [Paragraph(l.replace(chr(10), '<br/>'), S['biglbl']) for _, l in counts]],
        colWidths=[CONTENT_W / 5.0] * 5)
    ct.setStyle(TableStyle([
        ('VALIGN', (0, 0), (-1, -1), 'TOP'), ('LEFTPADDING', (0, 0), (-1, -1), 0),
        ('TOPPADDING', (0, 0), (-1, -1), 0), ('BOTTOMPADDING', (0, 0), (-1, -1), 0),
        ('LINEABOVE', (0, 0), (-1, 0), 0.8, LINE2),
        ('TOPPADDING', (0, 0), (-1, 0), 10), ('BOTTOMPADDING', (0, 0), (-1, 0), 3),
    ]))
    st.append(ct)
    st.append(Spacer(1, 26))
    st.append(Paragraph(
        '<b>Prioridade</b> &nbsp;·&nbsp; <b>Essencial</b>: sem isso a operação não roda. '
        '<b>Importante</b>: a operação roda, mas com retrabalho. '
        '<b>Desejável</b>: ganho de eficiência ou conforto.', S['body']))

    st.append(NextPageTemplate('corpo'))
    st.append(PageBreak())

    # ---------------- sumário ----------------
    st.append(Paragraph('Sumário', S['parttoc']))
    st.append(Spacer(1, 8))
    toc = TableOfContents()
    toc.levelStyles = [S['toc0'], S['toc1']]
    toc.dotsMinLevel = 0
    st.append(toc)
    st.append(PageBreak())

    # ---------------- 1. atores ----------------
    st.append(Paragraph('1. Atores e papéis', S['part']))
    st.append(Paragraph(
        'As permissões são granulares por chave nomeada e avaliadas por rota e por ação. '
        'O cargo define apenas o conjunto padrão — uma chave pode ser concedida ou revogada '
        'individualmente sem trocar o cargo do usuário.', S['partnote']))
    rows = [[Paragraph('PAPEL', S['meta']), Paragraph('RESPONSABILIDADE', S['meta'])]]
    rows += [[Paragraph(esc(a['nome']), S['cellb']), Paragraph(esc(a['desc']), S['cell'])] for a in DATA['atores']]
    st.append(kv_table(rows, [3.4 * cm, CONTENT_W - 3.4 * cm], repeat=1))
    st.append(PageBreak())

    # ---------------- 2. requisitos funcionais ----------------
    st.append(Paragraph('2. Requisitos funcionais', S['part']))
    st.append(Paragraph(
        '%d requisitos em %d módulos. O identificador segue o padrão RF-MÓDULO-NÚMERO e é estável: '
        'use-o em commits, tarefas e casos de teste.' % (len(DATA['rf']), len(mods)), S['partnote']))
    for i, m in enumerate(mods):
        lst = rf_do(m['id'])
        if not lst:
            continue
        st.append(Paragraph('2.%d  %s <font name="Mono" size="7.6" color="#7A6F66">(%d)</font>'
                            % (i + 1, esc(m['nome']), len(lst)), S['sec']))
        st.extend(rule(LINE2, 0.8, 2))
        for r in lst:
            out = requisito(r)
            st.extend(out if isinstance(out, list) else [out])

    st.append(PageBreak())

    # ---------------- 3. requisitos não funcionais ----------------
    st.append(Paragraph('3. Requisitos não funcionais', S['part']))
    st.append(Paragraph(
        'Atributos de qualidade que valem para o sistema inteiro. Onde havia número verificável ele está '
        'no texto — requisito sem métrica não é testável.', S['partnote']))
    for i, c in enumerate(cats):
        lst = [r for r in DATA['rnf'] if r['cat'] == c]
        head = Paragraph('3.%d  %s <font name="Mono" size="7.6" color="#7A6F66">(%d)</font>'
                         % (i + 1, esc(c), len(lst)), S['sec'])
        rows = [[Paragraph('ID', S['meta']), Paragraph('REQUISITO', S['meta']), Paragraph('ESPECIFICAÇÃO', S['meta'])]]
        rows += [[Paragraph('<font name="Mono" size="7.2" color="#C4491A">%s</font>' % r['id'], S['cell']),
                  Paragraph(esc(r['t']), S['cellb']),
                  Paragraph(esc(r['d']), S['cell'])] for r in lst]
        tbl = kv_table(rows, [2.5 * cm, 3.6 * cm, CONTENT_W - 6.1 * cm], repeat=1)
        # seções curtas migram inteiras para a página seguinte em vez de deixar linha órfã
        st.append(KeepTogether([head, tbl]) if len(lst) <= 6 else head)
        if len(lst) > 6:
            st.append(tbl)

    st.append(PageBreak())

    # ---------------- 4. regras de negócio ----------------
    st.append(Paragraph('4. Regras de negócio', S['part']))
    st.append(Paragraph(
        'Regras que atravessam módulos e precisam valer igual em qualquer tela que as toque. '
        'Divergência entre telas aqui é defeito, não configuração.', S['partnote']))
    rows = [[Paragraph('ID', S['meta']), Paragraph('REGRA', S['meta']), Paragraph('DEFINIÇÃO', S['meta'])]]
    rows += [[Paragraph('<font name="Mono" size="7.2" color="#C4491A">%s</font>' % r['id'], S['cell']),
              Paragraph(esc(r['t']), S['cellb']),
              Paragraph(esc(r['d']), S['cell'])] for r in DATA['rn']]
    st.append(kv_table(rows, [1.7 * cm, 4.4 * cm, CONTENT_W - 6.1 * cm], repeat=1))
    st.append(PageBreak())

    # ---------------- 5. modelo de dados ----------------
    st.append(Paragraph('5. Modelo de dados', S['part']))
    st.append(Paragraph('Entidades centrais inferidas a partir do comportamento das telas do protótipo.', S['partnote']))
    rows = [[Paragraph('GRUPO', S['meta']), Paragraph('ENTIDADES', S['meta'])]]
    rows += [[Paragraph(esc(g['grupo']), S['cellb']), Paragraph(esc(g['tabelas']), S['cellm'])] for g in DATA['dados']]
    st.append(kv_table(rows, [3.2 * cm, CONTENT_W - 3.2 * cm], repeat=1))
    st.append(Spacer(1, 18))

    # ---------------- 6. fora de escopo ----------------
    st.append(Paragraph('6. Fora de escopo', S['part']))
    st.append(Paragraph(
        'O que o produto deliberadamente <b>não</b> faz nesta versão. Registrado para evitar expectativa '
        'equivocada em venda e implantação.', S['partnote']))
    rows = [[Paragraph('ITEM', S['meta']), Paragraph('DECISÃO', S['meta'])]]
    rows += [[Paragraph(esc(f['t']), S['cellb']), Paragraph(esc(f['d']), S['cell'])] for f in DATA['foraEscopo']]
    st.append(kv_table(rows, [4.6 * cm, CONTENT_W - 4.6 * cm], repeat=1))

    st.extend(rule(LINE, 0.5, 14))
    st.append(Paragraph(
        'Documento gerado a partir de docs/requisitos.data.js — fonte única deste PDF, '
        'do REQUISITOS.md e da versão em página. %s.' % M['data'], S['meta']))

    return st


if __name__ == '__main__':
    d = build_doc()
    d.multiBuild(story())
    print('OK  %s  (%.0f KB)' % (OUT, os.path.getsize(OUT) / 1024.0))
