#!/usr/bin/env python3
"""Genera los materiales descargables de la lección 1 a partir de las fuentes en /courses:
   - presentaciones/leccion-01-que-es-la-electricidad.pptx   (PowerPoint con notas del orador)
   - manuales/leccion-01-que-es-la-electricidad.pdf           (manual del alumno)
   - manuales/leccion-01-guion-y-narracion.pdf                (guion del profesor + narración)
   - evaluaciones/leccion-01-solucionario.pdf                 (solucionario del examen)
   - courses/.../guion.md y narracion.txt
Uso: python3 scripts/build_documents.py   (requiere python-pptx y reportlab)
"""
import json, re, os, sys
from pathlib import Path
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Image, Table, TableStyle, PageBreak, KeepTogether, ListFlowable, ListItem
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

ROOT = Path(__file__).resolve().parent.parent
# num -> (carpeta, prefijo de archivos, título corto del portada en dos líneas)
LESSONS = {
  "1": ("leccion-01", "leccion-01-que-es-la-electricidad", ["¿Qué es la", "electricidad?"], "¿Qué es la electricidad?"),
  "2": ("leccion-02", "leccion-02-magnitudes-electricas", ["Tensión, intensidad", "y resistencia"], "Magnitudes eléctricas: tensión, intensidad y resistencia"),
  "3": ("leccion-03", "leccion-03-el-circuito-electrico", ["El circuito eléctrico", "y sus componentes"], "El circuito eléctrico y sus componentes"),
  "4": ("leccion-04", "leccion-04-unidades-y-prefijos", ["Unidades y prefijos", "del SI"], "Unidades y prefijos del Sistema Internacional"),
}
if len(sys.argv) == 1:
    import subprocess
    for n in LESSONS: subprocess.run([sys.executable, __file__, n], check=True)
    sys.exit(0)
NUM = sys.argv[1]; DIR, PFX, COVER, FULL = LESSONS[NUM]
L = ROOT / f"courses/electricidad-desde-cero/modulo-01/{DIR}"
PNG = ROOT / "assets/png"
NAVY, GOLD, GRAY, LIGHT = "#102B4E", "#D8B66A", "#65758B", "#F4F6FA"

slides = json.loads((L / "slides.json").read_text())
glos = json.loads((L / "glosario.json").read_text())
act = json.loads((L / "actividad.json").read_text())
exam = json.loads((L / "examen.json").read_text())
meta = json.loads((L / "leccion.json").read_text())
apuntes = (L / "apuntes.md").read_text()

def rgb(h): h = h.lstrip("#"); return RGBColor(int(h[:2], 16), int(h[2:4], 16), int(h[4:], 16))
def fmt_time(sec): return f"{int(sec // 60):02d}:{int(sec % 60):02d}"

# ------------------------------------------------------------------ guion y narración
t = 0
guion = ["# Guion del profesor — Lección 1: ¿Qué es la electricidad?", "",
         "**Curso:** Electricidad desde cero · **Módulo 1:** Introducción a los fundamentos de electricidad",
         f"**Duración estimada del vídeo:** {fmt_time(sum(s['seconds'] for s in slides))} (a ≈140 palabras/minuto) · **Palabras:** {sum(s['words'] for s in slides)}", "",
         "Idioma: español neutro. Tono: cercano, claro y riguroso. Cada diapositiva indica el visual y el tiempo orientativo.", ""]
narr = []
for i, s in enumerate(slides, 1):
    guion += [f"## Diapositiva {i} — {s['title']}  `[{fmt_time(t)}]`", "",
              f"**Visual:** {s['visual'] or 'solo texto'}", "", "**Puntos en pantalla:**", *[f"- {b}" for b in s["bullets"]], "",
              "**Narración:**", "", s["narration"], ""]
    narr.append(s["narration"]); t += s["seconds"]
if NUM == "1":  # las lecciones 2–4 generan guion.md y narracion.txt con scripts/write_lessons.py
    (L / "guion.md").write_text("\n".join(guion))
    (L / "narracion.txt").write_text("\n\n".join(narr))

# ------------------------------------------------------------------ PPTX
prs = Presentation(); prs.slide_width = Inches(13.333); prs.slide_height = Inches(7.5)
blank = prs.slide_layouts[6]
def tb(slide, x, y, w, h, text, size=18, bold=False, color=NAVY, align=PP_ALIGN.LEFT, font="Calibri"):
    box = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h)); tf = box.text_frame; tf.word_wrap = True
    p = tf.paragraphs[0]; r = p.add_run(); r.text = text; r.font.size = Pt(size); r.font.bold = bold; r.font.color.rgb = rgb(color); r.font.name = font; p.alignment = align
    return box
for i, s in enumerate(slides, 1):
    sl = prs.slides.add_slide(blank)
    if i == 1 or s["id"] == "cierre" and False:
        sl.shapes.add_picture(str(PNG / ((s["visual"] or "00-portada") + ".png")), 0, 0, prs.slide_width, prs.slide_height)
    else:
        bg = sl.shapes.add_shape(1, 0, 0, prs.slide_width, prs.slide_height); bg.fill.solid(); bg.fill.fore_color.rgb = rgb("#FFFFFF"); bg.line.fill.background()
        hd = sl.shapes.add_shape(1, 0, 0, prs.slide_width, Inches(1.25)); hd.fill.solid(); hd.fill.fore_color.rgb = rgb(NAVY); hd.line.fill.background()
        ln = sl.shapes.add_shape(1, 0, Inches(1.25), prs.slide_width, Inches(0.07)); ln.fill.solid(); ln.fill.fore_color.rgb = rgb(GOLD); ln.line.fill.background()
        tb(sl, 0.6, 0.28, 10.5, 0.8, s["title"], 32, True, "#FFFFFF")
        sl.shapes.add_picture(str(PNG / "brand-isotipo.png"), Inches(12.0), Inches(0.2), height=Inches(0.85))
        has_img = bool(s["visual"]) and not s["visual"].startswith("00-portada")
        bw = 5.6 if has_img else 11.8
        box = sl.shapes.add_textbox(Inches(0.7), Inches(1.8), Inches(bw), Inches(4.9)); tf = box.text_frame; tf.word_wrap = True
        for k, b in enumerate(s["bullets"]):
            p = tf.paragraphs[0] if k == 0 else tf.add_paragraph()
            r = p.add_run(); r.text = "▪  " + b; r.font.size = Pt(22 if has_img else 26); r.font.color.rgb = rgb(NAVY); r.font.name = "Calibri"
            p.space_after = Pt(14)
        if has_img:
            sl.shapes.add_picture(str(PNG / (s["visual"] + ".png")), Inches(6.55), Inches(1.75), width=Inches(6.4))
        if s["id"] == "cierre" and not has_img:
            pass
        tb(sl, 0.6, 7.05, 9, 0.35, f"Academia Eléctrica 360 · Electricidad desde cero · Lección {NUM} — Formación teórica, no habilita para trabajar en instalaciones", 10, False, GRAY)
        tb(sl, 12.2, 7.05, 0.8, 0.35, str(i), 12, True, GRAY, PP_ALIGN.RIGHT)
    sl.notes_slide.notes_text_frame.text = s["narration"]
prs.core_properties.title = f"Lección {NUM} · {FULL}"; prs.core_properties.author = "Academia Eléctrica 360"
(ROOT / "presentaciones").mkdir(exist_ok=True)
prs.save(ROOT / f"presentaciones/{PFX}.pptx")

# ------------------------------------------------------------------ PDF helpers
for name, f in [("DJ", "DejaVuSans.ttf"), ("DJ-B", "DejaVuSans-Bold.ttf"), ("DJ-I", "DejaVuSans.ttf"), ("DJ-BI", "DejaVuSans-Bold.ttf")]:
    pdfmetrics.registerFont(TTFont(name, "/usr/share/fonts/truetype/dejavu/" + f))
pdfmetrics.registerFontFamily("DJ", normal="DJ", bold="DJ-B", italic="DJ-I", boldItalic="DJ-BI")
ST = dict(
  body=ParagraphStyle("body", fontName="DJ", fontSize=9.6, leading=14.2, textColor=colors.HexColor("#1B2A41"), spaceAfter=5),
  h1=ParagraphStyle("h1", fontName="DJ-B", fontSize=21, leading=26, textColor=colors.HexColor(NAVY), spaceAfter=8),
  h2=ParagraphStyle("h2", fontName="DJ-B", fontSize=14, leading=18, textColor=colors.HexColor(NAVY), spaceBefore=12, spaceAfter=5),
  h3=ParagraphStyle("h3", fontName="DJ-B", fontSize=11, leading=15, textColor=colors.HexColor(NAVY), spaceBefore=8, spaceAfter=3),
  quote=ParagraphStyle("quote", fontName="DJ", fontSize=9.4, leading=13.8, textColor=colors.HexColor(NAVY), backColor=colors.HexColor("#FBF4E2"), borderPadding=(7, 8, 7, 8), leftIndent=10, rightIndent=10, spaceBefore=6, spaceAfter=10),
  small=ParagraphStyle("small", fontName="DJ", fontSize=8, leading=11, textColor=colors.HexColor(GRAY)),
)
def inline(t):
    t = t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    t = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", t); t = re.sub(r"(?<!\*)\*(?!\s)(.+?)(?<!\s)\*(?!\*)", r"<i>\1</i>", t)
    return t
def md_to_flow(md, width):
    out = []; lines = md.split("\n"); i = 0
    while i < len(lines):
        ln = lines[i]
        if not ln.strip(): i += 1; continue
        m = re.match(r"!\[(.*?)\]\((.*?)\)", ln.strip())
        if m:
            p = PNG / (Path(m.group(2)).stem + ".png")
            if p.exists():
                w = width * 0.82; out += [Image(str(p), w, w * 540 / 960), Paragraph(m.group(1), ST["small"]), Spacer(1, 6)]
            i += 1; continue
        if ln.startswith("## "): out.append(Paragraph(inline(ln[3:]), ST["h2"])); i += 1; continue
        if ln.startswith("### "): out.append(Paragraph(inline(ln[4:]), ST["h3"])); i += 1; continue
        if ln.startswith(">"):
            q = []
            while i < len(lines) and lines[i].startswith(">"): q.append(lines[i][1:].strip()); i += 1
            out.append(Paragraph(inline(" ".join(q)), ST["quote"])); continue
        if ln.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                if not re.match(r"^\|[\s\-|]+\|$", lines[i]): rows.append([Paragraph(inline(c.strip()), ST["body"]) for c in lines[i].strip("|").split("|")])
                i += 1
            tbl = Table(rows, hAlign="LEFT"); tbl.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#E9EEF6")), ("GRID", (0, 0), (-1, -1), .4, colors.HexColor("#C9D2E0")), ("VALIGN", (0, 0), (-1, -1), "TOP")]))
            out += [tbl, Spacer(1, 8)]; continue
        if re.match(r"^(\d+\.|-) ", ln):
            items = []; ordered = bool(re.match(r"^\d+\.", ln))
            while i < len(lines) and re.match(r"^(\d+\.|-) ", lines[i]): items.append(ListItem(Paragraph(inline(re.sub(r"^(\d+\.|-) ", "", lines[i])), ST["body"]), leftIndent=14)); i += 1
            out.append(ListFlowable(items, bulletType="1" if ordered else "bullet", start=1 if ordered else "•", bulletFontName="DJ", bulletFontSize=9)); continue
        para = [ln]; i += 1
        while i < len(lines) and lines[i].strip() and not re.match(r"^(#|>|\||!\[|\d+\. |- )", lines[i]): para.append(lines[i]); i += 1
        out.append(Paragraph(inline(" ".join(para)), ST["body"]))
    return out

def footer(title):
    def _f(c, d):
        c.saveState(); c.setFont("DJ", 7.5); c.setFillColor(colors.HexColor(GRAY))
        c.drawString(2*cm, 1.2*cm, f"Academia Eléctrica 360 · {title} · Formación teórica: no acredita habilitación profesional")
        c.drawRightString(A4[0]-2*cm, 1.2*cm, f"Pág. {d.page}")
        c.setStrokeColor(colors.HexColor(GOLD)); c.setLineWidth(1.2); c.line(2*cm, 1.55*cm, A4[0]-2*cm, 1.55*cm); c.restoreState()
    return _f
def cover_page(title, subtitle, tag):
    def _c(c, d):
        W, H = A4
        c.setFillColor(colors.HexColor(NAVY)); c.rect(0, 0, W, H, fill=1, stroke=0)
        c.setFillColor(colors.HexColor(GOLD)); c.rect(0, H*0.36, W, 4, fill=1, stroke=0)
        c.drawImage(str(PNG / "brand-logo-blanco.png"), 2*cm, H-5.2*cm, width=12*cm, height=12*cm*200/760, mask="auto")
        c.setFillColor(colors.HexColor(GOLD)); c.setFont("DJ-B", 13); c.drawString(2*cm, H*0.62, tag)
        c.setFillColor(colors.white); c.setFont("DJ-B", 30)
        for k, ln in enumerate(title): c.drawString(2*cm, H*0.55 - k*36, ln)
        c.setFont("DJ", 12); c.setFillColor(colors.HexColor("#9FB0C8")); c.drawString(2*cm, H*0.55 - len(title)*36 - 10, subtitle)
        c.setFont("DJ", 8.5); c.drawString(2*cm, 2*cm, "Comprende. Aprende. Domina la electricidad. · Material educativo; no acredita habilitación profesional ni sustituye formación práctica supervisada.")
    return _c
def build(path, title, flow, cover):
    doc = SimpleDocTemplate(str(path), pagesize=A4, leftMargin=2*cm, rightMargin=2*cm, topMargin=1.8*cm, bottomMargin=2.2*cm, title=title, author="Academia Eléctrica 360")
    story = [PageBreak()] + flow
    doc.build(story, onFirstPage=cover, onLaterPages=footer(title))
W = A4[0] - 4*cm
(ROOT / "manuales").mkdir(exist_ok=True); (ROOT / "evaluaciones").mkdir(exist_ok=True)

# ------------------------------------------------------------------ manual del alumno
flow = [Paragraph("Objetivos de aprendizaje", ST["h1"]), *[Paragraph("• " + inline(o), ST["body"]) for o in meta["objectives"]], Spacer(1, 6),
        Paragraph("Cómo usar este manual", ST["h3"]),
        Paragraph("Complementa la clase en vídeo del campus. Para completar la lección debes recorrer la clase, superar la actividad (60 %) y aprobar el examen (70 %). Practica los conceptos en el <b>laboratorio virtual</b>.", ST["body"]),
        Paragraph("Apuntes", ST["h1"]) if False else Spacer(1, 4)]
flow += md_to_flow(apuntes, W)
flow += [PageBreak(), Paragraph("Glosario", ST["h1"])]
for g in glos: flow.append(Paragraph(f"<b>{inline(g['term'])}.</b> {inline(g['definition'])}", ST["body"]))
flow += [Spacer(1, 12), Paragraph("Fuentes y referencias", ST["h2"]),
         Paragraph("Contenido elaborado con fines educativos a partir de conocimientos estándar de física general y electrotecnia básica. Consulta la bibliografía y las fuentes documentadas en <i>/notebooklm/00_Biblioteca_Tecnica</i>. Las referencias normativas deben verificarse en la edición vigente del BOE antes de su uso profesional.", ST["small"]),
         Paragraph("Aviso de seguridad: esta formación es teórica. No manipules instalaciones eléctricas reales. Los trabajos eléctricos deben realizarlos profesionales cualificados y habilitados.", ST["small"])]
build(ROOT / f"manuales/{PFX}.pdf", f"Manual · Lección {NUM}", flow, cover_page(COVER, f"Manual del alumno · Lección {NUM} · Módulo 1", "ELECTRICIDAD DESDE CERO"))

# ------------------------------------------------------------------ guion PDF
flow = [Paragraph("Guion del profesor y narración", ST["h1"]), Paragraph(f"Duración estimada: <b>{fmt_time(sum(s['seconds'] for s in slides))}</b> · {sum(s['words'] for s in slides)} palabras · español neutro · 140 palabras/minuto.", ST["body"])]
t = 0
for i, s in enumerate(slides, 1):
    flow.append(KeepTogether([Paragraph(f"{i}. {inline(s['title'])} <font color='{GRAY}' size='9'>[{fmt_time(t)}]</font>", ST["h2"]),
        Paragraph("<b>Visual:</b> " + (s['visual'] or 'solo texto') + " · <b>En pantalla:</b> " + " · ".join(inline(b) for b in s['bullets']), ST["small"]), Spacer(1, 4),
        Paragraph(inline(s["narration"]), ST["body"])])); t += s["seconds"]
build(ROOT / f"manuales/leccion-0{NUM}-guion-y-narracion.pdf", f"Guion · Lección {NUM}", flow, cover_page(["Guion del profesor", "y narración"], f"Lección {NUM} · {FULL}", "MATERIAL DOCENTE"))

# ------------------------------------------------------------------ solucionario
def qline(q, n):
    d, s = q["data"], q["solution"]; tp = q["type"]
    if tp in ("mcq", "case"): ans = d["options"][s["correct"]]
    elif tp == "tf": ans = "Verdadero" if s["correct"] else "Falso"
    elif tp == "match": ans = "; ".join(f"{l} → {d['right'][k]}" for l, k in zip(d["left"], s["pairs"]))
    elif tp == "identify": ans = "; ".join(f"{it['icon']} → {d['options'][k]}" for it, k in zip(d["items"], s["answers"]))
    elif tp == "order": ans = " → ".join(d["items"][k] for k in s["order"])
    elif tp == "calc": ans = f"{str(s['value']).replace('.', ',')} {d['unit']} (tolerancia ±{s.get('tolerancePct', 1)} %)"
    elif tp == "fill": ans = "; ".join(f"{{{j}}} = {d['blanks'][j]['options'][k]}" for j, k in enumerate(s["answers"]))
    else: ans = "?"
    prompt = q["prompt"] + ((" — " + d["scenario"]) if tp == "case" else "")
    return [Paragraph(f"<b>{n}. {inline(prompt)}</b> <font color='{GRAY}' size='8'>({q['type']}, {q['points']} pt)</font>", ST["body"]),
            Paragraph(f"<b>Respuesta correcta:</b> {inline(ans)}", ST["body"]),
            Paragraph(f"<b>Explicación:</b> {inline(q['explanation'])}", ST["small"]), Spacer(1, 6)]
flow = [Paragraph("Solucionario del examen", ST["h1"]), Paragraph("Documento exclusivo para personal docente. No distribuir a alumnos antes de cerrar la evaluación. Aprobado: ≥ 70 %. Intentos: 3.", ST["body"])]
for n, q in enumerate(exam["questions"], 1): flow += qline(q, n)
flow += [Paragraph("Solucionario de la actividad", ST["h1"])]
for n, q in enumerate(act["questions"], 1): flow += qline(q, n)
build(ROOT / f"evaluaciones/leccion-0{NUM}-solucionario.pdf", f"Solucionario · Lección {NUM}", flow, cover_page(["Solucionario", "y evaluación"], f"Lección {NUM} · Examen de 10 preguntas y actividad", "MATERIAL DOCENTE"))
print(f"Documentos de la lección {NUM} generados.")
