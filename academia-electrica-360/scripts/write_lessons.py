"""Escribe los archivos de contenido de las lecciones 1.2–1.4 a partir de scripts/lessons/l0X.py.
   python3 scripts/write_lessons.py
Cada módulo define LESSON = {slug, dir, num, title, duration_min, objectives, slides, notes, glossary, activity, exam, files}."""
import json, importlib, random, pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(pathlib.Path(__file__).parent))
WPM = 140

def mk_order(items_in_correct_order, seed):
    idx = list(range(len(items_in_correct_order))); random.Random(seed).shuffle(idx)
    if idx == sorted(idx): idx = idx[1:] + idx[:1]
    shown = [items_in_correct_order[i] for i in idx]
    order = [shown.index(x) for x in items_in_correct_order]   # posiciones, en orden correcto
    return shown, order

def write(L):
    d = ROOT / L["dir"]; d.mkdir(parents=True, exist_ok=True)
    slides = []
    for s in L["slides"]:
        w = len(s["narration"].split())
        slides.append({"id": s["id"], "title": s["title"], "bullets": s["bullets"], "visual": s.get("visual"), "narration": s["narration"], "words": w, "seconds": round(w * 60 / WPM)})
    total_w = sum(s["words"] for s in slides); total_s = sum(s["seconds"] for s in slides)
    (d / "slides.json").write_text(json.dumps(slides, ensure_ascii=False, indent=1))
    (d / "apuntes.md").write_text(L["notes"])
    (d / "glosario.json").write_text("[\n" + ",\n".join(" " + json.dumps(g, ensure_ascii=False) for g in L["glossary"]) + "\n]\n")
    for name, key in (("actividad", "activity"), ("examen", "exam")):
        q = L[key]; (d / f"{name}.json").write_text(json.dumps(q, ensure_ascii=False))
    meta = {"slug": L["slug"], "title": L["title"], "duration_min": round(total_s / 60), "objectives": L["objectives"], "resources": L["resources"]}
    (d / "leccion.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2))
    mm = lambda s: f"{s // 60:02d}:{s % 60:02d}"
    g = f"# Guion del profesor — Lección {L['num']}: {L['title']}\n\n**Curso:** Electricidad desde cero · **Módulo 1:** Introducción a los fundamentos de electricidad\n**Duración estimada del vídeo:** {mm(total_s)} (a ≈{WPM} palabras/minuto) · **Palabras:** {total_w}\n\nIdioma: español neutro. Tono: cercano, claro y riguroso.\n\n"
    t = 0
    for i, s in enumerate(slides, 1):
        g += f"## Diapositiva {i} — {s['title']}  `[{mm(t)}]`\n\n**Visual:** {s['visual'] or 'solo texto'}\n\n**Puntos en pantalla:**\n" + "".join(f"- {b}\n" for b in s["bullets"]) + f"\n**Narración:**\n\n{s['narration']}\n\n"; t += s["seconds"]
    (d / "guion.md").write_text(g)
    (d / "narracion.txt").write_text("\n\n".join(s["narration"] for s in slides) + "\n")
    print(f"Lección {L['num']}: {len(slides)} diapositivas, {total_w} palabras, {mm(total_s)}; actividad {len(L['activity']['questions'])} ítems; examen {len(L['exam']['questions'])} preguntas")

if __name__ == "__main__":
    for m in ("l02", "l03", "l04"):
        try: mod = importlib.import_module("lessons." + m)
        except ModuleNotFoundError as e:
            if m in str(e): continue
            raise
        write(mod.LESSON)
