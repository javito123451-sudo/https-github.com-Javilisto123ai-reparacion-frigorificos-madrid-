#!/usr/bin/env python3
"""Genera los descargables de la lección 1 a partir de content/leccion-1/*.
Salida: private-files/leccion-1/  (se sirven desde /api/descargas con control de acceso)
        public/brand/*.png (isotipo)"""
import json, re, os, math
from pathlib import Path
from PIL import Image, ImageDraw
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR

ROOT = Path(__file__).resolve().parent.parent
C = ROOT / "content" / "leccion-1"
OUT = ROOT / "private-files" / "leccion-1"
OUT.mkdir(parents=True, exist_ok=True)
(ROOT / "public" / "brand").mkdir(parents=True, exist_ok=True)

BG, P1, P2, LINE = "#070C15", "#0C1626", "#101C2E", "#2B4260"
CYAN, BLUE, CORAL, TXT, TXT2 = "#2DE2E6", "#1F6FD1", "#FF3D5A", "#EAF4FB", "#9DB1C5"
DATE = "22 de diciembre de 2026"

pdfmetrics.registerFont(TTFont("DV", "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"))
pdfmetrics.registerFont(TTFont("DVB", "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"))
pdfmetrics.registerFont(TTFont("DVI", "/usr/share/fonts/truetype/liberation/LiberationSans-Italic.ttf"))
pdfmetrics.registerFont(TTFont("DVBI", "/usr/share/fonts/truetype/liberation/LiberationSans-BoldItalic.ttf"))
pdfmetrics.registerFontFamily("DV", normal="DV", bold="DVB", italic="DVI", boldItalic="DVBI")

def load(name): return json.load(open(C / name, encoding="utf-8"))

# ---------- Isotipo PNG ----------
def isotipo_png(path, size=512, bg=None):
    S = size * 2
    im = Image.new("RGBA", (S, S), bg or (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    pad, w = int(S * .08), int(S * .075)
    # círculo abierto de 360° (con una pequeña apertura arriba a la derecha)
    d.arc([pad, pad, S - pad, S - pad], start=-50, end=280, fill=CYAN, width=w)
    cx, cy, r = S / 2, S / 2, S * .2
    tri = [(cx - r * .7, cy - r), (cx - r * .7, cy + r), (cx + r * 1.1, cy)]
    d.polygon(tri, fill="#FFFFFF")
    im = im.resize((size, size), Image.LANCZOS)
    im.save(path)
isotipo_png(ROOT / "public" / "brand" / "isotipo-512.png")
isotipo_png(OUT / "_isotipo.png", 256)

# ---------- Markdown mínimo → reportlab ----------
def esc(s):
    s = s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
    s = re.sub(r"(?<![\*\w])\*(?!\s)(.+?)(?<!\s)\*(?!\*)", r"<i>\1</i>", s)
    return s

ST = {
    "h1": ParagraphStyle("h1", fontName="DVB", fontSize=20, leading=25, textColor=colors.HexColor(BLUE), spaceBefore=6, spaceAfter=8),
    "h2": ParagraphStyle("h2", fontName="DVB", fontSize=14, leading=18, textColor=colors.HexColor(BLUE), spaceBefore=14, spaceAfter=5),
    "h3": ParagraphStyle("h3", fontName="DVB", fontSize=11.5, leading=15, textColor=colors.HexColor("#0C1626"), spaceBefore=9, spaceAfter=3),
    "p": ParagraphStyle("p", fontName="DV", fontSize=9.6, leading=14.2, spaceAfter=5),
    "li": ParagraphStyle("li", fontName="DV", fontSize=9.6, leading=14, leftIndent=14, bulletIndent=3, spaceAfter=2),
    "q": ParagraphStyle("q", fontName="DV", fontSize=9.6, leading=14, leftIndent=10, borderPadding=(5, 6, 5, 8), textColor=colors.HexColor("#0C1626"), backColor=colors.HexColor("#E6F7FA"), spaceBefore=4, spaceAfter=8, borderColor=colors.HexColor(CYAN), borderWidth=0),
    "cell": ParagraphStyle("cell", fontName="DV", fontSize=8.6, leading=11.5),
    "cellh": ParagraphStyle("cellh", fontName="DVB", fontSize=8.6, leading=11.5, textColor=colors.white),
    "small": ParagraphStyle("small", fontName="DV", fontSize=8, leading=11, textColor=colors.HexColor("#4A5B6E")),
}

def md_to_flow(md):
    out, lines, i = [], md.strip().split("\n"), 0
    while i < len(lines):
        ln = lines[i]
        if not ln.strip(): i += 1; continue
        if ln.startswith("### "): out.append(Paragraph(esc(ln[4:]), ST["h3"]))
        elif ln.startswith("## "): out.append(Paragraph(esc(ln[3:]), ST["h2"]))
        elif ln.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                cells = [c.strip() for c in lines[i].strip().strip("|").split("|")]
                if not all(re.fullmatch(r"-+", c) for c in cells): rows.append(cells)
                i += 1
            data = [[Paragraph(esc(c), ST["cellh"] if r == 0 else ST["cell"]) for c in row] for r, row in enumerate(rows)]
            t = Table(data, colWidths=None, repeatRows=1)
            t.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, 0), colors.HexColor(BLUE)), ("GRID", (0, 0), (-1, -1), .4, colors.HexColor("#B8C6D6")),
                                   ("VALIGN", (0, 0), (-1, -1), "TOP"), ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F1F6FA")]),
                                   ("TOPPADDING", (0, 0), (-1, -1), 3), ("BOTTOMPADDING", (0, 0), (-1, -1), 3)]))
            out += [t, Spacer(1, 6)]; continue
        elif ln.startswith("> "):
            buf = []
            while i < len(lines) and lines[i].startswith(">"): buf.append(lines[i][1:].strip()); i += 1
            out.append(Paragraph(esc("<br/>".join(buf)).replace("&lt;br/&gt;", "<br/>"), ST["q"])); continue
        elif re.match(r"^(\d+)\. ", ln):
            while i < len(lines) and re.match(r"^(\d+)\. ", lines[i]):
                n, tx = re.match(r"^(\d+)\. (.*)", lines[i]).groups()
                out.append(Paragraph(esc(tx), ST["li"], bulletText=n + "."));  i += 1
            continue
        elif ln.startswith("- "):
            while i < len(lines) and lines[i].startswith("- "):
                out.append(Paragraph(esc(lines[i][2:]), ST["li"], bulletText="•")); i += 1
            continue
        else:
            buf = [ln]
            while i + 1 < len(lines) and lines[i + 1].strip() and not re.match(r"^(#|\||>|- |\d+\. )", lines[i + 1]): i += 1; buf.append(lines[i])
            out.append(Paragraph(esc(" ".join(buf)), ST["p"]))
        i += 1
    return out

def make_pdf(path, title, subtitle, story, footer):
    def page(c, doc):
        c.saveState()
        c.setFont("DV", 7.5); c.setFillColor(colors.HexColor("#6B7C8F"))
        c.drawString(18 * mm, 10 * mm, footer)
        c.drawRightString(A4[0] - 18 * mm, 10 * mm, f"Página {doc.page}")
        c.setStrokeColor(colors.HexColor(CYAN)); c.setLineWidth(1.2); c.line(18 * mm, A4[1] - 14 * mm, 38 * mm, A4[1] - 14 * mm)
        c.restoreState()
    def cover(c, doc):
        c.saveState()
        c.setFillColor(colors.HexColor(BG)); c.rect(0, 0, *A4, stroke=0, fill=1)
        c.setStrokeColor(colors.HexColor("#14233a")); c.setLineWidth(.4)
        for x in range(0, int(A4[0]), 20): c.line(x, 0, x, A4[1])
        for y in range(0, int(A4[1]), 20): c.line(0, y, A4[0], y)
        c.drawImage(str(OUT / "_isotipo.png"), 22 * mm, A4[1] - 62 * mm, 30 * mm, 30 * mm, mask="auto")
        c.setFillColor(colors.HexColor(CYAN)); c.setFont("DVB", 10); c.drawString(22 * mm, A4[1] - 74 * mm, "ACADEMIA VÍDEO IA 360")
        c.setFillColor(colors.HexColor(TXT)); c.setFont("DVB", 30)
        y = A4[1] - 110 * mm
        for part in title.split("\n"): c.drawString(22 * mm, y, part); y -= 38
        c.setFillColor(colors.HexColor(TXT2)); c.setFont("DV", 12); c.drawString(22 * mm, y - 6, subtitle)
        c.setFillColor(colors.HexColor(CORAL)); c.circle(23.5 * mm, 28 * mm, 1.6 * mm, stroke=0, fill=1)
        c.setFillColor(colors.HexColor(TXT2)); c.setFont("DV", 8.5)
        c.drawString(28 * mm, 27 * mm, f"Imagina. Describe. Crea vídeo con IA.  ·  Versión del {DATE}")
        c.restoreState()
    doc = BaseDocTemplate(str(path), pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm, topMargin=20 * mm, bottomMargin=18 * mm, title=title.replace("\n", " "), author="Academia Vídeo IA 360")
    fr = Frame(18 * mm, 18 * mm, A4[0] - 36 * mm, A4[1] - 38 * mm, id="f")
    doc.addPageTemplates([PageTemplate(id="cover", frames=[Frame(22 * mm, 20 * mm, A4[0] - 44 * mm, 10 * mm)], onPage=cover, autoNextPageTemplate="body"), PageTemplate(id="body", frames=[fr], onPage=page)])
    doc.build([Spacer(1, 1), PageBreak()] + story)

apuntes = (C / "apuntes.md").read_text(encoding="utf-8")
glos = load("glosario.json"); prompts = load("prompts.json"); exam = load("examen.json"); act = load("actividad.json")
guion = load("guion.json"); slides = load("slides.json")

# ---------- 1. Manual del alumno ----------
story = [Paragraph("Manual · Lección 1", ST["h1"]), Paragraph("Todo lo que se explica en el vídeo, para leer con calma y consultar cuando quieras.", ST["p"])]
story += md_to_flow(apuntes)
story += [PageBreak(), Paragraph("Glosario", ST["h1"])]
for g in glos: story.append(Paragraph(f"<b>{esc(g['term'])}.</b> {esc(g['def'])}", ST["p"]))
story += [PageBreak(), Paragraph("Biblioteca de prompts para copiar", ST["h1"]),
          Paragraph("Todos usan personajes inventados. Cámbialos por los tuyos y modifica un elemento cada vez para ver qué cambia.", ST["p"])]
for p in prompts:
    story.append(KeepTogether([Paragraph(esc(p["title"]) + f" <font size=8 color='#4A5B6E'>· {esc(p['category'])}</font>", ST["h3"]), Paragraph(esc(p["prompt"]), ST["q"]), Paragraph(esc(p["note"]), ST["small"])]))
story += [Spacer(1, 14), Paragraph("Nota: Academia Vídeo IA 360 es una formación privada. Los certificados no tienen validez oficial. Los datos de precio, créditos y duración de herramientas se consultan en la Biblioteca del campus, con su fuente y fecha de revisión; las cifras de los ejemplos son inventadas.", ST["small"])]
make_pdf(OUT / "manual-leccion-1.pdf", "Vídeo con IA\ndesde cero", "Lección 1 · ¿Qué es el vídeo con IA?  ·  Manual del alumno", story, "Academia Vídeo IA 360 · Manual · Lección 1")

# ---------- 2. Guion del profesor ----------
story = [Paragraph("Guion completo del profesor", ST["h1"]), Paragraph(f"Duración objetivo: {esc(guion['duracion_objetivo'])}", ST["p"]),
         Paragraph("Cada bloque indica el tiempo orientativo, lo que aparece en pantalla, notas de interpretación y el texto íntegro de la narración.", ST["p"])]
for s in guion["segmentos"]:
    story.append(KeepTogether([Paragraph(f"{esc(s['tiempo'])} · {esc(s['titulo'])}", ST["h2"]),
        Paragraph(f"<b>En pantalla:</b> {esc(s['pantalla'])}", ST["p"]), Paragraph(f"<b>Notas:</b> {esc(s['notas'])}", ST["p"])]))
    story.append(Paragraph("<b>Narración:</b> " + esc(s["narracion"]), ST["q"]))
make_pdf(OUT / "guion-profesor-leccion-1.pdf", "Guion del profesor\nLección 1", "¿Qué es el vídeo con IA?  ·  Uso interno", story, "Academia Vídeo IA 360 · Guion · Solo profesorado")

# ---------- 3. Narración ----------
nar = [f"# Narración · {guion['titulo']}", "", "Texto para locución, en español de España. Lectura continua sin acotaciones.", f"Versión del {DATE}.", ""]
for s in guion["segmentos"]: nar += [f"## {s['titulo']} ({s['tiempo']})", "", s["narracion"], ""]
(OUT / "narracion-leccion-1.md").write_text("\n".join(nar), encoding="utf-8")
words = sum(len(s["narracion"].split()) for s in guion["segmentos"])
print("palabras de narración:", words, "≈", round(words / 150, 1), "min")

# ---------- 4. Solucionario ----------
TY = {"mcq": "Opción múltiple", "tf": "Verdadero o falso", "match": "Relacionar", "order": "Ordenar", "case": "Caso práctico"}
def ans(q):
    d = q["data"]
    if q["type"] in ("mcq", "case"): return d["options"][d["answer"]]
    if q["type"] == "tf": return "Verdadero" if d["answer"] else "Falso"
    if q["type"] == "match": return "; ".join(f"{l} → {d['right'][a]}" for l, a in zip(d["left"], d["answer"]))
    return " → ".join(d["items"])
story = [Paragraph("Solucionario del profesor", ST["h1"]), Paragraph("Examen de la lección 1 (10 preguntas, aprobado con 7 o más) y actividad de relacionar. Cada pregunta vale 1 punto.", ST["p"])]
story.append(Paragraph("Examen", ST["h2"]))
for n, q in enumerate(exam, 1):
    story.append(KeepTogether([Paragraph(f"{n}. {esc(q['prompt'])} <font size=8 color='#4A5B6E'>({TY[q['type']]})</font>", ST["h3"]),
        *( [Paragraph(esc(q["data"]["scenario"]), ST["small"])] if q["data"].get("scenario") else [] ),
        Paragraph(f"<b>Respuesta correcta:</b> {esc(ans(q))}", ST["p"]), Paragraph(f"<b>Explicación:</b> {esc(q['explanation'])}", ST["p"])]))
story.append(Paragraph("Actividad: relacionar fragmentos", ST["h2"]))
story.append(Paragraph(esc(act["intro"]), ST["p"]))
for l, a, e in zip(act["data"]["left"], act["data"]["answer"], act["explanations"]): story.append(Paragraph("• " + esc(e), ST["li"]))
story.append(Paragraph("Criterio de superación: acertar los siete emparejamientos.", ST["p"]))
make_pdf(OUT / "solucionario-profesor-leccion-1.pdf", "Solucionario\nLección 1", "Examen y actividad  ·  Solo profesorado", story, "Academia Vídeo IA 360 · Solucionario · Solo profesorado")

# ---------- 5. Biblioteca de prompts (texto plano) ----------
lines = ["# Biblioteca de prompts · Lección 1", "", "Personajes inventados. Copia, pega y cambia un elemento cada vez.", ""]
for p in prompts: lines += [f"## {p['title']} ({p['category']})", "", p["prompt"], "", f"_{p['note']}_", ""]
(OUT / "biblioteca-prompts-leccion-1.md").write_text("\n".join(lines), encoding="utf-8")

# ---------- 6. Presentación PPTX ----------
rgb = lambda h: RGBColor.from_string(h.lstrip("#").upper())
prs = Presentation(); prs.slide_width = Inches(13.333); prs.slide_height = Inches(7.5)
blank = prs.slide_layouts[6]
HF, BF = "Chakra Petch", "IBM Plex Sans"

def bgslide():
    s = prs.slides.add_slide(blank)
    f = s.background.fill; f.solid(); f.fore_color.rgb = rgb(BG)
    for x in range(0, 14):  # cuadrícula fina
        ln = s.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(x), 0, Emu(6000), prs.slide_height); ln.fill.solid(); ln.fill.fore_color.rgb = rgb("#101C2E"); ln.line.fill.background()
    for y in range(0, 8):
        ln = s.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, Inches(y), prs.slide_width, Emu(6000)); ln.fill.solid(); ln.fill.fore_color.rgb = rgb("#101C2E"); ln.line.fill.background()
    # esquinas de visor
    for (x, y, dx, dy) in [(.4, .4, 1, 1), (12.93, .4, -1, 1), (.4, 7.1, 1, -1), (12.93, 7.1, -1, -1)]:
        for horiz in (True, False):
            r = s.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(x if (horiz and dx > 0) or (not horiz) else x - .45), Inches(y if (not horiz and dy > 0) or horiz else y - .45), Inches(.45 if horiz else .03), Inches(.03 if horiz else .45))
            r.fill.solid(); r.fill.fore_color.rgb = rgb(CYAN); r.line.fill.background()
    return s

def text(s, x, y, w, h, t, size=18, color=TXT, bold=False, font=BF, align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP):
    tb = s.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h)); tf = tb.text_frame; tf.word_wrap = True; tf.vertical_anchor = anchor
    lines = t if isinstance(t, list) else [t]
    for i, l in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph(); p.alignment = align; p.space_after = Pt(8)
        r = p.add_run(); r.text = l; r.font.size = Pt(size); r.font.bold = bold; r.font.name = font; r.font.color.rgb = rgb(color)
    return tb

def head(s, title, n):
    text(s, .8, .55, 11.5, 1, title, 34, TXT, True, HF)
    bar = s.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(.82), Inches(1.45), Inches(1.2), Inches(.05)); bar.fill.solid(); bar.fill.fore_color.rgb = rgb(CYAN); bar.line.fill.background()
    text(s, 11.3, 6.9, 1.8, .4, f"{n:02d} · Vídeo IA 360", 11, TXT2, False, HF, PP_ALIGN.RIGHT)

def panel(s, x, y, w, h, fill=P1):
    r = s.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h)); r.fill.solid(); r.fill.fore_color.rgb = rgb(fill); r.line.color.rgb = rgb(LINE); r.line.width = Pt(.75); return r

for n, sl in enumerate(slides, 1):
    s = bgslide(); k = sl["kind"]
    if k == "cover":
        s.shapes.add_picture(str(ROOT / "public/brand/isotipo-512.png"), Inches(.9), Inches(1.0), Inches(1.5), Inches(1.5))
        text(s, .9, 2.8, 11, .5, "ACADEMIA VÍDEO IA 360", 16, CYAN, True, HF)
        text(s, .9, 3.3, 11.5, 1.6, sl["title"], 54, TXT, True, HF)
        text(s, .9, 5.0, 11, .6, sl["subtitle"], 22, TXT2)
        text(s, .9, 6.5, 11, .4, "Imagina. Describe. Crea vídeo con IA.", 14, CORAL, True, HF)
    elif k in ("list", "steps", "example"):
        head(s, sl["title"], n)
        y = 1.9
        for b in sl["bullets"]:
            panel(s, .8, y, 11.7, .78 if len(sl["bullets"]) > 5 else .9, P1)
            text(s, 1.0, y + .08, 11.3, .7, b, 20, TXT, False, BF, anchor=MSO_ANCHOR.MIDDLE)
            y += .95 if len(sl["bullets"]) > 5 else 1.05
    elif k == "compare":
        head(s, sl["title"], n)
        for i, side in enumerate(("left", "right")):
            x = .8 + i * 6.0; d = sl[side]
            panel(s, x, 1.9, 5.7, 4.6, P1 if i == 0 else P2)
            text(s, x + .3, 2.05, 5.1, .5, d["head"].upper(), 16, CORAL if i == 0 else CYAN, True, HF)
            text(s, x + .3, 2.8, 5.1, 3, d["text"], 22 if i == 0 else 17, TXT)
            text(s, x + .3, 5.8, 5.1, .5, d["foot"], 16, TXT2, True, HF)
    elif k == "seven":
        head(s, sl["title"], n)
        for i, it in enumerate(sl["items"]):
            col, row = i % 4, i // 4
            x, y = .8 + col * 3.0, 2.1 + row * 2.3
            panel(s, x, y, 2.8, 2.0, P1)
            text(s, x + .2, y + .15, 2.4, .6, f"{i+1:02d}", 28, CYAN, True, HF)
            text(s, x + .2, y + 1.0, 2.4, .8, it, 26, TXT, True, HF)
    elif k == "formula":
        head(s, sl["title"], n)
        y = 1.9
        for f in sl["formula"]:
            panel(s, .8, y, 11.7, 1.1, P2); text(s, 1.0, y + .1, 11.3, .9, f, 22, CYAN, True, HF, anchor=MSO_ANCHOR.MIDDLE); y += 1.3
        for b in sl["bullets"]:
            text(s, 1.0, y + .1, 11.3, .6, "• " + b, 18, TXT2); y += .7
    s.notes_slide.notes_text_frame.text = sl.get("notes", "")
prs.save(OUT / "presentacion-leccion-1.pptx")
os.remove(OUT / "_isotipo.png")
print("OK:", sorted(p.name for p in OUT.iterdir()))
