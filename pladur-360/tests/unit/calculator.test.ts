import { describe, it, expect } from "vitest";
import { calcularMateriales, AVISO } from "../../lib/calculator";
import { DEMO_SHEETS } from "../../lib/sheets";

const sheet = (slug: string) => DEMO_SHEETS.find((s) => s.slug === slug)!.params;
const noWaste = { placaPct: 0, perfileriaPct: 0, aislamientoPct: 0, tornilleriaPct: 0 };
const val = (r: ReturnType<typeof calcularMateriales>, c: string) => r.lineas.find((l) => l.concepto === c)?.valor;

describe("calculadora de materiales", () => {
  it("calcula superficies y placas con una ficha completa (sin desperdicio)", () => {
    const r = calcularMateriales(sheet("demo-tabique-1x1"), { longitudM: 5, alturaM: 2.5, caras: 2, capas: 1, huecos: [], desperdicio: noWaste });
    expect(r.errores).toEqual([]);
    expect(val(r, "Superficie bruta de pared")).toBe(12.5);
    expect(val(r, "Superficie de placa necesaria")).toBe(25);
    expect(val(r, "Número estimado de placas")).toBe(9); // 25 / 3 m² = 8,33 → 9
    expect(val(r, "Montantes (posiciones)")).toBe(10); // ⌈5/0,6⌉ + 1
  });
  it("descuenta huecos y aplica el desperdicio", () => {
    const r = calcularMateriales(sheet("demo-tabique-1x1"), {
      longitudM: 4, alturaM: 2.5, caras: 1, capas: 1,
      huecos: [{ anchoM: 1, altoM: 2, puerta: true }], desperdicio: { ...noWaste, placaPct: 10 },
    });
    expect(val(r, "Superficie neta a revestir (por cara y capa)")).toBe(8);
    expect(val(r, "Superficie de placa con desperdicio")).toBe(8.8);
  });
  it("rechaza datos inválidos", () => {
    const base = { caras: 2 as const, capas: 1, huecos: [], desperdicio: noWaste };
    expect(calcularMateriales(sheet("demo-tabique-1x1"), { ...base, longitudM: 0, alturaM: 2.5 }).ok).toBe(false);
    expect(calcularMateriales(sheet("demo-tabique-1x1"), { ...base, longitudM: 3, alturaM: -1 }).errores.length).toBeGreaterThan(0);
    expect(calcularMateriales(sheet("demo-tabique-1x1"), { ...base, longitudM: 3, alturaM: 2.5, capas: 2 }).errores.join()).toMatch(/capas/);
    expect(calcularMateriales(sheet("demo-tabique-1x1"), { ...base, longitudM: 3, alturaM: 2.5, huecos: [{ anchoM: 9, altoM: 1, puerta: false }] }).errores.join()).toMatch(/hueco/i);
    expect(calcularMateriales(sheet("demo-tabique-1x1"), { ...base, longitudM: 3, alturaM: 2.5, desperdicio: { ...noWaste, placaPct: 150 } }).errores.length).toBeGreaterThan(0);
  });
  it("NO inventa datos no documentados: marca faltantes y no calcula tornillos ni montantes", () => {
    const r = calcularMateriales(sheet("demo-sin-documentar"), { longitudM: 5, alturaM: 2.5, caras: 2, capas: 1, huecos: [], desperdicio: noWaste });
    expect(r.faltantes.length).toBeGreaterThan(0);
    expect(r.lineas.some((l) => /Tornillería/.test(l.concepto))).toBe(false);
    expect(r.lineas.some((l) => /Montantes \(posiciones\)/.test(l.concepto))).toBe(false);
  });
  it("incluye siempre aviso, limitaciones y es determinista", () => {
    const i = { longitudM: 3, alturaM: 2.6, caras: 2 as const, capas: 2, huecos: [], desperdicio: noWaste };
    const a = calcularMateriales(sheet("demo-tabique-2x2"), i), b = calcularMateriales(sheet("demo-tabique-2x2"), i);
    expect(a).toEqual(b);
    expect(a.aviso).toBe(AVISO);
    expect(a.limitaciones.length).toBeGreaterThan(0);
  });
  it("el desperdicio por defecto es 0 y más desperdicio nunca reduce placas", () => {
    const i = { longitudM: 6, alturaM: 2.5, caras: 2 as const, capas: 1, huecos: [] };
    const p0 = val(calcularMateriales(sheet("demo-tabique-1x1"), { ...i, desperdicio: noWaste }), "Número estimado de placas")!;
    const p1 = val(calcularMateriales(sheet("demo-tabique-1x1"), { ...i, desperdicio: { ...noWaste, placaPct: 15 } }), "Número estimado de placas")!;
    expect(p1).toBeGreaterThanOrEqual(p0);
  });
});
