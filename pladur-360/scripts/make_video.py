#!/usr/bin/env python3
"""Monta el vídeo de la lección 1 a partir de fotogramas capturados de la animación 3D y de los audios de narración.
Uso: make_video.py <dir_frames> <dir_audio> <salida.mp4>
 - frames: fNNNNN.png a 12 fps (índice = segundos*12), capturados con la animación del campus.
 - audio:  sNN.mp3 por escena (opcional: sin audio, la escena queda con subtítulos y sin voz).
Si la narración de una escena dura más que la escena, se congela el último fotograma hasta que termina.
"""
import os, subprocess, sys, shutil, tempfile
from PIL import Image, ImageDraw, ImageFont
FR, AU, OUT = sys.argv[1:4]
FPS = 12
DURS = [11, 11, 12, 13, 10, 11, 13, 12, 13, 12, 14, 11]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 1280, 720
INK, ORANGE = (24, 43, 58), (242, 155, 56)
F = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"
def font(sz): return ImageFont.truetype(F, sz)
def card(path, lines, sub):
    im = Image.new("RGB", (W, H), INK); d = ImageDraw.Draw(im)
    logo = Image.open(os.path.join(ROOT, "brand/logo-inverso.png")).convert("RGBA")
    logo.thumbnail((560, 120)); im.paste(logo, ((W - logo.width) // 2, 130), logo)
    y = 300
    for l in lines:
        w = d.textlength(l, font=font(54)); d.text(((W - w) / 2, y), l, font=font(54), fill="white"); y += 74
    w = d.textlength(sub, font=font(26)); d.text(((W - w) / 2, y + 30), sub, font=font(26), fill=ORANGE)
    d.rectangle([0, H - 12, W, H], fill=ORANGE); im.save(path)
tmp = tempfile.mkdtemp()
card(f"{tmp}/title.png", ["Módulo 1 · Lección 1", "¿Qué es el sistema PYL?"], "Animación: construcción de un tabique de placa de yeso laminado")
card(f"{tmp}/end.png", ["Ahora, practícalo en el", "laboratorio virtual"], "Los valores concretos dependen del sistema técnico elegido · Contenido pendiente de revisión técnica")

def run(*a): subprocess.run(a, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
def dur(f): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).decode())
vf = f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},format=yuv420p"
segs = []
def still(png, secs, name, audio=None):
    out = f"{tmp}/{name}.mp4"
    args = ["ffmpeg", "-y", "-loop", "1", "-framerate", str(FPS), "-t", f"{secs:.3f}", "-i", png]
    args += (["-i", audio] if audio else ["-f", "lavfi", "-t", f"{secs:.3f}", "-i", "anullsrc=r=44100:cl=mono"])
    run(*args, "-vf", vf, "-r", str(FPS), "-c:v", "libx264", "-crf", "20", "-c:a", "aac", "-ar", "44100", "-ac", "1", "-shortest", out)
    return out
segs.append(still(f"{tmp}/title.png", 3.5, "title"))
t0 = 0
for i, d in enumerate(DURS, 1):
    a = f"{AU}/s{i:02d}.mp3"; has = os.path.exists(a)
    total = max(d, dur(a) + 0.7) if has else d
    first = round(t0 * FPS); n = d * FPS
    lst = f"{tmp}/l{i}.txt"
    with open(lst, "w") as fh:
        for k in range(n):
            fh.write(f"file '{FR}/f{first + k:05d}.png'\nduration {1 / FPS}\n")
        last = f"{FR}/f{first + n - 1:05d}.png"
        pad = total - d
        fh.write(f"file '{last}'\nduration {pad + 1 / FPS:.3f}\n")
        fh.write(f"file '{last}'\n")
    out = f"{tmp}/sc{i}.mp4"
    cmd = ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", lst]
    cmd += (["-i", a, "-af", "adelay=300|300,apad"] if has else ["-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono"])
    run(*cmd, "-vf", vf, "-r", str(FPS), "-t", f"{total:.3f}", "-c:v", "libx264", "-crf", "20", "-c:a", "aac", "-ar", "44100", "-ac", "1", out)
    segs.append(out); t0 += d
    print(f"escena {i}: {total:.1f}s {'con voz' if has else 'SIN voz'}")
segs.append(still(f"{tmp}/end.png", 4.5, "end"))
with open(f"{tmp}/all.txt", "w") as fh:
    for s in segs: fh.write(f"file '{s}'\n")
run("ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", f"{tmp}/all.txt", "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", OUT)
print("OK", OUT, f"{dur(OUT):.1f}s")
shutil.rmtree(tmp)
