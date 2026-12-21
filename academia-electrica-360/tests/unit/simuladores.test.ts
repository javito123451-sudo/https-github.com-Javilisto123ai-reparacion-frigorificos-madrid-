import { describe, it, expect } from "vitest";
import { simulate, simulateWithBurn, type Circuit } from "../../simuladores/circuit";
import { solveOhm } from "../../simuladores/ohm";
import { seriesParallel } from "../../simuladores/network";
import { measureVoltage, measureCurrent, measureResistance } from "../../simuladores/multimeter";

const close = (a: number, b: number, tol = 1e-3) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol * Math.max(1, Math.abs(b)));

const basic = (closed: boolean, V = 6): Circuit => ({
  components: [
    { id: "B1", kind: "battery", value: V },
    { id: "S1", kind: "switch", value: 0, closed },
    { id: "L1", kind: "bulb", value: 6, watts: 3 },
  ],
  wires: [
    { from: "B1.a", to: "S1.a" }, { from: "S1.b", to: "L1.a" }, { from: "L1.b", to: "B1.b" },
  ],
});

describe("motor de circuitos (MNA)", () => {
  it("circuito cerrado: la bombilla de 6V/3W a 6V consume ≈0,5 A y brilla ≈100%", () => {
    const r = simulate(basic(true));
    expect(r.closedLoop).toBe(true);
    close(r.components.L1.current, 6 / (12 + 0.1 + 0.001), 1e-3);
    expect(r.components.L1.brightness!).toBeGreaterThan(0.9);
    expect(r.components.L1.brightness!).toBeLessThan(1.05);
  });
  it("circuito abierto: no hay corriente y la bombilla está apagada", () => {
    const r = simulate(basic(false));
    expect(r.closedLoop).toBe(false);
    close(r.components.L1.current, 0, 1e-6);
    expect(r.components.L1.brightness!).toBeLessThan(1e-6);
    expect(r.notes.join(" ")).toContain("ABIERTO");
  });
  it("sin cables entre componentes no hay circuito y no revienta (matriz singular)", () => {
    const r = simulate({ components: basic(true).components, wires: [] });
    expect(r.closedLoop).toBe(false);
  });
  it("resistencias en serie: I = V/ΣR y reparto de tensiones", () => {
    const r = simulate({
      components: [{ id: "B", kind: "battery", value: 12 }, { id: "R1", kind: "resistor", value: 100 }, { id: "R2", kind: "resistor", value: 200 }],
      wires: [{ from: "B.a", to: "R1.a" }, { from: "R1.b", to: "R2.a" }, { from: "R2.b", to: "B.b" }],
    });
    close(r.components.R1.current, 12 / 300.1, 1e-3);
    close(r.components.R1.voltage, 12 * 100 / 300.1, 1e-3);
    close(r.components.R2.voltage, 12 * 200 / 300.1, 1e-3);
    close(r.components.R1.voltage + r.components.R2.voltage, r.components.B.voltage, 1e-6);
  });
  it("ley de Kirchhoff de corrientes en paralelo", () => {
    const r = simulate({
      components: [{ id: "B", kind: "battery", value: 12 }, { id: "R1", kind: "resistor", value: 100 }, { id: "R2", kind: "resistor", value: 300 }],
      wires: [{ from: "B.a", to: "R1.a" }, { from: "B.a", to: "R2.a" }, { from: "R1.b", to: "B.b" }, { from: "R2.b", to: "B.b" }],
    });
    close(r.components.R1.current + r.components.R2.current, r.components.B.current, 1e-6);
    close(r.components.R1.current, 0.12, 2e-3);
    close(r.components.R2.current, 0.04, 2e-3);
  });
  it("sobretensión funde la bombilla; con resistencia en serie se protege", () => {
    const bare: Circuit = { components: [{ id: "B", kind: "battery", value: 12 }, { id: "L1", kind: "bulb", value: 6, watts: 3 }], wires: [{ from: "B.a", to: "L1.a" }, { from: "L1.b", to: "B.b" }] };
    const { result, burnt } = simulateWithBurn(bare);
    expect(burnt.has("L1")).toBe(true);
    expect(result.components.L1.brightness).toBe(0);
    const prot: Circuit = { components: [{ id: "B", kind: "battery", value: 12 }, { id: "R1", kind: "resistor", value: 12 }, { id: "L1", kind: "bulb", value: 6, watts: 3 }], wires: [{ from: "B.a", to: "R1.a" }, { from: "R1.b", to: "L1.a" }, { from: "L1.b", to: "B.b" }] };
    const p = simulateWithBurn(prot);
    expect(p.burnt.size).toBe(0);
    expect(p.result.components.L1.brightness!).toBeGreaterThan(0.8);
  });
  it("detecta cortocircuito", () => {
    const r = simulate({ components: [{ id: "B", kind: "battery", value: 9 }, { id: "S", kind: "switch", value: 0, closed: true }], wires: [{ from: "B.a", to: "S.a" }, { from: "S.b", to: "B.b" }] });
    expect(r.shortCircuit).toBe(true);
  });
});

describe("Ley de Ohm", () => {
  it("V = I×R", () => { const r = solveOhm("V", { I: 0.5, R: 24 }); expect(r.value).toBe(12); expect(r.unit).toBe("V"); expect(r.steps.length).toBeGreaterThan(2); });
  it("I = V/R", () => { expect(solveOhm("I", { V: 12, R: 48 }).value).toBe(0.25); });
  it("R = V/I", () => { expect(solveOhm("R", { V: 230, I: 2 }).value).toBe(115); });
  it("rechaza divisiones por cero y datos inválidos", () => {
    expect(solveOhm("I", { V: 12, R: 0 }).ok).toBe(false);
    expect(solveOhm("R", { V: 12, I: 0 }).ok).toBe(false);
    expect(solveOhm("V", { I: NaN, R: 3 }).ok).toBe(false);
    expect(solveOhm("V", { I: -1, R: 3 }).ok).toBe(false);
  });
  it("potencia = V·I", () => { close(solveOhm("I", { V: 12, R: 48 }).power!, 3); });
});

describe("serie y paralelo", () => {
  const loads = [{ id: "L1", ohms: 100 }, { id: "L2", ohms: 100 }];
  it("serie: Req = suma, misma corriente, tensión dividida", () => {
    const r = seriesParallel("serie", 12, loads);
    expect(r.equivalent).toBe(200);
    close(r.totalCurrent, 0.06);
    expect(r.loads[0].voltage).toBeCloseTo(6);
  });
  it("paralelo: 100‖100 = 50 Ω, misma tensión, corriente dividida", () => {
    const r = seriesParallel("paralelo", 12, loads);
    expect(r.equivalent).toBeCloseTo(50);
    close(r.totalCurrent, 0.24);
    expect(r.loads[1].voltage).toBe(12);
    close(r.loads[0].current, 0.12);
  });
  it("en serie, si falla una bombilla todas se apagan; en paralelo las demás siguen", () => {
    const l = [{ id: "L1", ohms: 100 }, { id: "L2", ohms: 100, removed: true }];
    expect(seriesParallel("serie", 12, l).loads.every((x) => !x.active)).toBe(true);
    const p = seriesParallel("paralelo", 12, l);
    expect(p.loads[0].active).toBe(true);
    expect(p.loads[1].active).toBe(false);
  });
});

describe("polímetro virtual", () => {
  it("tensión en R2 (B–C) = 12·120/220 ≈ 6,545 V", () => { close(measureVoltage("B", "C").value!, 12 * 120 / 220.1, 5e-3); });
  it("tensión total A–C ≈ 12 V", () => { close(measureVoltage("A", "C").value!, 12, 5e-3); });
  it("corriente principal ≈ 54,5 mA y se reparte 60/40 entre R2 y R3", () => {
    const main = measureCurrent("principal").value!;
    close(main, 12 / 220.1, 5e-3);
    close(measureCurrent("R2").value! + measureCurrent("R3").value!, main, 1e-3);
  });
  it("resistencia solo sin tensión", () => {
    expect(measureResistance("R2", true).ok).toBe(false);
    expect(measureResistance("R2‖R3", false).value).toBe(120);
    expect(measureResistance("total", false).value).toBe(220);
  });
});
