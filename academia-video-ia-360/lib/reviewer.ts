// Revisor de prompts: primera versión con reglas y palabras clave (coste por uso: 0).
import { ELEMENTS, type ElementId } from "./elements";

const VERBS = "corre|correr|camina|caminar|salta|saltar|baila|bailar|vuela|volar|flota|nada|nadar|mira|mirar|sonríe|sonreír|llora|ríe|reír|cocina|cocinar|abre|abrir|cierra|cerrar|toca|tocar|canta|cantar|habla|hablar|dice|susurra|grita|duerme|dormir|come|comer|bebe|beber|escribe|escribir|dibuja|pinta|conduce|conducir|pedalea|gira|girar|se eleva|se levanta|se sienta|entra|entrar|sale|salir|llega|llegar|aparece|desaparece|persigue|huye|empuja|tira|lanza|atrapa|coge|sostiene|lleva|ofrece|saluda|despega|aterriza|explota|brilla|cae|cae|sube|baja|trepa|arrastra|ondea|florece|gotea|corretea|juega|jugar|explora|descubre|observa|avanza|retrocede|se detiene|parpadea|estira|levanta|abraza|señala|escala|surfea|patina|se mueve|se aleja|se acerca";
const SUBJECTS = "gato|gata|perro|perra|robot|zorro|dragón|dragon|astronauta|niño|niña|mujer|hombre|anciano|anciana|chef|cocinero|cocinera|pájaro|ave|caballo|conejo|oso|lobo|peluche|bailarina|bailarín|músico|pintor|pintora|artesano|artesana|panadero|panadera|barista|ciclista|surfista|monstruo|criatura|personaje|coche|moto|barco|nave|bicicleta|tren|avión|planta|flor|árbol|pareja|familia|grupo|dependiente|dependienta|camarero|camarera|vendedor|vendedora|pez|ballena|tortuga|mariposa|abeja|zorra|mono|elefante|jirafa|búho|pingüino";
const PLACES = "playa|bosque|selva|ciudad|calle|cocina|desierto|montaña|mar|océano|espacio|habitación|salón|parque|campo|prado|azotea|callejón|mercado|tienda|taller|laboratorio|estación|puerto|puente|cueva|lago|río|isla|nieve|pradera|jardín|terraza|cafetería|bar|panadería|biblioteca|escuela|oficina|almacén|fábrica|carretera|camino|aeropuerto|ático|sótano|castillo|pueblo|plaza|granja|invernadero";
const CAMERA = "plano general|plano medio|primer plano|plano detalle|plano cenital|picado|contrapicado|travelling|panorámica|panoramica|zoom|cámara en mano|camara en mano|cámara fija|camara fija|trípode|dron|gran angular|plano secuencia|seguimiento|órbita|orbita|ángulo|angulo|plano americano|cámara lenta|cámara baja|cámara|camara";
const LIGHT = "luz|iluminación|iluminacion|atardecer|amanecer|hora dorada|contraluz|neón|neon|noche|nublado|soleado|sol|sombras|luna|velas|resplandor|penumbra|claroscuro|crepúsculo|crepusculo|mediodía|mediodia|focos|farolas|brillo|niebla";
const STYLE = "estilo|realista|fotorrealista|animación|animacion|dibujo|acuarela|cinematográfico|cinematografico|cine|3d|retro|vintage|vhs|blanco y negro|película|pelicula|documental|anime|stop motion|óleo|oleo|cómic|comic|ilustración|ilustracion|pixel|maqueta|fotografía|fotografia|aspecto|grano de película|colores pastel";
const SOUND = "sonido|música|musica|ambiente|diálogo|dialogo|voz|susurra|dice|ruido|olas|viento|pasos|silencio|banda sonora|efectos|canto|ambiental|melodía|melodia|piano|guitarra|lluvia|pájaros|trueno|risas|eco|murmullo|suena|audio";

const word = (list: string) => new RegExp(`(^|[^\\p{L}])(${list})([^\\p{L}]|$)`, "iu");

export const RULES: Record<ElementId, RegExp[]> = {
  sujeto: [word(SUBJECTS), /(^|[\s.,;:])(un|una|el|la|los|las|unos|unas)\s+\p{L}{3,}/iu],
  accion: [word(VERBS), /\p{L}{3,}(ando|iendo|yendo)([^\p{L}]|$)/iu],
  escenario: [word(PLACES), /\b(en|por|sobre|dentro de|junto a|frente a|entre|bajo|ante)\s+(el|la|los|las|un|una|unas|unos)\s+\p{L}{3,}/iu],
  camara: [word(CAMERA)],
  luz: [word(LIGHT)],
  estilo: [word(STYLE)],
  sonido: [word(SOUND)],
};

export const TIPS: Record<ElementId, { tip: string; example: string }> = {
  sujeto: { tip: "Di quién o qué protagoniza el clip, con 2 o 3 rasgos que se vean.", example: "Un zorro de peluche con bufanda roja" },
  accion: { tip: "Añade UNA acción clara con un verbo: qué hace el sujeto.", example: "…camina despacio hacia la cámara" },
  escenario: { tip: "Indica dónde ocurre: lugar y un detalle del entorno.", example: "…por un prado de flores con niebla" },
  camara: { tip: "Elige un plano (general, medio, primer plano) y, si quieres, un movimiento.", example: "Plano medio con travelling lateral lento" },
  luz: { tip: "Describe la luz: hora del día, color o dirección.", example: "Luz dorada de atardecer, con el sol detrás" },
  estilo: { tip: "Fija el aspecto visual para que todos los clips se parezcan.", example: "Estilo de animación 3D, colores cálidos" },
  sonido: { tip: "Cuéntale a la IA qué se oye: música, ambiente o una voz.", example: "Sonido ambiente de viento y música suave de piano" },
};

export interface ReviewResult {
  score: number; // 0..7
  found: ElementId[];
  missing: ElementId[];
  suggestions: { element: ElementId; label: string; tip: string; example: string }[];
  warnings: string[];
  verdict: string;
}

export function reviewPrompt(raw: string): ReviewResult {
  const text = (raw ?? "").trim().slice(0, 4000);
  const found: ElementId[] = [];
  const missing: ElementId[] = [];
  for (const el of ELEMENTS) {
    const ok = text.length > 0 && RULES[el.id].some((r) => r.test(text));
    (ok ? found : missing).push(el.id);
  }
  const warnings: string[] = [];
  const words = text.split(/\s+/).filter(Boolean).length;
  if (words > 0 && words < 8) warnings.push("Es muy corto: con menos de 8 palabras la IA tendrá que inventarse casi todo.");
  if (words > 120) warnings.push("Es muy largo: con tantas instrucciones la IA suele ignorar parte. Prueba a dividirlo en varios clips.");
  const actions = countActions(text);
  if (actions >= 3) warnings.push("Parece que pides varias acciones a la vez. Un clip funciona mejor con una acción principal.");
  const labels = Object.fromEntries(ELEMENTS.map((e) => [e.id, e.label])) as Record<ElementId, string>;
  const suggestions = missing.map((m) => ({ element: m, label: labels[m], ...TIPS[m] }));
  const score = found.length;
  const verdict =
    text.length === 0
      ? "Pega un prompt para revisarlo."
      : score === 7
        ? "Prompt completo: tiene los siete elementos."
        : score >= 5
          ? "Va muy bien: te faltan pocos elementos."
          : score >= 3
            ? "Es un buen comienzo, pero la IA tendrá que adivinar varias cosas."
            : "Es una idea suelta más que un prompt. Añade los elementos que faltan.";
  return { score, found, missing, suggestions, warnings, verdict };
}

export function countActions(text: string): number {
  const re = new RegExp(`(^|[^\\p{L}])(${VERBS})([^\\p{L}]|$)`, "giu");
  const set = new Set<string>();
  for (const m of text.matchAll(re)) set.add(m[2].toLowerCase());
  return set.size;
}
