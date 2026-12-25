#!/usr/bin/env python3
"""Manual PDF y presentación PPTX del módulo 2 a partir de courses/m2.json (npx tsx scripts/export-m2.ts)."""
import json, os, sys, re, unicodedata
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, ListFlowable, ListItem
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
N = sys.argv[1]
D = json.load(open(os.path.join(ROOT, f"courses/m{N}.json"), encoding="utf-8"))
SL = re.sub(r"[^A-Za-z0-9]+", "_", unicodedata.normalize("NFD", D["title"]).encode("ascii", "ignore").decode()).strip("_")
G, O = colors.HexColor("#182B3A"), colors.HexColor("#F29B38")
def S(n, **k):
    b = dict(fontName="Helvetica", fontSize=10.5, leading=15, textColor=G); b.update(k); return ParagraphStyle(n, **b)
st = {"p": S("p", spaceAfter=6), "h1": S("h1", fontName="Helvetica-Bold", fontSize=20, leading=24, spaceBefore=6, spaceAfter=8),
      "h2": S("h2", fontName="Helvetica-Bold", fontSize=13, leading=17, spaceBefore=10, spaceAfter=4),
      "kick": S("k", fontName="Helvetica-Bold", fontSize=9, textColor=O, spaceAfter=2),
      "warn": S("w", fontName="Helvetica-Bold", backColor=colors.HexColor("#fff4e0"), borderColor=O, borderWidth=1, borderPadding=7, spaceBefore=8, spaceAfter=10),
      "note": S("n", backColor=colors.HexColor("#eef4f8"), borderPadding=6, spaceBefore=6, spaceAfter=8),
      "verify": S("v", fontSize=9, backColor=colors.HexColor("#eef1f3"), borderPadding=6, spaceBefore=8, spaceAfter=8, textColor=colors.HexColor("#34495a")),
      "title": S("t", fontName="Helvetica-Bold", fontSize=30, leading=36, textColor=colors.white), "sub": S("s", fontSize=14, leading=18, textColor=O)}
e = lambda t: t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
def page(c, d):
    c.saveState(); c.setFillColor(G); c.rect(0, A4[1] - 12*mm, A4[0], 12*mm, stroke=0, fill=1); c.setFillColor(O); c.rect(0, A4[1] - 12*mm, 22*mm, 12*mm, stroke=0, fill=1)
    c.setFillColor(colors.white); c.setFont("Helvetica-Bold", 9); c.drawString(26*mm, A4[1] - 7.8*mm, f"PLADUR 360  |  Módulo {N} · {D['title']}")
    c.setFillColor(colors.HexColor("#51606c")); c.setFont("Helvetica", 8); c.drawString(20*mm, 10*mm, "Contenido didáctico pendiente de revisión técnica. No sustituye la documentación del fabricante ni la normativa aplicable.")
    c.drawRightString(A4[0] - 20*mm, 10*mm, "Página %d" % d.page); c.restoreState()
doc = SimpleDocTemplate(os.path.join(ROOT, f"manuales/M{N}_Manual_{SL}.pdf"), pagesize=A4, leftMargin=20*mm, rightMargin=20*mm, topMargin=22*mm, bottomMargin=18*mm,
                        title=f"PLADUR 360 · Módulo {N} · {D['title']}", author="PLADUR 360")
f = [Spacer(1, 50*mm), Paragraph("PLADUR 360", st["kick"]), Paragraph(f"Módulo {N}", st["h1"]), Paragraph(e(D["title"]), st["h1"]), Spacer(1, 6*mm), Paragraph(e(D["summary"]), st["p"]),
     Spacer(1, 10*mm), Paragraph("Manual del alumno · borrador pendiente de revisión técnica por un profesional.", st["verify"]), PageBreak()]
f.append(Paragraph("Índice", st["h1"]))
for i, l in enumerate(D["lessons"], 1): f.append(Paragraph(f"{i}. {e(l['title'])} — {l.get('durationMin','')} min", st["p"]))
f.append(PageBreak())
for i, l in enumerate(D["lessons"], 1):
    f += [Paragraph(f"LECCIÓN {i}", st["kick"]), Paragraph(e(l["title"]), st["h1"]), Paragraph("Objetivos", st["h2"])]
    f.append(ListFlowable([ListItem(Paragraph(e(o), st["p"])) for o in l["objectives"]], bulletType="bullet"))
    for b in l["content"]:
        t = b["t"]
        if t == "h": f.append(Paragraph(e(b["text"]), st["h2"]))
        elif t == "p": f.append(Paragraph(e(b["text"]), st["p"]))
        elif t == "ul": f.append(ListFlowable([ListItem(Paragraph(e(x), st["p"])) for x in b["items"]], bulletType="bullet"))
        elif t == "warn": f.append(Paragraph("SEGURIDAD / ATENCIÓN: " + e(b["text"]), st["warn"]))
        elif t == "note": f.append(Paragraph("Nota: " + e(b["text"]), st["note"]))
        elif t == "verify": f.append(Paragraph(e(b["text"]), st["verify"]))
    f.append(Paragraph("Glosario", st["h2"]))
    for g in l["glossary"]: f.append(Paragraph(f"<b>{e(g['term'])}</b>: {e(g['def'])}", st["p"]))
    f.append(PageBreak())
doc.build(f, onFirstPage=page, onLaterPages=page)

P = Presentation(); P.slide_width, P.slide_height = Inches(13.333), Inches(7.5)
def slide(title, bullets, notes="", dark=False):
    s = P.slides.add_slide(P.slide_layouts[6])
    bg = s.background.fill; bg.solid(); bg.fore_color.rgb = RGBColor(0x18, 0x2B, 0x3A) if dark else RGBColor(0xFF, 0xFF, 0xFF)
    tb = s.shapes.add_textbox(Inches(0.7), Inches(0.5), Inches(12), Inches(1.2)); p = tb.text_frame.paragraphs[0]; tb.text_frame.word_wrap = True
    p.text = title; p.font.size = Pt(34); p.font.bold = True; p.font.color.rgb = RGBColor(255, 255, 255) if dark else RGBColor(0x18, 0x2B, 0x3A)
    bar = s.shapes.add_shape(1, Inches(0.7), Inches(1.6), Inches(1.2), Inches(0.08)); bar.fill.solid(); bar.fill.fore_color.rgb = RGBColor(0xF2, 0x9B, 0x38); bar.line.fill.background()
    bx = s.shapes.add_textbox(Inches(0.7), Inches(2.0), Inches(12), Inches(4.8)); tf = bx.text_frame; tf.word_wrap = True
    for i, b in enumerate(bullets):
        q = tf.paragraphs[0] if i == 0 else tf.add_paragraph(); q.text = "• " + b; q.font.size = Pt(20); q.space_after = Pt(10)
        q.font.color.rgb = RGBColor(255, 255, 255) if dark else RGBColor(0x18, 0x2B, 0x3A)
    if notes: s.notes_slide.notes_text_frame.text = notes
slide(f"Módulo {N} · {D['title']}", [D["summary"], "Borrador pendiente de revisión técnica"], dark=True)
for i, l in enumerate(D["lessons"], 1):
    slide(f"Lección {i}: {l['title']}", l["objectives"], "Objetivos de la lección. Guion: ver manual del módulo.")
    pts = []
    for b in l["content"]:
        if b["t"] == "ul": pts += b["items"][:6]; break
    slide(f"{l['title']}: puntos clave", pts[:6] or [g["def"] for g in l["glossary"][:4]], "Desarrolla cada punto con ejemplos reales de obra.")
    warns = [b["text"] for b in l["content"] if b["t"] == "warn"]
    if warns: slide(f"{l['title']}: seguridad", warns, "Insiste en la seguridad antes de pasar a la práctica.")
slide("Antes de comercializar", ["Revisión técnica por un profesional con experiencia", "Contraste con documentación del fabricante y manuales de cada herramienta", "Contraste con la normativa de prevención vigente"], dark=True)
P.save(os.path.join(ROOT, f"presentaciones/M{N}_Presentacion_{SL}.pptx"))
print("OK")
