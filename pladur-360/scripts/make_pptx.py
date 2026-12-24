#!/usr/bin/env python3
"""Presentación PowerPoint de la Lección 1 (identidad PLADUR 360). Las notas del orador contienen el guion del profesor."""
import json, os
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
G, O, C, WH = RGBColor(0x18,0x2B,0x3A), RGBColor(0xF2,0x9B,0x38), RGBColor(0xAA,0xB2,0xB8), RGBColor(255,255,255)
data = json.load(open(os.path.join(ROOT, "courses/m1l1.json"), encoding="utf-8")); L = data["lesson"]
guion = L["guion"].split("\n\n")
prs = Presentation(); prs.slide_width, prs.slide_height = Inches(13.333), Inches(7.5)
blank = prs.slide_layouts[6]
IMG = lambda *p: os.path.join(ROOT, *p)

def rect(s, x, y, w, h, color, shape=MSO_SHAPE.RECTANGLE):
    r = s.shapes.add_shape(shape, Inches(x), Inches(y), Inches(w), Inches(h)); r.fill.solid(); r.fill.fore_color.rgb = color; r.line.fill.background(); return r

def text(s, x, y, w, h, t, size=20, bold=False, color=G, align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP):
    tb = s.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h)); tf = tb.text_frame; tf.word_wrap = True; tf.vertical_anchor = anchor
    lines = t if isinstance(t, list) else [t]
    for i, l in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph(); p.alignment = align
        r = p.add_run(); r.text = l; r.font.size = Pt(size); r.font.bold = bold; r.font.color.rgb = color; r.font.name = "Calibri"
    return tb

def bullets(s, x, y, w, items, size=22, color=G, gap=0.62):
    for i, it in enumerate(items):
        rect(s, x, y + i*gap + 0.14, 0.14, 0.14, O)
        text(s, x + 0.3, y + i*gap - 0.02, w - 0.3, gap, it, size=size, color=color)

n = {"i": 0}
def slide(title, notes_idx=None, dark=False):
    s = prs.slides.add_slide(blank); n["i"] += 1
    rect(s, 0, 0, 13.333, 7.5, G if dark else WH)
    if not dark:
        rect(s, 0, 0, 13.333, 1.1, G); rect(s, 0, 0, 0.35, 1.1, O)
        text(s, 0.7, 0.18, 11.5, 0.8, title, size=32, bold=True, color=WH, anchor=MSO_ANCHOR.MIDDLE)
        text(s, 0.5, 7.05, 9, 0.3, "PLADUR 360 · Módulo 1 · Lección 1 — ¿Qué es el sistema PYL?", size=11, color=C)
        text(s, 11.8, 7.05, 1, 0.3, str(n["i"]), size=11, color=C, align=PP_ALIGN.RIGHT)
        s.shapes.add_picture(IMG("brand", "isotipo.png"), Inches(12.45), Inches(0.2), height=Inches(0.7))
    if notes_idx is not None: s.notes_slide.notes_text_frame.text = guion[notes_idx] if notes_idx < len(guion) else ""
    return s

def pic(s, key, x=None, y=1.35, h=5.4):
    from PIL import Image
    p = IMG("assets", "diagramas", key + ".png"); w0, h0 = Image.open(p).size; w = h * w0 / h0
    x = (13.333 - w) / 2 if x is None else x
    return s.shapes.add_picture(p, Inches(x), Inches(y), height=Inches(h))

# 1 Portada
s = slide("", 0, dark=True)
s.shapes.add_picture(IMG("brand", "logo-inverso.png"), Inches(0.8), Inches(0.7), width=Inches(5.6))
rect(s, 9.2, 0.8, 0.45, 5.9, WH); rect(s, 10.9, 0.8, 0.45, 5.9, WH); rect(s, 9.75, 1.0, 1.0, 0.25, O); rect(s, 9.75, 6.25, 1.0, 0.25, O); rect(s, 9.75, 1.0, 0.3, 5.5, O)
text(s, 0.8, 2.4, 8, 0.5, "MÓDULO 1 · LECCIÓN 1", size=20, bold=True, color=O)
text(s, 0.8, 3.0, 8.3, 2, ["¿Qué es el", "sistema PYL?"], size=54, bold=True, color=WH)
text(s, 0.8, 5.4, 8, 0.9, ["Curso «PLADUR desde cero» · Nivel: principiante absoluto", "Duración: 12-15 minutos"], size=18, color=C)
text(s, 0.8, 6.9, 12, 0.4, "Contenido didáctico pendiente de revisión técnica antes de su comercialización.", size=11, color=C)

# 2 Objetivos
s = slide("Objetivos de la lección", 1)
bullets(s, 0.9, 1.5, 11.6, L["objectives"], size=22, gap=0.74)

# 3 Qué es PYL
s = slide("Qué es el PYL", 2)
text(s, 0.9, 1.5, 7.2, 1.2, "PYL = Placa de Yeso Laminado", size=34, bold=True, color=O)
bullets(s, 0.9, 2.6, 7.2, ["Construcción en seco: estructura ligera + placas atornilladas.", "Sin ladrillo ni mortero: obras más limpias y rápidas.", "No es solo la placa: es un SISTEMA de componentes."], size=22, gap=1.05)
rect(s, 8.6, 1.6, 4.2, 4.8, RGBColor(0xE6,0xEC,0xF0)); text(s, 8.8, 1.8, 3.8, 4.4, ["Sistema =", "placa", "+ perfilería", "+ aislamiento", "+ fijaciones", "+ juntas"], size=26, bold=True, color=G, anchor=MSO_ANCHOR.MIDDLE)

# 4 Piezas
s = slide("Las piezas del sistema", 3); pic(s, "componentes", h=5.6)
# 5 Sección
s = slide("Sección de un tabique", 3); pic(s, "seccion-tabique", h=5.5)
# 6 Placa
s = slide("La placa de yeso laminado", 4)
bullets(s, 0.9, 1.6, 7.4, ["Núcleo de yeso con cartón en ambas caras.", "Cierra el sistema y forma la superficie vista.", "Recibe la pintura o el revestimiento.", "Hay tipos con prestaciones distintas (humedad, fuego, acústica)."], size=22, gap=1.0)
rect(s, 9.0, 1.7, 0.5, 4.2, RGBColor(0xE9,0xEB,0xE6)); rect(s, 9.5, 1.7, 2.4, 4.2, RGBColor(0xF3,0xD9,0x7A)); rect(s, 11.9, 1.7, 0.5, 4.2, RGBColor(0xE9,0xEB,0xE6))
text(s, 8.7, 6.05, 4.2, 0.5, "Placa · cámara · placa", size=14, color=G, align=PP_ALIGN.CENTER)
# 7 Perfilería
s = slide("La perfilería: canal y montante", 5); pic(s, "alzado-estructura", x=0.5, h=4.9, y=1.5)
text(s, 8.9, 1.7, 4, 4, ["Canal (U): se fija a suelo y techo.", "", "Montante (C): vertical, dentro del canal; recibe los tornillos.", "", "Acero galvanizado."], size=18)
# 8 Aislamiento y fijaciones
s = slide("Aislamiento y fijaciones", 6)
bullets(s, 0.9, 1.6, 11.6, ["Aislamiento (p. ej. lana mineral): reduce el paso del ruido o del calor. Solo cuando el sistema lo prevé.", "Tornillos autoperforantes: unen la placa al perfil. Su separación la fija el sistema.", "Anclajes: fijan los canales al soporte, adecuados al material.", "Cinta y pasta: tratamiento de juntas para una superficie continua."], size=22, gap=1.15)
# 9 Familias
s = slide("Tres familias de sistemas", 7); pic(s, "tres-familias", h=5.5)
# 10 Seguir el sistema
s = slide("Seguir el sistema técnico", 8)
rect(s, 0.9, 1.6, 11.5, 4.6, RGBColor(0xFF,0xF4,0xE0)); rect(s, 0.9, 1.6, 0.18, 4.6, O)
text(s, 1.4, 1.8, 10.8, 1, "Las prestaciones solo se garantizan si montas el sistema documentado.", size=28, bold=True)
bullets(s, 1.4, 3.1, 10.8, ["Cambiar el tipo de placa, la separación de montantes, la distancia entre tornillos o el aislamiento… ya no es el sistema ensayado.", "Los valores concretos salen de la ficha técnica del sistema, nunca de la costumbre."], size=22, gap=1.2)
# 11 Seguridad
s = slide("Seguridad desde el primer día", 8)
bullets(s, 0.9, 1.6, 11.6, ["Las placas son pesadas: transporte de canto, entre dos personas o con medios auxiliares.", "Corte y lijado generan polvo: ventilación y protección respiratoria.", "Trabajos en altura: plataformas o torres adecuadas, nunca sillas ni cajas.", "EPI según la evaluación de riesgos de la obra."], size=22, gap=1.1)
# 12 Resumen
s = slide("Resumen", 9)
bullets(s, 0.9, 1.6, 11.6, ["PYL = sistema constructivo en seco con placas de yeso laminado.", "Piezas: placa, perfilería (canal + montante), aislamiento, fijaciones, juntas.", "Familias: tabique, trasdosado y techo.", "Monta siempre el sistema documentado."], size=24, gap=1.05)
# 13 Siguiente
s = slide("Ahora, a practicar", 9, dark=True)
text(s, 0.9, 0.9, 11, 1, "Ahora, a practicar", size=44, bold=True, color=O)
bullets(s, 0.9, 2.3, 11.5, ["Mira la animación 3D del montaje de un tabique.", "Completa la actividad «Etiqueta el tabique».", "Entra en el laboratorio virtual y monta tu primer tabique.", "Haz el examen de diez preguntas (70 % para aprobar)."], size=26, color=WH, gap=1.0)
out = IMG("presentaciones", "M1L1_Presentacion_Que_es_el_sistema_PYL.pptx"); os.makedirs(os.path.dirname(out), exist_ok=True); prs.save(out); print(out)
