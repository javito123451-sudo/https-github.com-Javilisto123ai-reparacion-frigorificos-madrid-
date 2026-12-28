#!/usr/bin/env python3
"""Sustituye el audio del reel por la narración: una locución por escena, alineada con el inicio de cada escena.
Uso: mix_reel_audio.py <reel_sin_voz.mp4> <dir_voz(c0,s1..s8,c9.mp3)> <salida.mp4>"""
import subprocess, sys, os
VID, VOZ, OUT = sys.argv[1:4]
# inicio de cada escena en segundos (portada 4 s, luego 9/7/15/11/10/14/6/9 y cierre 6 s)
STARTS = [("c0", 0.3), ("s1", 4.4), ("s2", 13.4), ("s3", 20.4), ("s4", 35.4), ("s5", 46.4), ("s6", 56.4), ("s7", 70.4), ("s8", 76.4), ("c9", 85.2)]
ins, flt, lab = [], [], []
for i, (n, t) in enumerate(STARTS):
    ins += ["-i", os.path.join(VOZ, n + ".mp3")]
    flt.append(f"[{i + 1}:a]adelay={int(t * 1000)}|{int(t * 1000)},volume=1.0[a{i}]"); lab.append(f"[a{i}]")
fc = ";".join(flt) + ";" + "".join(lab) + f"amix=inputs={len(STARTS)}:normalize=0:duration=longest,apad[m]"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", VID, *ins, "-filter_complex", fc, "-map", "0:v", "-map", "[m]", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", OUT], check=True)
print("OK", OUT)
