"""Ilustraciones SVG de las lecciones 1.2–1.4 (mismo estilo que assets/build-illustrations.mjs)."""
import pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
NAVY, GOLD, GRAY, LIGHT, BLUE, RED = "#102B4E", "#D8B66A", "#65758B", "#F4F6FA", "#2F7BE0", "#D9484E"
F = "font-family=\"Inter, 'Segoe UI', Helvetica, Arial, sans-serif\""
def svg(w, h, body): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" {F}><rect width="{w}" height="{h}" rx="16" fill="{LIGHT}"/>{body}</svg>'
def t(x, y, s, size=22, fill=NAVY, w=400, a="start"): return f'<text x="{x}" y="{y}" font-size="{size}" fill="{fill}" font-weight="{w}" text-anchor="{a}">{s}</text>'

# 09 · analogía del agua (con tres columnas explicativas)
a = t(450, 44, "Analogía hidráulica", 28, NAVY, 700, "middle")
a += f'<rect x="60" y="80" width="150" height="110" rx="10" fill="#CFE3FA" stroke="{NAVY}" stroke-width="4"/><rect x="60" y="120" width="150" height="70" rx="6" fill="{BLUE}" opacity=".55"/>'
a += f'<path d="M210 175 H420 M420 175 V230 H700 M210 195 H420" fill="none" stroke="{NAVY}" stroke-width="0"/>'
a += f'<rect x="210" y="165" width="260" height="30" fill="#CFE3FA" stroke="{NAVY}" stroke-width="4"/><rect x="470" y="175" width="110" height="10" fill="#CFE3FA" stroke="{NAVY}" stroke-width="4"/><rect x="580" y="165" width="200" height="30" fill="#CFE3FA" stroke="{NAVY}" stroke-width="4"/>'
a += f'<path d="M110 210 V260" stroke="{GOLD}" stroke-width="4"/><path d="M96 218 L110 204 L124 218" fill="none" stroke="{GOLD}" stroke-width="4"/>'
a += ''.join(f'<circle r="6" cy="180" fill="{BLUE}"><animate attributeName="cx" from="230" to="770" dur="4s" begin="-{i*0.5}s" repeatCount="indefinite"/></circle>' for i in range(8))
a += t(135, 290, "TENSIÓN", 20, NAVY, 700, "middle") + t(135, 314, "≈ desnivel (V)", 17, GRAY, 400, "middle")
a += t(340, 235, "INTENSIDAD", 20, NAVY, 700, "middle") + t(340, 259, "≈ caudal (A)", 17, GRAY, 400, "middle")
a += t(525, 235, "RESISTENCIA", 20, NAVY, 700, "middle") + t(525, 259, "≈ estrechamiento (Ω)", 17, GRAY, 400, "middle")
a += t(450, 350, "Más desnivel → más caudal · Más estrechamiento → menos caudal", 19, NAVY, 600, "middle")
# 10 · componentes del circuito
def box(x, label, sub): return f'<rect x="{x}" y="70" width="150" height="190" rx="12" fill="#fff" stroke="{NAVY}" stroke-opacity=".15" stroke-width="2"/>' + t(x + 75, 285, label, 20, NAVY, 700, "middle") + t(x + 75, 308, sub, 15, GRAY, 400, "middle")
c = t(450, 44, "Partes de un circuito", 28, NAVY, 700, "middle")
c += box(40, "Fuente", "da la tensión") + f'<g stroke="{NAVY}" stroke-width="5"><line x1="115" y1="110" x2="115" y2="130"/><line x1="90" y1="130" x2="140" y2="130" stroke-width="7"/><line x1="102" y1="148" x2="128" y2="148"/><line x1="90" y1="166" x2="140" y2="166" stroke-width="7"/><line x1="115" y1="166" x2="115" y2="190"/></g>' + t(150, 125, "+", 22, RED, 700)
c += box(200, "Conductores", "unen los elementos") + f'<path d="M225 190 H260 V120 H325 V190 H345" fill="none" stroke="{NAVY}" stroke-width="5" stroke-linejoin="round"/>'
c += box(360, "Receptor", "transforma energía") + f'<circle cx="435" cy="165" r="34" fill="#FFF6D9" stroke="{NAVY}" stroke-width="5"/><path d="M413 143 L457 187 M457 143 L413 187" stroke="{NAVY}" stroke-width="4"/>'
c += box(520, "Maniobra", "interruptor") + f'<g stroke="{NAVY}" stroke-width="5" fill="none"><line x1="540" y1="180" x2="575" y2="180"/><line x1="575" y1="180" x2="610" y2="140"/><line x1="625" y1="180" x2="660" y2="180"/></g><circle cx="575" cy="180" r="5" fill="{NAVY}"/><circle cx="625" cy="180" r="5" fill="{NAVY}"/>'
c += box(680, "Protección", "fusible") + f'<g stroke="{NAVY}" stroke-width="5" fill="none"><line x1="695" y1="170" x2="710" y2="170"/><rect x="710" y="152" width="90" height="36" rx="4" fill="#fff"/><line x1="710" y1="170" x2="800" y2="170" stroke-width="3"/><line x1="800" y1="170" x2="815" y2="170"/></g>'
c = c.replace('x="680"', 'x="680"')
# 11 · escalera de prefijos
steps = [("G", "10⁹", "mil millones"), ("M", "10⁶", "un millón"), ("k", "10³", "mil"), ("unidad", "10⁰", "uno"), ("m", "10⁻³", "milésima"), ("µ", "10⁻⁶", "millonésima"), ("n", "10⁻⁹", "milmillonésima")]
p = t(450, 44, "Escalera de prefijos: cada escalón es × o ÷ 1 000", 26, NAVY, 700, "middle")
for i, (s, e, d) in enumerate(steps):
    x = 30 + i * 125; hl = s == "unidad"
    p += f'<rect x="{x}" y="90" width="110" height="130" rx="12" fill="{NAVY if hl else "#fff"}" stroke="{GOLD if hl else NAVY}" stroke-opacity="{1 if hl else .2}" stroke-width="3"/>'
    p += t(x + 55, 145, s, 34 if s != "unidad" else 24, GOLD if hl else NAVY, 800, "middle") + t(x + 55, 178, e, 22, "#fff" if hl else GRAY, 600, "middle") + t(x + 55, 204, d, 13, "#fff" if hl else GRAY, 400, "middle")
    if i < len(steps) - 1: p += t(x + 117, 262, "×1000", 12, GRAY, 400, "middle")
p += f'<path d="M85 245 H845" stroke="{GOLD}" stroke-width="3" stroke-dasharray="6 6" fill="none"/><path d="M845 245 l-10 -7 v14 z" fill="{GOLD}"/>'
p += t(450, 300, "Ej.: 1 A = 1 000 mA. Hacia la derecha (unidad menor) el número se multiplica por 1 000.", 18, NAVY, 600, "middle")
p += t(450, 332, "Ojo: m (mili) ≠ M (mega). Kilo se escribe con k minúscula.", 18, RED, 700, "middle")
for name, w, h, body in (("09-analogia-agua", 900, 380, a), ("10-componentes-circuito", 900, 330, c), ("11-prefijos", 900, 360, p)):
    for d in ("assets/illustrations", "public/illustrations"):
        (ROOT / d).mkdir(parents=True, exist_ok=True); (ROOT / d / f"{name}.svg").write_text(svg(w, h, body))
print("ilustraciones 09, 10, 11 generadas")
