#!/usr/bin/env python3
"""Genera el manual PDF de la Lección 1 y el solucionario (docente) a partir de courses/m1l1.json y las preguntas del código."""
import json, os, re, subprocess, sys
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_LEFT
from reportlab.platypus import BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Image, PageBreak, Table, TableStyle, KeepTogether, ListFlowable, ListItem

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
G, O, C = colors.HexColor("#182B3A"), colors.HexColor("#F29B38"), colors.HexColor("#AAB2B8")
data = json.load(open(os.path.join(ROOT, "courses/m1l1.json"), encoding="utf-8"))
L = data["lesson"]
W, H = A4

def S(name, **kw):
    base = dict(fontName="Helvetica", fontSize=10.5, leading=15, textColor=G, alignment=TA_LEFT)
    base.update(kw); return ParagraphStyle(name, **base)
st = {
  "p": S("p", spaceAfter=6), "h1": S("h1", fontName="Helvetica-Bold", fontSize=20, leading=24, spaceBefore=14, spaceAfter=8),
  "h2": S("h2", fontName="Helvetica-Bold", fontSize=14, leading=18, spaceBefore=12, spaceAfter=4, textColor=G),
  "cap": S("cap", fontSize=8.5, leading=11, textColor=colors.HexColor("#51606c"), alignment=1, spaceAfter=10),
  "warn": S("warn", fontName="Helvetica-Bold", backColor=colors.HexColor("#fff4e0"), borderColor=O, borderWidth=1, borderPadding=7, spaceBefore=8, spaceAfter=10),
  "verify": S("verify", fontSize=9, backColor=colors.HexColor("#eef1f3"), borderColor=C, borderWidth=0.5, borderPadding=6, spaceBefore=8, spaceAfter=10, textColor=colors.HexColor("#34495a")),
  "li": S("li", leading=14),
}
def esc(t): return t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")

def decorate(title):
    def f(c, doc):
        c.saveState()
        c.setFillColor(G); c.rect(0, H - 12*mm, W, 12*mm, stroke=0, fill=1)
        c.setFillColor(O); c.rect(0, H - 12*mm, 22*mm, 12*mm, stroke=0, fill=1)
        c.setFillColor(colors.white); c.setFont("Helvetica-Bold", 9); c.drawString(26*mm, H - 7.8*mm, "PLADUR 360  |  " + title)
        c.setFillColor(colors.HexColor("#51606c")); c.setFont("Helvetica", 8)
        c.drawString(20*mm, 10*mm, "Contenido didáctico. No sustituye la documentación técnica del fabricante ni la normativa aplicable.")
        c.drawRightString(W - 20*mm, 10*mm, "Página %d" % doc.page)
        c.restoreState()
    return f

def cover(c, doc):
    c.saveState()
    c.setFillColor(G); c.rect(0, 0, W, H, stroke=0, fill=1)
    c.setStrokeColor(colors.HexColor("#2a4155")); c.setLineWidth(0.5)
    for i in range(0, 220, 10): c.line(i*mm, 0, i*mm, H)
    for i in range(0, 300, 10): c.line(0, i*mm, W, i*mm)
    c.setFillColor(colors.white); c.rect(W - 55*mm, 40*mm, 10*mm, H - 80*mm, stroke=0, fill=1); c.rect(W - 30*mm, 40*mm, 10*mm, H - 80*mm, stroke=0, fill=1)
    c.setFillColor(O); p = c.beginPath(); x0 = W - 49*mm
    p.moveTo(x0, H - 48*mm); p.lineTo(x0 + 16*mm, H - 48*mm); p.lineTo(x0 + 16*mm, H - 52*mm); p.lineTo(x0 + 5*mm, H - 52*mm); p.lineTo(x0 + 5*mm, 52*mm); p.lineTo(x0 + 16*mm, 52*mm); p.lineTo(x0 + 16*mm, 48*mm); p.lineTo(x0, 48*mm); p.close(); c.drawPath(p, stroke=0, fill=1)
    c.drawImage(os.path.join(ROOT, "brand/logo-inverso.png"), 20*mm, H - 40*mm, width=95*mm, height=95*mm*100/560, preserveAspectRatio=True, mask="auto")
    c.setFillColor(O); c.setFont("Helvetica-Bold", 12); c.drawString(20*mm, H - 90*mm, "MÓDULO 1 · LECCIÓN 1  ·  MANUAL DEL ALUMNO")
    c.setFillColor(colors.white); c.setFont("Helvetica-Bold", 34)
    c.drawString(20*mm, H - 110*mm, "¿Qué es el"); c.drawString(20*mm, H - 124*mm, "sistema PYL?")
    c.setFont("Helvetica", 13); c.setFillColor(C)
    c.drawString(20*mm, H - 142*mm, "Curso «PLADUR desde cero» · Nivel: principiante absoluto")
    c.drawString(20*mm, H - 150*mm, "Duración de la lección: 12-15 minutos")
    c.setFont("Helvetica", 9); c.drawString(20*mm, 22*mm, "Contenido didáctico pendiente de revisión técnica por un profesional antes de su comercialización.")
    c.restoreState()

def doc_for(path, title):
    d = BaseDocTemplate(path, pagesize=A4, leftMargin=20*mm, rightMargin=20*mm, topMargin=22*mm, bottomMargin=18*mm, title=title, author="PLADUR 360")
    fr = Frame(d.leftMargin, d.bottomMargin, d.width, d.height, id="n")
    d.addPageTemplates([PageTemplate(id="cover", frames=[Frame(0, 0, W, H, id="c")], onPage=cover), PageTemplate(id="body", frames=[fr], onPage=decorate(title))])
    return d

def diagram_img(key, width):
    p = os.path.join(ROOT, "assets/diagramas", key + ".png")
    from PIL import Image as PI
    w, h = PI.open(p).size
    return Image(p, width=width, height=width * h / w)

def body_flow():
    from reportlab.platypus import NextPageTemplate
    f = [NextPageTemplate("body"), PageBreak()]
    f.append(Paragraph("Contenido", st["h1"]))
    toc = [b["text"] for b in L["content"] if b["t"] == "h"] + ["Glosario", "Actividad práctica", "Preguntas de repaso"]
    f.append(ListFlowable([ListItem(Paragraph(esc(t), st["li"])) for t in toc], bulletType="bullet", leftIndent=14))
    f.append(Paragraph("Objetivos de la lección", st["h1"]))
    f.append(ListFlowable([ListItem(Paragraph(esc(o), st["li"])) for o in L["objectives"]], bulletType="bullet", leftIndent=14))
    f.append(PageBreak())
    for b in L["content"]:
        t = b["t"]
        if t == "h": f.append(Paragraph(esc(b["text"]), st["h2"]))
        elif t == "p": f.append(Paragraph(esc(b["text"]), st["p"]))
        elif t == "ul": f.append(ListFlowable([ListItem(Paragraph(esc(i), st["li"]), leftIndent=12) for i in b["items"]], bulletType="bullet", leftIndent=14, spaceAfter=6))
        elif t == "warn": f.append(Paragraph("ATENCIÓN. " + esc(b["text"]), st["warn"]))
        elif t == "verify": f.append(Paragraph(esc(b["text"]), st["verify"]))
        elif t == "note": f.append(Paragraph(esc(b["text"]), st["p"]))
        elif t == "diagram":
            f.append(KeepTogether([diagram_img(b["key"], 165*mm), Paragraph(esc(b["caption"]), st["cap"])]))
    f.append(PageBreak()); f.append(Paragraph("Glosario", st["h1"]))
    rows = [[Paragraph("<b>%s</b>" % esc(g["term"]), st["li"]), Paragraph(esc(g["def"]), st["li"])] for g in L["glossary"]]
    t = Table(rows, colWidths=[48*mm, 122*mm]); t.setStyle(TableStyle([("VALIGN", (0,0), (-1,-1), "TOP"), ("LINEBELOW", (0,0), (-1,-1), 0.4, C), ("BOTTOMPADDING", (0,0), (-1,-1), 5), ("TOPPADDING", (0,0), (-1,-1), 5)]))
    f.append(t)
    f.append(Paragraph("Actividad práctica", st["h1"]))
    f.append(Paragraph("En el campus encontrarás la actividad interactiva «Etiqueta el tabique». Antes, intenta nombrar sin mirar los cinco componentes de la sección:", st["p"]))
    f.append(diagram_img("seccion-tabique", 150*mm))
    f.append(Paragraph("Preguntas de repaso", st["h1"]))
    for i, q in enumerate(["¿Qué significa PYL y por qué decimos que es un «sistema»?", "¿Qué función cumple la placa? ¿Y el montante?", "¿Qué diferencia hay entre un canal y un montante?", "¿Cuándo lleva aislamiento un tabique?", "Explica en una frase la diferencia entre tabique, trasdosado y techo.", "¿Por qué no se deben cambiar los componentes o las separaciones de un sistema por criterio propio?"], 1):
        f.append(Paragraph("%d. %s" % (i, esc(q)), st["p"]))
    f.append(Paragraph("Cuando termines, completa en el campus la animación 3D, la actividad y el examen de diez preguntas.", st["verify"]))
    return f

def build_manual():
    out = os.path.join(ROOT, "manuales/M1L1_Manual_Que_es_el_sistema_PYL.pdf")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    d = doc_for(out, "M1 · L1 ¿Qué es el sistema PYL?")
    d.build([Spacer(1, 1)] + body_flow())
    return out

def build_solucionario():
    # Preguntas del examen: se exportan desde TypeScript a JSON temporal
    qjson = os.path.join(ROOT, "evaluaciones/M1L1_examen.json")
    qs = json.load(open(qjson, encoding="utf-8"))
    out = os.path.join(ROOT, "evaluaciones/M1L1_Solucionario_DOCENTE.pdf")
    d = doc_for(out, "M1 · L1 Examen y solucionario (docente)")
    from reportlab.platypus import NextPageTemplate
    f = [Spacer(1, 1), NextPageTemplate("body"), PageBreak(), Paragraph("Examen de la lección 1 y solucionario", st["h1"]),
         Paragraph("Documento para el profesorado. Mínimo para aprobar: 70 %. La corrección en el campus es automática y se realiza en el servidor.", st["verify"])]
    for i, q in enumerate(qs, 1):
        f.append(Paragraph("%d. [%s] %s" % (i, q["type"], esc(q["prompt"])), S("q", fontName="Helvetica-Bold", spaceBefore=8, spaceAfter=3)))
        p = q["payload"]; a = q["answer"]
        if q["type"] in ("single", "tf", "identify", "case"):
            for o in p["options"]: f.append(Paragraph(("<b>✓ </b>" if False else "") + ("[CORRECTA] " if o["id"] == a["id"] else "") + esc(o["text"]), S("o", leftIndent=12, textColor=colors.HexColor("#0a7a3d") if o["id"] == a["id"] else G)))
        elif q["type"] == "match":
            for l in p["left"]:
                r = next(x for x in p["right"] if x["id"] == a["pairs"][l["id"]]); f.append(Paragraph(esc(l["text"]) + "  →  <b>" + esc(r["text"]) + "</b>", S("m", leftIndent=12)))
        elif q["type"] == "order":
            for n, id_ in enumerate(a["order"], 1): f.append(Paragraph("%d. %s" % (n, esc(next(x for x in p["items"] if x["id"] == id_)["text"])), S("m", leftIndent=12)))
        elif q["type"] == "numeric":
            f.append(Paragraph("Respuesta: <b>%s %s</b> (tolerancia ±%s)" % (a["value"], p.get("unit", ""), a.get("tolerance", 0)), S("m", leftIndent=12)))
        f.append(Paragraph("<i>Explicación:</i> " + esc(q["explanation"]), S("e", leftIndent=12, fontSize=9.5, textColor=colors.HexColor("#34495a"))))
    d.build(f)
    return out

if __name__ == "__main__":
    print(build_manual())
    if os.path.exists(os.path.join(ROOT, "evaluaciones/M1L1_examen.json")): print(build_solucionario())
