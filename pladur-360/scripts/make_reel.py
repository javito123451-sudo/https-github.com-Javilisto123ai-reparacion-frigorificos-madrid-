#!/usr/bin/env python3
"""Monta el reel vertical (1080x1920) a partir de clips reales grabados con scripts/record_reel.js.
Uso: python3 scripts/make_reel.py <carpeta_clips> <salida.mp4>"""
import os, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFont
CL, OUT = sys.argv[1], sys.argv[2]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
G, O, W_ = (24, 43, 58), (242, 155, 56), (255, 255, 255)
FB, FR = "/usr/share/fonts/opentype/inter/Inter-Bold.otf", "/usr/share/fonts/opentype/inter/Inter-Regular.otf"
f = lambda p, s: ImageFont.truetype(p, s)
tmp = tempfile.mkdtemp(prefix="reel_")
logo = Image.open(os.path.join(ROOT, "brand/logo-inverso.png")).convert("RGBA")
DISC = "Contenido pendiente de revisión técnica profesional · Certificado privado, no es un título oficial"

def wrap(d, text, font, maxw):
    lines, cur = [], ""
    for w in text.split():
        t = (cur + " " + w).strip()
        if d.textlength(t, font=font) <= maxw: cur = t
        else: lines.append(cur); cur = w
    return lines + [cur]

def base(title, sub, kick):
    im = Image.new("RGB", (1080, 1920), G); d = ImageDraw.Draw(im)
    lg = logo.copy(); lg.thumbnail((520, 130)); im.paste(lg, (60, 70), lg)
    d.rectangle([60, 250, 180, 258], fill=O)
    d.text((60, 280), kick.upper(), font=f(FB, 34), fill=O)
    y = 335
    for l in wrap(d, title, f(FB, 70), 960): d.text((60, y), l, font=f(FB, 70), fill=W_); y += 84
    y = 1360
    for l in wrap(d, sub, f(FR, 44), 960): d.text((60, y), l, font=f(FR, 44), fill=(210, 220, 228)); y += 58
    d.text((60, 1830), DISC, font=f(FR, 22), fill=(150, 165, 176))
    return im

def card(name, title, sub, kick, big=False):
    im = base(title, sub, kick) if not big else None
    if big:
        im = Image.new("RGB", (1080, 1920), G); d = ImageDraw.Draw(im)
        lg = logo.copy(); lg.thumbnail((900, 240)); im.paste(lg, ((1080 - lg.width) // 2, 560), lg)
        y = 900
        for l in wrap(d, title, f(FB, 76), 900): d.text(((1080 - d.textlength(l, font=f(FB, 76))) // 2, y), l, font=f(FB, 76), fill=W_); y += 92
        y += 30
        for l in wrap(d, sub, f(FR, 44), 900): d.text(((1080 - d.textlength(l, font=f(FR, 44))) // 2, y), l, font=f(FR, 44), fill=O); y += 58
        d.text((60, 1830), DISC, font=f(FR, 22), fill=(150, 165, 176))
        if os.environ.get("REEL_URL"):
            u = os.environ["REEL_URL"]; d.text(((1080 - d.textlength(u, font=f(FB, 40))) // 2, y + 40), u, font=f(FB, 40), fill=W_)
    p = os.path.join(tmp, name + ".png"); im.save(p); return p

def run(*a): subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *a], check=True)

segs = []
def still(name, png, dur):
    o = os.path.join(tmp, name + ".mp4")
    run("-loop", "1", "-t", str(dur), "-i", png, "-vf", "fps=30,format=yuv420p", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", o); segs.append(o)

def clip(name, src, ss, dur, title, sub, kick, crop=True):
    bg = base(title, sub, kick); bgp = os.path.join(tmp, name + "_bg.png"); bg.save(bgp)
    o = os.path.join(tmp, name + ".mp4")
    run("-loop", "1", "-i", bgp, "-ss", str(ss), "-t", str(dur), "-i", os.path.join(CL, src + ".webm"),
        "-filter_complex", ("[1:v]crop=1024:720:256:0,scale=1080:759:flags=lanczos,setsar=1[v]" if crop else "[1:v]scale=1080:759:flags=lanczos,setsar=1[v]") + ";[0:v][v]overlay=0:560:shortest=1,fps=30,format=yuv420p",
        "-t", str(dur), "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", o); segs.append(o)

still("c0", card("c0", "Aprende a construir placa de yeso laminado", "Un campus online con teoría, 3D, simulador y exámenes", "", big=True), 4)
clip("s1", "a_landing", 0.5, 9, "Un campus completo para aprender PYL", "Programa de 8 módulos. Los módulos 1 a 4 ya están disponibles.", "El curso", crop=False)
clip("s2", "c_curso", 1, 7, "4 módulos, 28 lecciones", "Sistema PYL, herramientas, construcción de tabiques y trasdosados.", "Contenido")
clip("s3", "d_animacion", 1.5, 15, "Mira cómo se construye, paso a paso", "Animación 3D interactiva: 12 escenas con narración escrita y control de velocidad.", "Animación 3D")
clip("s4", "e_test", 1, 11, "Tests con corrección automática", "Cada lección termina con un test: ves el resultado y la explicación de cada respuesta.", "Evalúate")
clip("s5", "f_calculadora", 0.5, 10, "Calcula materiales con fórmulas a la vista", "La calculadora muestra hipótesis, desperdicio y limitaciones. Es una estimación educativa.", "Laboratorio")
clip("s6", "g_montaje", 2, 14, "Monta el tabique tú mismo", "El simulador te avisa si te saltas un paso y te explica por qué.", "Practica")
clip("s7", "h_modulo4", 0.5, 6, "Teoría clara y avisos de seguridad", "Cada lección incluye objetivos, glosario, actividad y consejos de seguridad.", "Lecciones")
clip("s8", "i_progreso", 0.5, 9, "Tu progreso, exámenes y certificado", "Aprueba el examen final de cada módulo y obtén tu certificado de finalización.", "Seguimiento")
still("c9", card("c9", "Entra al campus y empieza hoy", "Aprende a construir. Domina cada detalle.", "", big=True), 6)
lst = os.path.join(tmp, "list.txt"); open(lst, "w").write("".join(f"file '{s}'\n" for s in segs))
run("-f", "concat", "-safe", "0", "-i", lst, "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", "-shortest", "-c:v", "copy", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", OUT)
print("OK", OUT)
