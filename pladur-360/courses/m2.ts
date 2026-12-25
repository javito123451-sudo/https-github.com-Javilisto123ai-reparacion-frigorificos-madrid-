import type { Block, LessonDef, Q } from "./types";
import { single, tf } from "./types";

/**
 * MÓDULO 2 · Herramientas y materiales.
 * Contenido didáctico GENERAL. No contiene valores técnicos (longitudes de tornillo, separaciones, pares de apriete, consumos...):
 * esos datos salen siempre de la documentación del sistema y de las instrucciones del fabricante de cada herramienta.
 */
export const REV: Block = { t: "verify", text: "Borrador pendiente de revisión técnica: contenido didáctico general. Debe ser revisado por un profesional con experiencia y contrastado con la documentación del fabricante, el manual de cada herramienta y la normativa de prevención vigente antes de comercializarse." };
export const SEG = (text: string): Block => ({ t: "warn", text });

export const match = (prompt: string, pairs: Array<[string, string]>, topic: string, explanation: string): Q => ({
  type: "match", prompt,
  payload: { left: pairs.map(([l], i) => ({ id: `l${i + 1}`, text: l })), right: pairs.map(([, r], i) => ({ id: `r${i + 1}`, text: r })) },
  answer: { pairs: Object.fromEntries(pairs.map((_, i) => [`l${i + 1}`, `r${i + 1}`])) }, explanation, topic,
});
export const order = (prompt: string, steps: string[], topic: string, explanation: string): Q => ({
  type: "order", prompt, payload: { items: steps.map((text, i) => ({ id: `f${i + 1}`, text })).reverse() },
  answer: { order: steps.map((_, i) => `f${i + 1}`) }, explanation, topic,
});
export const act = (title: string, instructions: string, q: Q) => ({ title, instructions, questions: [{ id: "a1", ...q }] });

export const m2l1: LessonDef = {
  slug: "herramientas-manuales", title: "Herramientas manuales", durationMin: 12,
  objectives: ["Reconocer las herramientas manuales básicas del instalador de PYL.", "Saber para qué sirve cada una.", "Mantener las herramientas en buen estado y trabajar con seguridad.", "Entender que la herramienta correcta ahorra tiempo y evita defectos."],
  content: [
    { t: "h", text: "Poca herramienta, bien elegida" },
    { t: "p", text: "El montaje en seco se hace con un conjunto relativamente reducido de herramientas manuales. Una herramienta adecuada y en buen estado mejora la calidad del trabajo: un corte limpio, una línea recta o una junta bien rellena dependen tanto de la técnica como del útil." },
    { t: "h", text: "Las herramientas manuales básicas" },
    { t: "ul", items: ["Cinta métrica y escuadra: toman medidas y comprueban ángulos antes de cortar.", "Lápiz o rotulador de carpintero y cordel entizado: trazan líneas de replanteo y de corte.", "Cúter o cuchillo de placa: corta la placa por una cara (ver lección 5).", "Serrucho de punta o sierra de calar manual: para cortes curvos o recortes pequeños (por ejemplo, cajas de mecanismos).", "Escofina o cepillo de borde: rebaja y rectifica los bordes cortados de la placa.", "Tijeras de chapa o cizalla: cortan los perfiles metálicos (ver lección 4).", "Martillo y granete: para marcar y fijar puntualmente cuando el sistema lo permita.", "Espátulas y llana: aplican la pasta de juntas y los acabados (módulo 5).", "Nivel de burbuja y plomada: comprueban horizontales y verticales (ver lección 6)."] },
    { t: "h", text: "Mantenimiento y orden" },
    { t: "p", text: "Una cuchilla desafilada rasga el cartón de la placa en lugar de cortarlo; una espátula con rebabas deja surcos en la pasta. Conviene cambiar las cuchillas con frecuencia, limpiar las espátulas al terminar y guardar las herramientas secas y ordenadas. Una herramienta oxidada o sucia da peor resultado y es más peligrosa." },
    SEG("Los cantos de los perfiles y las hojas de cúter cortan. Usa guantes adecuados para manipular perfiles, retira la cuchilla del cúter cuando no lo uses y deshazte de las hojas usadas en un recipiente seguro."),
    REV,
  ],
  glossary: [
    { term: "Replanteo", def: "Trasladar al lugar de la obra las líneas y medidas del proyecto." },
    { term: "Cordel entizado", def: "Cordón impregnado de polvo de marcar que, tensado y soltado, deja una línea recta sobre la superficie." },
    { term: "Escofina", def: "Herramienta de dientes gruesos para rebajar el borde de la placa." },
    { term: "Cizalla", def: "Herramienta de corte de chapa por cizallamiento." },
    { term: "Plomada", def: "Peso colgado de un hilo que marca la vertical." },
  ],
  activity: act("Actividad: relaciona herramienta y uso", "Une cada herramienta con su función principal.", match("Relaciona cada herramienta con su uso.", [["Cinta métrica", "Tomar medidas"], ["Cordel entizado", "Marcar líneas rectas largas"], ["Escofina", "Rectificar el borde de una placa cortada"], ["Espátula", "Aplicar y alisar pasta de juntas"]], "herramientas-manuales", "Cada herramienta tiene una función concreta; usar la inadecuada empeora el resultado.")),
  quiz: [
    single("¿Para qué sirve un cordel entizado?", ["Cortar placas", "Marcar líneas rectas largas", "Atornillar", "Aplicar pasta"], 1, "Se tensa y se suelta para dejar una línea de replanteo recta.", "herramientas-manuales"),
    single("Una cuchilla desafilada produce:", ["Un corte más limpio", "Un corte rasgado en el cartón de la placa", "Más precisión", "Ningún efecto"], 1, "Una hoja sin filo rasga el cartón; hay que cambiarla a menudo.", "herramientas-manuales"),
    tf("Basta una única herramienta para todo el montaje.", false, "Cada operación (medir, cortar, rectificar, juntas) tiene su útil adecuado.", "herramientas-manuales"),
    single("¿Qué herramienta rectifica el borde de una placa recién cortada?", ["Escofina o cepillo de borde", "Granete", "Plomada", "Cinta métrica"], 0, "La escofina rebaja el borde para un ajuste limpio.", "herramientas-manuales"),
    single("Al terminar de usar un cúter conviene:", ["Dejar la hoja fuera", "Retirar la cuchilla y guardarlo en lugar seguro", "Tirarlo al suelo", "Dejarlo en el bolsillo"], 1, "Guardar la hoja evita cortes y accidentes.", "seguridad-herramientas"),
  ],
};

export const m2l2: LessonDef = {
  slug: "herramientas-electricas", title: "Herramientas eléctricas", durationMin: 12,
  objectives: ["Identificar las herramientas eléctricas habituales en el montaje de PYL.", "Conocer los riesgos eléctricos y de ruido y polvo.", "Saber por qué se sigue siempre el manual del fabricante de cada máquina.", "Aplicar hábitos básicos de seguridad con cables, alargaderas y protecciones."],
  content: [
    { t: "h", text: "Qué aportan las máquinas" },
    { t: "p", text: "Las herramientas eléctricas aceleran tareas repetitivas y mejoran la precisión: taladrar, atornillar, cortar, lijar o iluminar. Pero también añaden riesgos (electricidad, ruido, polvo, proyecciones) y exigen formación y mantenimiento." },
    { t: "h", text: "Las más habituales" },
    { t: "ul", items: ["Atornilladora: fija las placas a los perfiles (lección 3).", "Taladro o taladro percutor: para anclar canales a suelo, techo y paramentos, con la broca adecuada al soporte.", "Sierra de calar o sierra de campana (cortadora de agujeros): para huecos de focos, cajas y pasos de instalaciones.", "Lijadora de pared con aspiración: para el lijado de juntas, con captación de polvo.", "Aspirador de obra: para mantener limpia la zona y reducir polvo en suspensión.", "Mezcladora o agitador: para preparar las pastas en polvo con agua de forma homogénea.", "Láser y focos de obra: replanteo e iluminación (lección 6)."] },
    { t: "h", text: "Reglas básicas de uso" },
    { t: "ul", items: ["Leer y seguir el manual del fabricante de cada herramienta: protecciones, velocidades, accesorios compatibles y mantenimiento.", "Inspeccionar cables, enchufes y carcasas antes de usar; no usar herramientas dañadas.", "Usar alargaderas y cuadros eléctricos de obra en buen estado, con protección diferencial, y no dejar cables por zonas de paso mojadas o con tránsito.", "Desconectar la herramienta de la red antes de cambiar brocas, discos o accesorios.", "Usar el accesorio adecuado al material y al soporte: una broca de metal no sirve en hormigón."] },
    SEG("Protege ojos, oídos y vías respiratorias. El polvo de la placa y de las pastas se evita con captación en origen (aspiración) y, si procede, mascarilla del tipo que indique la evaluación de riesgos. Las cifras de protección y los equipos exigibles los fija la normativa y el plan de seguridad de la obra, no este curso."),
    REV,
  ],
  glossary: [
    { term: "Protección diferencial", def: "Dispositivo del cuadro eléctrico que corta la corriente ante una fuga a tierra, reduciendo el riesgo de electrocución." },
    { term: "Percutor", def: "Mecanismo que añade golpe al giro del taladro para perforar materiales duros." },
    { term: "Captación en origen", def: "Aspirar el polvo en el mismo punto donde se genera." },
    { term: "Alargadera", def: "Cable de extensión que permite alimentar una herramienta lejos de la toma." },
    { term: "Manual del fabricante", def: "Documento con las instrucciones y advertencias de seguridad de cada máquina." },
  ],
  activity: act("Actividad: seguridad eléctrica", "Ordena los pasos antes de cambiar una broca en un taladro conectado a la red.", order("Ordena los pasos para cambiar una broca con seguridad.", ["Parar la herramienta", "Desconectarla de la red", "Cambiar la broca por la adecuada al soporte", "Comprobar que queda bien sujeta", "Volver a conectar y continuar"], "herramientas-electricas", "Siempre se desconecta de la red antes de manipular accesorios.")),
  quiz: [
    single("Antes de cambiar un accesorio de una herramienta eléctrica hay que:", ["Mantenerla conectada", "Desconectarla de la red", "Mojarla", "Pedir prisa"], 1, "Desconectar evita arranques accidentales.", "herramientas-electricas"),
    tf("Se puede usar una herramienta con el cable pelado si se termina pronto.", false, "Nunca: una herramienta dañada se retira de uso.", "herramientas-electricas"),
    single("¿Qué reduce el polvo del lijado?", ["Lijar más fuerte", "Captación en origen con aspiración", "Abrir menos ventanas", "Nada"], 1, "La aspiración en el punto de trabajo reduce el polvo en suspensión.", "herramientas-electricas"),
    single("¿De dónde salen los accesorios y velocidades correctos de una máquina?", ["Del manual del fabricante", "De la costumbre", "Del color del cable", "De este curso"], 0, "El manual del fabricante es la referencia.", "herramientas-electricas"),
    single("Un cuadro eléctrico de obra debe tener:", ["Protección diferencial", "Solo un enchufe", "Cables sueltos", "Ninguna protección"], 0, "La protección diferencial es una medida básica de seguridad.", "herramientas-electricas"),
  ],
};

export const m2l3: LessonDef = {
  slug: "atornilladoras-y-puntas", title: "Atornilladoras y puntas", durationMin: 12,
  objectives: ["Explicar la función de la atornilladora en el sistema.", "Distinguir atornilladora y taladro.", "Conocer por qué importa el tope de profundidad y el tipo de punta.", "Reconocer un atornillado correcto y los defectos más comunes."],
  content: [
    { t: "h", text: "La herramienta que une placa y perfil" },
    { t: "p", text: "La atornilladora es la herramienta más usada en el montaje de PYL. Una atornilladora específica para placa dispone de un tope de profundidad que detiene el tornillo cuando la cabeza queda a ras de la superficie, sin romper el cartón. Eso importa: la unión depende del cartón de la placa sujeto por la cabeza del tornillo." },
    { t: "h", text: "Atornilladora y taladro" },
    { t: "p", text: "Un taladro o atornillador común no limita la profundidad, por lo que es fácil hundirse demasiado y rasgar el cartón. Algunos equipos permiten regular el par; otros usan un tope mecánico. En cualquier caso, el ajuste y las especificaciones los da el fabricante de la herramienta y el sistema de PYL elegido." },
    { t: "h", text: "Las puntas" },
    { t: "ul", items: ["La punta debe ser la que corresponde a la cabeza del tornillo; una punta gastada patina y estropea la cabeza.", "Conviene tener puntas de repuesto y sustituirlas cuando muestren desgaste.", "El portapuntas y el tope deben estar limpios y bien montados."] },
    { t: "h", text: "Cómo debe quedar un atornillado" },
    { t: "ul", items: ["Cabeza a ras o ligeramente por debajo de la superficie, sin romper el cartón.", "Tornillo perpendicular a la placa, sobre el ala del perfil y no a un lado.", "Sin tornillos «flotantes» (que no agarran el perfil) ni con el cartón desgarrado."] },
    { t: "note", text: "La distancia entre tornillos y a los bordes y su longitud se toman siempre de la documentación del sistema. El simulador del laboratorio los lee de la ficha del sistema; este curso no fija cifras universales." },
    REV,
  ],
  glossary: [
    { term: "Tope de profundidad", def: "Dispositivo que detiene el tornillo cuando la cabeza llega a la profundidad ajustada." },
    { term: "Par de apriete", def: "Fuerza de giro con la que se aprieta un tornillo." },
    { term: "Punta", def: "Pieza que se acopla a la herramienta y encaja en la cabeza del tornillo." },
    { term: "Tornillo flotante", def: "Tornillo que atraviesa la placa pero no agarra el perfil, por lo que no fija nada." },
    { term: "Ala del perfil", def: "Parte plana del perfil sobre la que se atornilla la placa." },
  ],
  activity: act("Actividad: ¿atornillado correcto?", "Identifica el defecto más probable en cada caso.", match("Relaciona la causa con el defecto.", [["Sin tope de profundidad y mucha presión", "Cartón roto alrededor de la cabeza"], ["Punta gastada", "La punta patina y daña la cabeza"], ["Tornillo fuera del ala del perfil", "Tornillo flotante que no sujeta"], ["Tornillo a ras con el cartón intacto", "Atornillado correcto"]], "atornilladoras", "La profundidad, la punta y la posición determinan la calidad de la unión.")),
  quiz: [
    single("¿Qué función tiene el tope de profundidad?", ["Aumenta la velocidad", "Detiene el tornillo a ras sin romper el cartón", "Corta la placa", "Sustituye al tornillo"], 1, "Evita hundir el tornillo y rasgar el cartón.", "atornilladoras"),
    tf("Es indiferente romper el cartón al atornillar.", false, "El cartón sujeto por la cabeza es lo que fija la placa.", "atornilladoras"),
    single("Una punta gastada provoca:", ["Mejor agarre", "Que la punta patine y dañe la cabeza del tornillo", "Que no se necesiten tornillos", "Nada"], 1, "Hay que sustituirla cuando muestre desgaste.", "atornilladoras"),
    single("¿Dónde debe agarrar el tornillo?", ["Solo en el cartón", "En el ala del perfil", "En el aire", "En la pared de al lado"], 1, "Debe atravesar la placa y sujetarse en el perfil.", "atornilladoras"),
    single("La distancia entre tornillos se toma de:", ["Una regla universal", "La documentación del sistema", "Del tipo de punta", "Del color de la placa"], 1, "Depende del sistema elegido.", "tornillos-y-anclajes"),
  ],
};

export const m2l4: LessonDef = {
  slug: "tijeras-de-chapa", title: "Tijeras de chapa", durationMin: 10,
  objectives: ["Conocer las tijeras de chapa y su uso en el corte de perfiles.", "Distinguir los tipos de tijera según el sentido de corte.", "Cortar perfiles con limpieza y seguridad.", "Evitar los daños en el recubrimiento del perfil."],
  content: [
    { t: "h", text: "Cortar perfiles a medida" },
    { t: "p", text: "Los canales y montantes se suministran en longitudes comerciales y casi siempre hay que cortarlos a la medida de la obra. Para ello se usan tijeras o cizallas de chapa, que cortan por cizallamiento sin generar chispas ni calor." },
    { t: "h", text: "Tipos y elección" },
    { t: "ul", items: ["Tijeras de corte recto: para cortes en línea.", "Tijeras de corte a izquierda o a derecha: curvan la viruta de chapa hacia un lado, útiles en cortes largos o con curva.", "Cizallas de mayor tamaño o eléctricas: para trabajos repetitivos, siempre según su manual."] },
    { t: "h", text: "Cómo cortar bien" },
    { t: "ul", items: ["Marcar la medida con escuadra antes de cortar.", "Cortar de forma continua, sin forzar la tijera hacia un lado.", "Cortar el perfil completo de modo que el extremo quede recto y a escuadra.", "Retirar rebabas si las hubiera y comprobar que el recubrimiento protector del perfil no queda dañado."] },
    SEG("Los extremos cortados de los perfiles son muy cortantes. Usa guantes de protección frente a cortes, protección ocular y no lleves el cuerpo en la trayectoria del corte. Recoge los recortes y no los dejes por el suelo."),
    { t: "note", text: "La chapa de los perfiles lleva un recubrimiento de protección. Si se daña en un corte o un golpe, la documentación del sistema indica cómo actuar; no se improvisa." },
    REV,
  ],
  glossary: [
    { term: "Cizallamiento", def: "Corte por desplazamiento de dos cuchillas en sentido opuesto." },
    { term: "Rebaba", def: "Resalte metálico que queda en el borde de un corte." },
    { term: "Longitud comercial", def: "Longitud estándar en la que se suministra un perfil." },
    { term: "Recubrimiento", def: "Capa protectora de la chapa del perfil." },
    { term: "A escuadra", def: "Formando ángulo recto con el eje del perfil." },
  ],
  activity: act("Actividad: ordena el corte de un perfil", "Ordena el procedimiento de corte.", order("Ordena el procedimiento para cortar un perfil a medida.", ["Medir y marcar con escuadra", "Colocar guantes y protección ocular", "Cortar de forma continua con la tijera adecuada", "Retirar rebabas y recoger los recortes"], "tijeras-de-chapa", "Se prepara la medida y los EPI antes de cortar, y se limpia al terminar.")),
  quiz: [
    single("Las tijeras de chapa cortan por:", ["Cizallamiento", "Fusión", "Impacto", "Lijado"], 0, "Cortan sin calor ni chispas.", "tijeras-de-chapa"),
    single("Los extremos de un perfil recién cortado:", ["Son inofensivos", "Son cortantes: hay que usar guantes", "Se pueden coger sin guantes", "Se pegan solos"], 1, "Los cantos cortan; guantes y protección ocular.", "seguridad-herramientas"),
    tf("Es lo mismo cortar un perfil con tijera que con radial, sin precauciones.", false, "Son herramientas distintas, con riesgos distintos (chispas, polvo metálico) y se rigen por su manual.", "tijeras-de-chapa"),
    single("Después del corte conviene:", ["Dejar los recortes en el suelo", "Retirar rebabas y recoger los recortes", "Pintar el perfil", "Guardar la tijera sin limpiar"], 1, "Se evitan cortes y tropiezos.", "tijeras-de-chapa"),
    single("Si se daña el recubrimiento del perfil:", ["No importa", "Se sigue lo que indique la documentación del sistema", "Se cambia de color", "Se corta más"], 1, "No se improvisa: la documentación del sistema indica cómo actuar.", "tornillos-y-anclajes"),
  ],
};

export const m2l5: LessonDef = {
  slug: "cuteres-y-herramientas-de-corte", title: "Cúteres y herramientas de corte", durationMin: 12,
  objectives: ["Describir el método de corte de la placa por una cara y rotura.", "Elegir la herramienta según el tipo de corte.", "Cortar con seguridad y obtener bordes limpios.", "Reconocer cuándo se necesita sierra o corona."],
  content: [
    { t: "h", text: "El corte de la placa" },
    { t: "p", text: "La placa de yeso laminado tiene un núcleo de yeso entre dos cartones. El método clásico de corte recto es marcarla con el cúter por una cara, cortando el cartón, romper el núcleo plegando la placa hacia atrás y cortar el cartón de la cara opuesta." },
    { t: "h", text: "Paso a paso, en línea recta" },
    { t: "ul", items: ["Marcar la medida con lápiz y regla o escuadra.", "Pasar el cúter con firmeza a lo largo de la línea, apoyado en la regla, cortando el cartón de la cara vista.", "Plegar la placa por la línea para romper el núcleo.", "Cortar el cartón de la cara posterior con el cúter.", "Rectificar el borde con escofina o cepillo de borde."] },
    { t: "h", text: "Cuando el cúter no basta" },
    { t: "ul", items: ["Cortes curvos o recortes interiores pequeños: serrucho de punta o sierra de calar.", "Agujeros para cajas de mecanismos y focos: sierra de corona o de campana, del diámetro adecuado.", "Cortes largos y repetitivos: existen herramientas específicas de corte; siempre según su manual."] },
    { t: "h", text: "Evitar defectos" },
    { t: "ul", items: ["Una hoja afilada corta el cartón sin rasgarlo.", "Un corte hecho con prisa deja el borde astillado y mal ajustado.", "Un borde mal rectificado deja una junta mal cerrada después."] },
    SEG("Corta siempre alejando la mano de la trayectoria de la hoja y apoyando la placa estable. Usa guantes adecuados y gafas; la manipulación y el corte generan polvo: trabaja con ventilación o captación y la protección respiratoria que determine la evaluación de riesgos de la obra."),
    REV,
  ],
  glossary: [
    { term: "Cartón", def: "Capa de papel que recubre las caras de la placa y le da su resistencia a la tracción." },
    { term: "Núcleo", def: "Yeso comprendido entre los dos cartones." },
    { term: "Sierra de corona", def: "Herramienta circular que perfora agujeros en una placa o en otro material." },
    { term: "Borde cortado", def: "Borde de una placa que no es el de fábrica y que hay que rectificar." },
    { term: "Escofina", def: "Herramienta para rebajar el borde de una placa." },
  ],
  activity: act("Actividad: el corte recto de una placa", "Ordena los pasos del corte recto.", order("Ordena el método de corte recto de una placa.", ["Marcar la medida con lápiz y escuadra", "Cortar el cartón de la cara vista con el cúter", "Plegar la placa para romper el núcleo", "Cortar el cartón de la cara posterior", "Rectificar el borde con escofina"], "cuteres", "Marcar, cortar cartón, romper el núcleo, cortar el segundo cartón y rectificar.")),
  quiz: [
    single("En el corte recto con cúter, primero se corta:", ["El núcleo con el martillo", "El cartón de una cara", "Los dos cartones a la vez", "El perfil"], 1, "Se corta el cartón de la cara vista, se rompe el núcleo y se corta el otro cartón.", "cuteres"),
    single("Para un agujero redondo de caja de mecanismos se usa:", ["Sierra de corona o campana", "Cinta métrica", "Espátula", "Plomada"], 0, "La corona perfora el diámetro adecuado.", "cuteres"),
    tf("Un borde mal rectificado no afecta a la junta posterior.", false, "Un borde irregular dificulta cerrar bien la junta.", "cuteres"),
    single("Una hoja de cúter afilada:", ["Rasga el cartón", "Corta el cartón limpiamente", "No se necesita", "Rompe el núcleo sola"], 1, "La hoja afilada da cortes más limpios y seguros.", "cuteres"),
    single("Al cortar la placa se genera:", ["Polvo: hay que ventilar y protegerse", "Agua", "Chispas de soldadura", "Nada"], 0, "El corte genera polvo que debe controlarse.", "herramientas-electricas"),
  ],
};

export const m2l6: LessonDef = {
  slug: "niveles-y-laser", title: "Niveles y láser", durationMin: 12,
  objectives: ["Distinguir nivel de burbuja, nivel láser y plomada.", "Explicar para qué se comprueba horizontalidad y verticalidad.", "Conocer las precauciones de uso del láser.", "Entender por qué una mala nivelación se ve al final."],
  content: [
    { t: "h", text: "Si el replanteo falla, todo falla" },
    { t: "p", text: "Un tabique desplomado o un techo ondulado se notan al pintar, con luz rasante. Por eso el trabajo comienza y se comprueba con instrumentos de nivelación y alineación." },
    { t: "h", text: "Los instrumentos" },
    { t: "ul", items: ["Nivel de burbuja: indica la horizontal o la vertical sobre una regla o un nivel largo.", "Plomada: marca la vertical con un hilo y una pesa; sencilla y fiable.", "Nivel láser: proyecta líneas o puntos horizontales y verticales que se materializan sobre las superficies; permite trasladar el replanteo del suelo al techo.", "Manguera de niveles: transfiere la misma altura entre puntos separados, por el principio de vasos comunicantes.", "Reglas y cordel entizado: líneas largas y comprobación de planeidad."] },
    { t: "h", text: "Buen uso del láser" },
    { t: "ul", items: ["Colocarlo estable y comprobarlo con una referencia conocida antes de confiar en él.", "Las líneas de los láseres de obra pueden verse mal con luz fuerte; algunos equipos usan receptor o gafas específicas.", "Respetar la clase del láser que indica el fabricante."] },
    SEG("No mires directamente al haz del láser ni lo dirijas a otras personas. Sigue las instrucciones de seguridad del fabricante de tu equipo."),
    { t: "note", text: "Las tolerancias de planeidad y desplome admisibles dependen de la documentación del sistema, del proyecto y de la normativa aplicable. Este curso no fija valores." },
    REV,
  ],
  glossary: [
    { term: "Plomo", def: "Línea vertical exacta." },
    { term: "Desplome", def: "Desviación de una pared respecto a la vertical." },
    { term: "Planeidad", def: "Grado en que una superficie es plana." },
    { term: "Vasos comunicantes", def: "Principio por el que el líquido de dos recipientes unidos alcanza el mismo nivel." },
    { term: "Clase de láser", def: "Clasificación del fabricante según el riesgo del haz para los ojos." },
  ],
  activity: act("Actividad: elige el instrumento", "Relaciona cada instrumento con su uso.", match("Relaciona cada instrumento con su uso.", [["Plomada", "Marcar la vertical con un hilo y una pesa"], ["Nivel láser", "Proyectar líneas de referencia sobre las superficies"], ["Nivel de burbuja", "Comprobar horizontal o vertical sobre una regla"], ["Manguera de niveles", "Transferir una misma altura entre puntos alejados"]], "niveles-y-laser", "Cada instrumento resuelve un tipo de comprobación.")),
  quiz: [
    single("¿Qué instrumento permite trasladar el replanteo del suelo al techo con una línea proyectada?", ["Cinta métrica", "Nivel láser", "Cúter", "Escofina"], 1, "El láser proyecta líneas de referencia.", "niveles-y-laser"),
    tf("Está permitido mirar directamente al haz de un láser de obra.", false, "Nunca se mira al haz ni se dirige a las personas.", "niveles-y-laser"),
    single("La plomada indica:", ["La horizontal", "La vertical", "La temperatura", "El peso del perfil"], 1, "Marca la vertical.", "niveles-y-laser"),
    single("Las tolerancias de desplome admisibles se toman de:", ["Este curso", "La documentación del sistema, el proyecto y la normativa", "Una regla universal", "El instalador"], 1, "No se improvisan valores: salen de la documentación aplicable.", "tornillos-y-anclajes"),
    single("Un error de nivelación al inicio:", ["Se corrige solo", "Se nota después, al acabar y pintar", "No afecta", "Solo afecta a los perfiles"], 1, "Los defectos de planeidad se hacen visibles con luz rasante.", "niveles-y-laser"),
  ],
};

export const m2l7: LessonDef = {
  slug: "tornillos-y-anclajes", title: "Tornillos y anclajes", durationMin: 12,
  objectives: ["Distinguir tornillos de placa y tornillos de unión de perfiles.", "Saber que el anclaje depende del soporte.", "Entender por qué la elección de longitud y tipo la marca el sistema.", "Evitar errores habituales de fijación."],
  content: [
    { t: "h", text: "Las uniones del sistema" },
    { t: "p", text: "En un sistema PYL hay dos tipos de unión que conviene no confundir: la unión de las placas a la perfilería y la fijación de la perfilería a la obra existente (suelo, techo, muros o forjado)." },
    { t: "h", text: "Tornillos" },
    { t: "ul", items: ["Tornillos para fijar placa a perfil: tienen una cabeza adecuada para quedar a ras con el cartón. Su longitud y tipo dependen del espesor de las placas, del número de capas y del grosor del perfil, según el sistema.", "Tornillos para unir perfiles entre sí (cuando el sistema lo prevé): de cabeza distinta, pensados para chapa con chapa.", "Hay tornillos con punta de broca (autotaladrantes) y de punta aguda; el uso de cada uno depende del tipo de perfil y de la documentación del sistema."] },
    { t: "h", text: "Anclajes a la obra" },
    { t: "p", text: "Los canales se anclan al soporte (suelo, techo, forjado o paramentos). El anclaje adecuado depende del tipo de soporte: hormigón, ladrillo macizo, ladrillo hueco, madera, etc. Cada soporte tiene sus tacos o fijaciones y la separación y el tipo de anclaje los define el sistema." },
    { t: "warn", text: "Un taco que no corresponde al soporte puede no agarrar y la carga acabará cayendo. Si no sabes cuál es el soporte, averígualo antes de fijar." },
    { t: "h", text: "Errores habituales" },
    { t: "ul", items: ["Usar tornillos demasiado cortos o demasiado largos para el número de capas.", "Anclar con un taco no apto para el soporte.", "Reutilizar tornillos oxidados o dañados.", "No comprobar que el anclaje ha agarrado."] },
    { t: "note", text: "Longitudes, diámetros, cantidades y separaciones: siempre de la documentación del sistema. La calculadora del laboratorio lo muestra como estimación educativa y no calcula lo que la ficha no documenta." },
    REV,
  ],
  glossary: [
    { term: "Autotaladrante", def: "Tornillo con punta de broca que perfora la chapa al atornillar." },
    { term: "Taco", def: "Pieza que se aloja en un agujero del soporte y sujeta el tornillo." },
    { term: "Soporte", def: "Material de la obra existente al que se fija la estructura." },
    { term: "Anclaje", def: "Elemento que fija un perfil o carga al soporte." },
    { term: "Capa", def: "Cada placa superpuesta en una cara." },
  ],
  activity: act("Actividad: ¿qué unión es cada una?", "Relaciona cada elemento con su función.", match("Relaciona cada elemento con su función.", [["Tornillo de placa", "Fijar la placa al perfil"], ["Tornillo para chapa con chapa", "Unir perfiles entre sí"], ["Taco", "Alojar la fijación en el soporte"], ["Soporte", "Material de la obra al que se fija la estructura"]], "tornillos-y-anclajes", "Hay uniones distintas y cada una tiene su elemento.")),
  quiz: [
    single("¿Qué determina el taco adecuado?", ["El color del perfil", "El tipo de soporte", "La hora del día", "El tamaño de la placa"], 1, "Cada soporte exige su tipo de fijación.", "tornillos-y-anclajes"),
    tf("La longitud del tornillo de placa es la misma para cualquier número de capas.", false, "Depende del espesor de las placas y del sistema.", "tornillos-y-anclajes"),
    single("La separación entre anclajes de un canal la define:", ["La documentación del sistema", "La suerte", "Una norma única universal", "El tipo de punta"], 0, "Se toma de la ficha del sistema.", "tornillos-y-anclajes"),
    single("Antes de anclar hay que:", ["Averiguar de qué material es el soporte", "Pintar el suelo", "Cortar el perfil dos veces", "Nada"], 0, "El anclaje depende del soporte.", "tornillos-y-anclajes"),
    single("Un tornillo oxidado o dañado:", ["Se reutiliza", "Se descarta", "Se pinta", "Se dobla"], 1, "No se reutilizan tornillos dañados.", "tornillos-y-anclajes"),
  ],
};

export const m2l8: LessonDef = {
  slug: "pastas-cintas-y-accesorios", title: "Pastas, cintas y accesorios", durationMin: 12,
  objectives: ["Identificar los materiales del tratamiento de juntas.", "Distinguir pastas de secado y pastas listas al uso.", "Conocer cintas, esquineros y accesorios.", "Entender por qué el tratamiento de juntas determina el aspecto final."],
  content: [
    { t: "h", text: "Hacer continua una superficie hecha de piezas" },
    { t: "p", text: "Una pared de PYL está formada por placas unidas: el tratamiento de juntas las convierte en una superficie continua. Los materiales empleados son las pastas, las cintas y los perfiles de protección de esquinas." },
    { t: "h", text: "Pastas" },
    { t: "ul", items: ["Pastas en polvo, que se mezclan con agua: algunas fraguan (endurecen por reacción química) con un tiempo de trabajo definido, y otras secan por evaporación. Se prepara solo la cantidad que se pueda usar.", "Pastas listas al uso (en pasta, en cubo): ya preparadas, secan por evaporación y se suelen emplear sobre todo para el acabado.", "Cada pasta tiene su uso, su tiempo de secado y sus condiciones de aplicación, que indica su fabricante."] },
    { t: "h", text: "Cintas" },
    { t: "ul", items: ["Cinta de papel: se embebe en la pasta; es la tradicional en las juntas entre placas.", "Cinta de malla autoadhesiva: se pega sobre la junta antes de aplicar la pasta.", "Cintas especiales para ángulos o encuentros, según el sistema."] },
    { t: "h", text: "Accesorios" },
    { t: "ul", items: ["Esquineros y guardavivos: protegen las esquinas salientes de golpes y marcan una arista recta.", "Perfiles de remate: terminan el borde de la placa contra otros materiales.", "Juntas de dilatación y de control, cuando el proyecto o el sistema las exige."] },
    { t: "warn", text: "Las pastas y sus polvos pueden irritar ojos y piel y generan polvo al lijar. Lee la ficha de seguridad del producto, usa guantes y protección ocular, y lija con captación del polvo." },
    { t: "note", text: "Consumos, tiempos de secado y número de manos: siempre del fabricante de la pasta y del sistema. En el módulo 5 veremos el proceso completo de aplicación." },
    REV,
  ],
  glossary: [
    { term: "Fraguado", def: "Endurecimiento de la pasta por reacción química al mezclarse con agua." },
    { term: "Pasta lista al uso", def: "Producto ya preparado que no requiere mezcla." },
    { term: "Guardavivos", def: "Perfil que protege y alinea una esquina saliente." },
    { term: "Cinta de juntas", def: "Banda que refuerza la unión entre placas bajo la pasta." },
    { term: "Ficha de seguridad", def: "Documento con riesgos, protección y primeros auxilios de un producto." },
  ],
  activity: act("Actividad: ordena el tratamiento de una junta", "Ordena los pasos básicos.", order("Ordena el tratamiento básico de una junta entre placas.", ["Comprobar que la junta está limpia y sin polvo", "Aplicar pasta y colocar la cinta", "Pasar la espátula para alisar y dejar secar", "Aplicar la capa de acabado", "Lijar la superficie con captación de polvo"], "pastas-y-cintas", "Limpieza, cinta y pasta, alisado, acabado y lijado, respetando los tiempos del fabricante.")),
  quiz: [
    single("La función de la cinta de juntas es:", ["Decorar", "Reforzar la unión entre placas bajo la pasta", "Cortar la placa", "Sustituir al tornillo"], 1, "La cinta refuerza la junta y evita fisuras.", "pastas-y-cintas"),
    tf("Todas las pastas tienen el mismo tiempo de secado.", false, "Cada producto tiene sus tiempos; se siguen los del fabricante.", "pastas-y-cintas"),
    single("Los guardavivos sirven para:", ["Proteger y alinear esquinas salientes", "Cortar perfiles", "Medir", "Atornillar"], 0, "Protegen las esquinas de golpes.", "pastas-y-cintas"),
    single("Una pasta en polvo que fragua conviene prepararla:", ["En gran cantidad por si acaso", "Solo en la cantidad que se pueda usar", "Con vino", "Sin agua"], 1, "Tiene un tiempo de trabajo limitado.", "pastas-y-cintas"),
    single("Antes de usar un producto hay que leer:", ["Su ficha de seguridad y las instrucciones del fabricante", "Una novela", "Nada", "El catálogo de otra marca"], 0, "Los riesgos y condiciones de uso figuran en la ficha.", "seguridad-herramientas"),
  ],
};

export const m2FinalExam: Q[] = [
  single("¿Qué herramienta marca líneas rectas largas de replanteo?", ["Cordel entizado", "Escofina", "Tijera de chapa", "Tornillo"], 0, "El cordel entizado deja una línea recta tensada.", "herramientas-manuales"),
  single("Antes de cambiar una broca en una herramienta eléctrica se debe:", ["Dejarla conectada", "Desconectarla de la red", "Mojarla", "Usar guantes mojados"], 1, "Desconectar evita arranques accidentales.", "herramientas-electricas"),
  tf("La documentación del fabricante de cada máquina es la referencia para su uso y mantenimiento.", true, "Accesorios, velocidades y seguridad figuran en su manual.", "herramientas-electricas"),
  single("El tope de profundidad de una atornilladora para placa sirve para:", ["Cortar perfiles", "Dejar el tornillo a ras sin romper el cartón", "Medir", "Taladrar hormigón"], 1, "Evita hundir el tornillo.", "atornilladoras"),
  single("Un tornillo que no agarra el ala del perfil se llama:", ["Tornillo flotante", "Taco", "Cinta", "Punta"], 0, "No sujeta la placa.", "atornilladoras"),
  single("Las tijeras de chapa se usan para cortar:", ["La placa", "Los perfiles metálicos", "La pasta", "El aislamiento"], 1, "Para canales y montantes.", "tijeras-de-chapa"),
  tf("Los extremos recién cortados de un perfil son cortantes y requieren guantes.", true, "Hay riesgo de cortes.", "seguridad-herramientas"),
  order("Ordena el corte recto de una placa con cúter.", ["Marcar la medida", "Cortar el cartón de la cara vista", "Plegar para romper el núcleo", "Cortar el cartón de la cara posterior", "Rectificar el borde"], "cuteres", "Marcar, cortar cartón, romper el núcleo, cortar el segundo cartón y rectificar."),
  single("Para un agujero redondo de foco o caja de mecanismos se usa:", ["Sierra de corona", "Escofina", "Plomada", "Espátula"], 0, "La corona perfora el diámetro adecuado.", "cuteres"),
  single("El instrumento que proyecta líneas de referencia es:", ["Nivel láser", "Granete", "Martillo", "Llana"], 0, "El láser proyecta líneas horizontales y verticales.", "niveles-y-laser"),
  tf("Se puede mirar directamente al haz de un láser de obra.", false, "Nunca se mira al haz.", "niveles-y-laser"),
  single("El taco adecuado para anclar un canal depende de:", ["El soporte", "El color", "La marca de la cinta", "La longitud de la tijera"], 0, "Cada soporte exige su fijación.", "tornillos-y-anclajes"),
  single("La separación entre anclajes y tornillos se toma de:", ["La documentación del sistema", "Una costumbre", "Un dato universal único", "Lo que parezca"], 0, "No hay cifras universales.", "tornillos-y-anclajes"),
  match("Relaciona cada material con su función.", [["Cinta de juntas", "Refuerza la unión entre placas"], ["Guardavivos", "Protege una esquina saliente"], ["Pasta de acabado", "Deja la superficie continua"], ["Taco", "Aloja la fijación en el soporte"]], "pastas-y-cintas", "Cada material tiene su función."),
  single("Las pastas y sus polvos requieren:", ["Leer la ficha de seguridad y protegerse", "Nada", "Comerlos", "Mezclarlos con aceite"], 0, "Pueden irritar y generan polvo.", "seguridad-herramientas"),
];
