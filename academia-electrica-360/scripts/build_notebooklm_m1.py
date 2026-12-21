"""Reconstruye notebooklm/01_Fundamentos a partir del contenido de las lecciones publicadas del módulo 1."""
import json, shutil, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
D = R / "notebooklm/01_Fundamentos"; D.mkdir(parents=True, exist_ok=True)
course = json.loads((R / "courses/electricidad-desde-cero/course.json").read_text())
lessons = [(i + 1, l) for i, l in enumerate(course["modules"][0]["lessons"]) if l["status"] == "published"]
gloss = "# Glosario · Fundamentos de electricidad (Módulo 1)\n\nFuente: material propio de la academia (F-07). Nivel divulgativo.\n"
repaso = "# Repaso · Módulo 1\n\nPreguntas de autoevaluación con su explicación (de los `examen.json`, F-07).\n"
prog = ["# Programa · Fundamentos de electricidad", "", "Estado de producción:", ""]
faq = "# Preguntas frecuentes · Módulo 1\n\nBasadas únicamente en el contenido de las lecciones (F-07).\n"
for n, l in lessons:
    src = R / f"courses/electricidad-desde-cero/modulo-01/leccion-{n:02d}"
    for a, b in (("apuntes.md", f"apuntes_leccion_{n:02d}.md"), ("guion.md", f"guion_leccion_{n:02d}.md"), ("narracion.txt", f"narracion_leccion_{n:02d}.txt")): shutil.copy(src / a, D / b)
    gloss += f"\n## Lección {n}: {l['title']}\n\n" + "".join(f"- **{g['term']}**: {g['definition']}\n" for g in json.loads((src / "glosario.json").read_text()))
    repaso += f"\n## Lección {n}: {l['title']}\n\n"
    for i, q in enumerate(json.loads((src / "examen.json").read_text())["questions"], 1): repaso += f"**{i}. {q['prompt']}**\n\n_Tema de repaso:_ {q['review_topic']}\n\n_Explicación:_ {q['explanation']}\n\n"
    prog.append(f"- **Lección 1.{n} «{l['title']}»**: PRODUCIDA (clase, apuntes, glosario, actividad, examen).")
pend = [l["title"] for l in course["modules"][0]["lessons"] if l["status"] != "published"]
total = sum(len(m["lessons"]) for m in course["modules"]); done = len(lessons)
prog += [f"- Resto de lecciones del curso ({total - done}): **pendientes de producción**. No existe contenido todavía; no se inventa.", "", "Temas previstos del departamento: " + ", ".join(json.loads((R / "courses/departamentos.json").read_text())[0]["topics"]) + "."]
faq += """
**¿Se mueven los electrones a la velocidad de la luz?** No. El movimiento neto de los electrones en un cable es muy lento; lo que se propaga rápido es el efecto eléctrico (Lección 1).

**¿Hay corriente en un circuito abierto aunque la fuente tenga tensión?** No. Sin camino cerrado no circula corriente; la tensión de la fuente sigue existiendo (Lección 3).

**¿Es lo mismo 5 mA que 5 MA?** No: m es mili (10⁻³) y M es mega (10⁶); difieren en mil millones de veces (Lección 4).

**¿Puedo practicar lo que veo en una instalación real?** No. Los simuladores son solo educativos; la manipulación de instalaciones reales corresponde a profesionales cualificados.
"""
(D / "glosario.md").write_text(gloss); (D / "repaso.md").write_text(repaso); (D / "programa.md").write_text("\n".join(prog) + "\n"); (D / "preguntas_frecuentes.md").write_text(faq)
for old in ("apuntes_leccion_01_que_es_la_electricidad.md", "guion_leccion_01.md", "narracion_leccion_01.txt"):
    if (D / old).exists() and not old.startswith(("guion_leccion_01.md", "narracion_leccion_01.txt")): (D / old).unlink()
(D / "explicaciones.md").write_text("# Explicaciones · Fundamentos\n\nLas explicaciones del módulo 1 están en los archivos `apuntes_leccion_0X.md`. El resto del departamento, pendiente de producción.\n")
print("NotebookLM 01_Fundamentos:", len(list(D.iterdir())), "archivos")
