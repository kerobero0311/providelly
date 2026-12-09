# -*- coding: utf-8 -*-
"""Mise en forme des livrables à la charte UniLaSalle (D.EVE124) — bibliothèque standard uniquement.

Un document = un dict {titre, sous_titre, type_livrable, resume, mots_cles, abstract, keywords, blocs, references}.
Blocs : ("h1", t) ("h2", t) ("p", t) ("puces", [..]) ("tableau", legende, lignes, largeurs) ("encadre", t) ("saut",)
Sorties : .docx (Arial 11, interligne 1,15, justifié, marges 2 cm, page de titre, résumé/abstract, table des matières,
légendes de tableaux au-dessus, pagination) et .html (même contenu, imprimé en PDF par Edge).
"""
import html as H
import os, re, struct, subprocess, zipfile
import xml.dom.minidom as minidom

ICI = os.path.dirname(os.path.abspath(__file__))
LOGO = os.path.join(ICI, "logo-unilasalle.png")
MEMBRES = ["Illian AOUICH", "Lilian COUSIN", "Sabrina EL MAZIANI", "Loïc GOUSSANOU", "Wissam KHALDI", "Antoine VIEILLOT"]
# Page de garde : deux noms par ligne, prénom et nom insécables (un nom ne passe jamais seul à la ligne).
NB = [m.replace(" ", "\u00a0") for m in MEMBRES]
LIGNES_MEMBRES = ["   ·   ".join(NB[i:i + 2]) for i in range(0, len(NB), 2)]
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"'


def esc(s):
    return str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


# ------------------------------------------------------------------ DOCX
def _rpr(bold=False, italic=False, sz=None, color=None):
    x = '<w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>'
    if bold: x += "<w:b/>"
    if italic: x += "<w:i/>"
    if color: x += '<w:color w:val="%s"/>' % color
    if sz: x += '<w:sz w:val="%d"/><w:szCs w:val="%d"/>' % (sz, sz)
    return "<w:rPr>" + x + "</w:rPr>"


def _runs(text, bold=False, italic=False, sz=None, color=None):
    """Texte avec **gras** minimal et retours à la ligne."""
    out = []
    for i, seg in enumerate(str(text).split("\n")):
        if i: out.append("<w:r>" + _rpr(bold, italic, sz, color) + "<w:br/></w:r>")
        for j, part in enumerate(re.split(r"\*\*", seg)):
            if part:
                out.append("<w:r>" + _rpr(bold or j % 2 == 1, italic, sz, color) + '<w:t xml:space="preserve">' + esc(part) + "</w:t></w:r>")
    return "".join(out)


def _p(runs, style=None, jc=None, after=120, before=0, ind=None, keep=False, line=None):
    pr = "<w:pPr>"
    if style: pr += '<w:pStyle w:val="%s"/>' % style
    if keep: pr += "<w:keepNext/>"
    pr += '<w:spacing w:before="%d" w:after="%d"%s/>' % (before, after, (' w:line="%d" w:lineRule="auto"' % line) if line else "")
    if ind: pr += '<w:ind w:left="%d" w:hanging="%d"/>' % (ind, ind // 2)
    if jc: pr += '<w:jc w:val="%s"/>' % jc
    return "<w:p>" + pr + "</w:pPr>" + runs + "</w:p>"


PB = '<w:p><w:r><w:br w:type="page"/></w:r></w:p>'


def _table(rows, widths):
    bd = "<w:tblBorders>" + "".join('<w:%s w:val="single" w:sz="4" w:color="000000"/>' % s for s in ("top", "left", "bottom", "right", "insideH", "insideV")) + "</w:tblBorders>"
    tot = sum(widths)
    x = '<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/>' + bd + '<w:tblLayout w:type="fixed"/><w:tblLook w:val="04A0"/></w:tblPr><w:tblGrid>'
    x += "".join('<w:gridCol w:w="%d"/>' % int(9638 * w / tot) for w in widths) + "</w:tblGrid>"
    for ri, row in enumerate(rows):
        x += "<w:tr>" + ('<w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>' if ri == 0 else "<w:trPr><w:cantSplit/></w:trPr>")
        for ci, cell in enumerate(row):
            sh = '<w:shd w:val="clear" w:color="auto" w:fill="E7E6E6"/>' if ri == 0 else ""
            x += '<w:tc><w:tcPr><w:tcW w:w="%d" w:type="dxa"/>%s</w:tcPr>' % (int(9638 * widths[ci] / tot), sh)
            x += _p(_runs(cell, bold=(ri == 0), sz=19), jc="left", after=20, line=240) + "</w:tc>"
        x += "</w:tr>"
    return x + "</w:tbl>" + _p("", after=60)


def _logo_xml(cx, cy):
    return ('<w:p><w:pPr><w:spacing w:before="120" w:after="1100"/></w:pPr><w:r><w:drawing>'
            '<wp:inline distT="0" distB="0" distL="0" distR="0" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">'
            '<wp:extent cx="%d" cy="%d"/><wp:docPr id="1" name="Logo UniLaSalle"/>'
            '<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'
            '<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="1" name="logo.png"/><pic:cNvPicPr/></pic:nvPicPr>'
            '<pic:blipFill><a:blip r:embed="rId4"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'
            '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="%d" cy="%d"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>'
            '</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>') % (cx, cy, cx, cy)


TOC = ('<w:p><w:r><w:fldChar w:fldCharType="begin" w:dirty="true"/></w:r><w:r><w:instrText xml:space="preserve"> TOC \\o "1-2" \\h \\z \\u </w:instrText></w:r>'
       '<w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r>' + _rpr(italic=True, sz=20) +
       '<w:t xml:space="preserve">[Table des matières : dans Word, clic droit puis « Mettre à jour les champs ».]</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>')


def page_titre_docx(d, cx, cy):
    B = [_p(_runs("UniLaSalle — Campus de Beauvais", sz=20), jc="left", after=0),
         _p(_runs("19 rue Pierre Waguet, BP 30313, 60026 Beauvais Cedex", sz=20), jc="left", after=80),
         _logo_xml(cx, cy),
         _p(_runs(d["titre"], bold=True, sz=48), jc="center", after=160),
         _p(_runs(d["sous_titre"], sz=36), jc="center", after=900),
         _p(_runs("\n".join(LIGNES_MEMBRES), sz=36), jc="center", after=1000),
         _p(_runs(d["type_livrable"], sz=28), jc="center", after=80),
         _p(_runs("Année universitaire 2026-2027 — Groupe 3", sz=28), jc="center", after=80),
         _p(_runs("FISA 4e année, majeure Alimentation & Santé — UniLaSalle Beauvais", sz=28), jc="center", after=360),
         _p(_runs("Référente du module Pilotage de projet innovant : Stéphanie JOSSO", sz=24), jc="center", after=0),
         PB]
    return B


def docx(d, out):
    logo = open(LOGO, "rb").read()
    lw, lh = struct.unpack(">II", logo[16:24]); cx = 1512000; cy = int(cx * lh / lw)
    B = page_titre_docx(d, cx, cy)
    B += [_p(_runs("Résumé", bold=True, sz=28), keep=True), _p(_runs(d["resume"]), jc="both"),
          _p(_runs("**Mots-clés :** " + d["mots_cles"]), jc="both", after=240),
          _p(_runs("Abstract", bold=True, sz=28), keep=True), _p(_runs(d["abstract"]), jc="both"),
          _p(_runs("**Keywords:** " + d["keywords"]), jc="both"), PB,
          _p(_runs("Table des matières", bold=True, sz=28), keep=True), TOC, PB]
    for b in d["blocs"]:
        k = b[0]
        if k == "h1": B.append(_p(_runs(b[1]), style="Heading1"))
        elif k == "h2": B.append(_p(_runs(b[1]), style="Heading2"))
        elif k == "p": B.append(_p(_runs(b[1]), jc="both"))
        elif k == "encadre": B.append(_p(_runs(b[1], italic=True), jc="both", ind=400))
        elif k == "puces": B += [_p(_runs("•\t" + it), jc="both", after=40, ind=500) for it in b[1]]
        elif k == "tableau":
            B.append(_p(_runs(b[1], bold=True, sz=20), before=80, after=40, keep=True, jc="left"))
            B.append(_table(b[2], b[3]))
        elif k == "saut": B.append(PB)
    B.append(_p(_runs("Références bibliographiques"), style="Heading1"))
    B += [_p(_runs(r), jc="left", after=100, ind=600) for r in d["references"]]
    sect = ('<w:sectPr><w:footerReference w:type="default" r:id="rId2"/><w:footerReference w:type="first" r:id="rId3"/>'
            '<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/><w:titlePg/></w:sectPr>')
    doc = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ' + NS + "><w:body>" + "".join(B) + sect + "</w:body></w:document>"
    hstyle = lambda i, n, sz, bef: ('<w:style w:type="paragraph" w:styleId="Heading%d"><w:name w:val="heading %d"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/>'
                                    '<w:pPr><w:keepNext/><w:spacing w:before="%d" w:after="120"/><w:jc w:val="left"/><w:outlineLvl w:val="%d"/></w:pPr>'
                                    '<w:rPr><w:b/><w:sz w:val="%d"/><w:szCs w:val="%d"/></w:rPr></w:style>') % (i, i, bef, i - 1, sz, sz)
    styles = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles ' + NS + '>'
              '<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:color w:val="000000"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="fr-FR"/></w:rPr></w:rPrDefault>'
              '<w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/><w:jc w:val="both"/></w:pPr></w:pPrDefault></w:docDefaults>'
              '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>'
              + hstyle(1, 1, 28, 300) + hstyle(2, 2, 24, 200) + '</w:styles>')
    def ftr(num):
        inner = ('<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:after="0"/></w:pPr><w:r>' + _rpr(sz=18) + '<w:fldChar w:fldCharType="begin"/></w:r><w:r>' + _rpr(sz=18) +
                 '<w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r>' + _rpr(sz=18) + '<w:fldChar w:fldCharType="end"/></w:r></w:p>') if num else '<w:p/>'
        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr ' + NS + ">" + inner + "</w:ftr>"
    ct = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
          '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>'
          '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
          '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>'
          '<Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>'
          '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>'
          '<Override PartName="/word/footer2.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>'
          '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>')
    rels = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
            '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>')
    drels = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
             '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
             '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>'
             '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer2.xml"/>'
             '<Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/logo.png"/>'
             '<Relationship Id="rId5" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/></Relationships>')
    settings = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:settings ' + NS + '><w:updateFields w:val="true"/><w:defaultTabStop w:val="284"/></w:settings>'
    core = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" '
            'xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>' + esc(d["titre"]) + '</dc:title><dc:creator>Groupe 3 — UniLaSalle Beauvais</dc:creator><dc:language>fr-FR</dc:language></cp:coreProperties>')
    for c in (doc, styles, ftr(True), ftr(False), settings, core): minidom.parseString(c.encode("utf-8"))
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("[Content_Types].xml", ct); z.writestr("_rels/.rels", rels); z.writestr("word/_rels/document.xml.rels", drels)
        z.writestr("word/document.xml", doc); z.writestr("word/styles.xml", styles); z.writestr("word/settings.xml", settings)
        z.writestr("word/footer1.xml", ftr(True)); z.writestr("word/footer2.xml", ftr(False)); z.writestr("docProps/core.xml", core)
        z.writestr("word/media/logo.png", logo)


# ------------------------------------------------------------------ HTML / PDF
def _inl(t):
    return re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", H.escape(str(t))).replace("\n", "<br>")


CSS = """@page{size:A4;margin:20mm;@bottom-center{content:counter(page);font:9pt Arial}}
@page:first{@bottom-center{content:none}}
body{font-family:Arial,Helvetica,sans-serif;font-size:11pt;line-height:1.15;color:#000;text-align:justify;margin:0}
.titre{page-break-after:always;text-align:center;height:250mm;position:relative}
.titre .adr{text-align:left;font-size:10pt}.titre img{display:block;width:42mm;margin:6mm 0 28mm}
.titre h1{font-size:24pt;margin:0 0 4mm}.titre .st{font-size:18pt;margin-bottom:24mm}.titre .au{font-size:18pt;margin-bottom:24mm}
.titre .ty{font-size:14pt;margin:1mm 0}.titre .ref{font-size:12pt;margin-top:10mm}
h2.sec{font-size:14pt;margin:8mm 0 3mm;text-align:left;page-break-after:avoid}h3{font-size:12pt;margin:5mm 0 2mm;text-align:left;page-break-after:avoid}
p{margin:0 0 2.2mm}ul{margin:0 0 2.5mm 6mm;padding-left:4mm}li{margin-bottom:1mm}
.cap{font-weight:bold;font-size:10pt;margin:3mm 0 1mm;text-align:left;page-break-after:avoid}
table{border-collapse:collapse;width:100%;margin-bottom:3mm;font-size:9.5pt;text-align:left;page-break-inside:auto}
th,td{border:0.5pt solid #000;padding:1.2mm 1.6mm;vertical-align:top}th{background:#e7e6e6}tr{page-break-inside:avoid}
.enc{margin:2mm 0 3mm 6mm;font-style:italic}.pb{page-break-after:always}
.toc{list-style:none;padding:0;margin:0}.toc li{margin:1mm 0}.toc .l2{padding-left:6mm}
.refs p{padding-left:8mm;text-indent:-8mm;text-align:left}"""


def html(d, out_html):
    logo = os.path.relpath(LOGO, os.path.dirname(out_html)).replace("\\", "/")
    h = ['<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>' + H.escape(d["titre"]) + "</title><style>" + CSS + "</style></head><body>",
         '<div class="titre"><div class="adr">UniLaSalle — Campus de Beauvais<br>19 rue Pierre Waguet, BP 30313, 60026 Beauvais Cedex</div>',
         '<img src="' + logo + '" alt="Logo UniLaSalle"><h1>' + _inl(d["titre"]) + '</h1><div class="st">' + _inl(d["sous_titre"]) + "</div>",
         '<div class="au">' + "<br>".join("&nbsp;&nbsp;·&nbsp;&nbsp;".join(m.replace(" ", "&nbsp;") for m in MEMBRES[i:i + 2]) for i in range(0, len(MEMBRES), 2)) + "</div>",
         '<div class="ty">' + _inl(d["type_livrable"]) + '</div><div class="ty">Année universitaire 2026-2027 — Groupe 3</div>',
         '<div class="ty">FISA 4e année, majeure Alimentation &amp; Santé — UniLaSalle Beauvais</div>',
         '<div class="ref">Référente du module Pilotage de projet innovant : Stéphanie JOSSO</div></div>',
         '<h3>Résumé</h3><p>' + _inl(d["resume"]) + "</p><p><b>Mots-clés :</b> " + _inl(d["mots_cles"]) + "</p>",
         '<h3>Abstract</h3><p lang="en">' + _inl(d["abstract"]) + "</p><p><b>Keywords:</b> " + _inl(d["keywords"]) + '</p><div class="pb"></div>',
         '<h3>Table des matières</h3><ul class="toc">']
    for b in d["blocs"]:
        if b[0] in ("h1", "h2"): h.append('<li class="%s">%s</li>' % ("l1" if b[0] == "h1" else "l2", _inl(b[1])))
    h.append('<li class="l1">Références bibliographiques</li></ul><div class="pb"></div>')
    for b in d["blocs"]:
        k = b[0]
        if k == "h1": h.append('<h2 class="sec">' + _inl(b[1]) + "</h2>")
        elif k == "h2": h.append("<h3>" + _inl(b[1]) + "</h3>")
        elif k == "p": h.append("<p>" + _inl(b[1]) + "</p>")
        elif k == "encadre": h.append('<p class="enc">' + _inl(b[1]) + "</p>")
        elif k == "puces": h.append("<ul>" + "".join("<li>" + _inl(i) + "</li>" for i in b[1]) + "</ul>")
        elif k == "tableau":
            tot = sum(b[3]); rows = b[2]
            h.append('<div class="cap">' + _inl(b[1]) + "</div><table><colgroup>" + "".join('<col style="width:%.1f%%">' % (100 * w / tot) for w in b[3]) + "</colgroup>")
            h.append("<thead><tr>" + "".join("<th>" + _inl(c) + "</th>" for c in rows[0]) + "</tr></thead><tbody>")
            h += ["<tr>" + "".join("<td>" + _inl(c) + "</td>" for c in r) + "</tr>" for r in rows[1:]]
            h.append("</tbody></table>")
        elif k == "saut": h.append('<div class="pb"></div>')
    h.append('<h2 class="sec">Références bibliographiques</h2><div class="refs">' + "".join("<p>" + _inl(r) + "</p>" for r in d["references"]) + "</div></body></html>")
    open(out_html, "w", encoding="utf-8").write("".join(h))


def pdf(src_html, out_pdf, landscape=False):
    url = "file:///" + os.path.abspath(src_html).replace("\\", "/")
    args = [EDGE, "--headless", "--disable-gpu", "--no-pdf-header-footer", "--print-to-pdf=" + os.path.abspath(out_pdf), url]
    if landscape: args.insert(3, "--landscape")
    prof = os.path.join(os.environ.get("TEMP", ICI), "edge-pdf-terroir")
    args.insert(1, "--user-data-dir=" + prof)       # profil isolé : n'interfère pas avec un Edge ouvert
    for essai in range(3):
        try:
            subprocess.run(args, check=True, capture_output=True, timeout=90)
            return
        except subprocess.TimeoutExpired:
            if essai == 2: raise
