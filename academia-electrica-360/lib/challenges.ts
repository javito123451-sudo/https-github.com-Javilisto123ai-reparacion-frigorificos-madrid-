// Definición de los retos del laboratorio (datos públicos; la validación vive en el servidor).
export const CHALLENGES = [
  { id: "cerrado", title: "Circuito cerrado", sim: "basico", text: "Monta una batería, un interruptor y una bombilla en un circuito cerrado y consigue que la bombilla luzca con brillo normal." },
  { id: "abierto", title: "Circuito abierto", sim: "basico", text: "Con la misma instalación, deja el interruptor ABIERTO y comprueba que no circula corriente (bombilla apagada)." },
  { id: "proteger", title: "Protege la bombilla", sim: "basico", text: "Conecta una batería de 12 V a la bombilla (6 V / 3 W) SIN fundirla: añade una resistencia en serie adecuada y consigue un brillo entre 60 % y 125 %." },
  { id: "ohm", title: "Reto Ley de Ohm", sim: "ohm", text: "¿Qué intensidad circula por una resistencia de 48 Ω conectada a 12 V? Responde en amperios." },
  { id: "paralelo", title: "Resistencia equivalente", sim: "serie-paralelo", text: "¿Cuál es la resistencia equivalente de dos resistencias de 100 Ω en paralelo? Responde en ohmios." },
  { id: "polimetro", title: "Mide con el polímetro", sim: "polimetro", text: "En el circuito de práctica (12 V, R1 = 100 Ω en serie con R2 = 200 Ω ‖ R3 = 300 Ω), mide la tensión entre B y C. Responde en voltios." },
] as const;
