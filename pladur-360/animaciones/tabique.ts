/**
 * Guion técnico de la animación «Construcción de un tabique PYL desde cero».
 * Fuente única: la usa el reproductor 3D del campus Y el generador del guion para producción de vídeo.
 * Las geometrías son esquemáticas; ninguna cifra técnica se afirma como universal.
 */
import type { PartitionValues } from "@/components/three/PartitionScene";

export interface AnimScene {
  n: number;
  title: string;
  dur: number; // segundos
  narration: string; // español neutro
  caption: string;   // etiqueta breve en pantalla
  to: Partial<PartitionValues>;
  cam: { pos: [number, number, number]; target: [number, number, number] };
  videoNotes: string; // indicaciones para producción audiovisual
}

const WIDE: AnimScene["cam"] = { pos: [4.6, 2.6, 5.4], target: [0, 1.2, 0] };

export const TABIQUE_SCENES: AnimScene[] = [
  { n: 1, title: "Habitación vacía", dur: 11, caption: "Punto de partida: obra sin tabique", to: {},
    cam: { pos: [5.2, 2.8, 6.2], target: [0, 1.2, 0] },
    narration: "Empezamos con una habitación vacía. Aquí vamos a construir un tabique de placa de yeso laminado, paso a paso. Fíjate en el suelo, el techo y las dos paredes laterales: el tabique se apoyará en ellos.",
    videoNotes: "Plano general con travelling lento circular de 15°. Sin textos salvo el título de escena." },
  { n: 2, title: "Replanteo", dur: 11, caption: "Línea de replanteo del futuro tabique", to: { replanteo: 1 },
    cam: { pos: [2.5, 3.2, 4.2], target: [0, 0, 0] },
    narration: "Primero, el replanteo. Se marca en el suelo la línea donde irá el tabique, y se traslada al techo con ayuda de un nivel láser o una plomada. Todo lo demás depende de esta línea.",
    videoNotes: "Cámara cenital a 45°. La línea naranja se dibuja de izquierda a derecha. Mostrar brevemente la proyección al techo (línea punteada vertical)." },
  { n: 3, title: "Canales superior e inferior", dur: 12, caption: "Canales: perfil en U fijado a suelo y techo", to: { canales: 1 },
    cam: { pos: [3.2, 1.6, 3.6], target: [0, 1.2, 0] },
    narration: "Ahora los canales. Son perfiles en forma de U que se fijan al suelo y al techo siguiendo la línea de replanteo. Los anclajes y la banda bajo el canal, si el sistema la prevé, los indica la documentación del sistema.",
    videoNotes: "El canal inferior crece desde el extremo izquierdo; después el superior. Etiquetas «Canal inferior» y «Canal superior»." },
  { n: 4, title: "Montantes verticales", dur: 13, caption: "Montantes: perfil en C dentro de los canales", to: { montantes: 1 },
    cam: { pos: [2.2, 1.5, 3.4], target: [0, 1.3, 0] },
    narration: "A continuación se insertan los montantes, perfiles en forma de C, dentro de los canales. Se colocan en vertical y a la separación que fija el sistema. Los primeros se sitúan contra las paredes laterales.",
    videoNotes: "Cada montante entra desde abajo con ligera animación de ajuste. Cuenta visual 1..n opcional." },
  { n: 5, title: "Estructura metálica completa", dur: 10, caption: "Estructura metálica terminada", to: {},
    cam: { pos: [-3.4, 1.8, 4.2], target: [0, 1.2, 0] },
    narration: "Esta es la estructura metálica completa: dos canales y una serie de montantes. Todavía no cierra nada, pero ya define la forma del tabique. Es el momento de comprobar plomos, alineaciones y las instalaciones que deban pasar por dentro.",
    videoNotes: "Órbita lenta de la cámara alrededor de la estructura. Resaltar canales en un color y montantes en otro." },
  { n: 6, title: "Aislamiento", dur: 11, caption: "Aislamiento en la cámara (si el sistema lo prevé)", to: { aislamiento: 1 },
    cam: { pos: [2.4, 1.6, 3.6], target: [0, 1.3, 0] },
    narration: "Cuando el sistema lo incluye, se coloca el aislamiento entre los montantes, ocupando la cámara. Su función es mejorar el comportamiento acústico y térmico. Si el sistema no lo prevé, este paso no se realiza.",
    videoNotes: "Paneles amarillos aparecen en cada vano de abajo hacia arriba. Rótulo condicional: «cuando corresponde»." },
  { n: 7, title: "Primera placa", dur: 13, caption: "Primera cara: placas de yeso laminado", to: { placaA: 1 },
    cam: { pos: [2.6, 1.8, 4.6], target: [0, 1.3, 0] },
    narration: "Aparece la primera placa. Se coloca apoyada en los montantes y, una a una, se completa la primera cara. El replanteo de las juntas y el sentido de colocación los define el sistema.",
    videoNotes: "La primera placa entra deslizando desde delante; las siguientes aparecen en secuencia. Marcar el borde de la placa sobre un montante." },
  { n: 8, title: "Fijación con tornillos", dur: 12, caption: "Tornillos autoperforantes placa-perfil", to: { tornillosA: 1 },
    cam: { pos: [0.3, 1.5, 3.1], target: [-0.8, 1.3, 0.1] },
    narration: "Las placas se fijan a los montantes con tornillos autoperforantes. La separación entre tornillos y su distancia a los bordes salen de la documentación del sistema, no de la costumbre. Aquí se representan de forma esquemática.",
    videoNotes: "Plano corto sobre la cara. Los tornillos aparecen de arriba abajo en cada montante. Subtítulo: «Separación: según sistema»." },
  { n: 9, title: "Segunda cara", dur: 13, caption: "Segunda cara del tabique", to: { placaB: 1, tornillosB: 1 },
    cam: { pos: [-3, 1.8, -4.4], target: [0, 1.3, 0] },
    narration: "Rodeamos el tabique y vamos a la otra cara. Antes de cerrarla se comprueba que la cámara está lista: instalaciones, aislamiento y refuerzos. Después se coloca la segunda cara de placas y se fija igual que la primera.",
    videoNotes: "Órbita de 180° hasta la cara posterior. Aparece rótulo «Comprobar cámara antes de cerrar»." },
  { n: 10, title: "Tratamiento de juntas", dur: 12, caption: "Cinta y pasta de juntas", to: { juntas: 1 },
    cam: { pos: [1.4, 1.5, 3.2], target: [-0.2, 1.3, 0] },
    narration: "Ahora el tratamiento de juntas. Se cubre cada unión entre placas con cinta y pasta, y se tapan las cabezas de los tornillos. Después se lija, y la superficie queda continua y lista para pintar.",
    videoNotes: "Bandas blancas verticales sobre las juntas. Inserto 2D: sección de junta con cinta y pasta." },
  { n: 11, title: "Corte transversal", dur: 14, caption: "Sección: todas las capas del tabique", to: { corte: 1 },
    cam: { pos: [0.7, 2.3, 1.4], target: [-0.59, 2.1, 0] },
    narration: "Hacemos un corte transversal para ver todas las capas. De fuera hacia dentro: placa, cámara con aislamiento y montantes, y placa de la otra cara. Arriba y abajo se distinguen los canales. Así se entiende cómo trabaja el sistema.",
    videoNotes: "El plano de corte barre el tabique de derecha a izquierda. Rótulos de capas con líneas de llamada. Pausa de 3 s sobre la sección." },
  { n: 12, title: "Tabique acabado", dur: 11, caption: "Tabique PYL terminado", to: { corte: 0, juntas: 0, acabado: 1 },
    cam: { pos: [4.4, 2.4, 5.6], target: [0, 1.2, 0] },
    narration: "Y este es el resultado: un tabique terminado, ligero y limpio, listo para recibir pintura. Recuerda que cada valor concreto de este montaje depende del sistema técnico elegido. Ahora puedes practicarlo en el laboratorio virtual.",
    videoNotes: "Plano general final con logotipo PLADUR 360 y llamada a la acción: «Practica en el laboratorio»." },
];

export const TOTAL_DUR = TABIQUE_SCENES.reduce((s, x) => s + x.dur, 0);

export function cumulativeStates(base: PartitionValues): PartitionValues[] {
  const out: PartitionValues[] = [];
  let cur = { ...base };
  for (const s of TABIQUE_SCENES) { cur = { ...cur, ...s.to }; out.push(cur); }
  return out;
}
