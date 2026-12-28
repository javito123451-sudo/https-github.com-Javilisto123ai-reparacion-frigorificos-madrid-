import type { LessonDef, Q } from "./types";
import { single, tf } from "./types";
import { REV, match, order, act } from "./m2";

/**
 * MÓDULO 4 · Trasdosados.
 * Contenido didáctico GENERAL. Sin valores técnicos (espesores, separaciones, resistencias térmicas, índices acústicos):
 * salen siempre de la documentación del sistema, del proyecto y de la normativa aplicable.
 */
const SIS = "Las cifras concretas se toman siempre de la documentación del sistema elegido, del proyecto y de la normativa aplicable; este curso no fija valores.";

export const m4l1: LessonDef = {
  slug: "trasdosado-directo", title: "Trasdosado directo", durationMin: 12,
  objectives: ["Explicar qué es un trasdosado y para qué se usa.", "Describir el trasdosado directo (placa pegada con pasta de agarre).", "Saber cuándo es adecuado y cuándo no.", "Reconocer las condiciones que debe cumplir el soporte."],
  content: [
    { t: "h", text: "Revestir una pared existente" },
    { t: "p", text: "Un trasdosado es un revestimiento de placa de yeso laminado (PYL) que se coloca delante de un muro existente para mejorar su acabado, ocultar instalaciones o aumentar sus prestaciones. Se distingue del tabique en que no es un elemento independiente: se apoya en la pared que reviste." },
    { t: "h", text: "Cómo funciona el trasdosado directo" },
    { t: "p", text: "En el trasdosado directo la placa se pega al muro mediante pasta de agarre aplicada en puntos o tiras. No lleva perfilería metálica. Es la solución más sencilla y ocupa poco espacio." },
    { t: "ul", items: ["Se aplica la pasta de agarre sobre la cara posterior de la placa o sobre el soporte, según indique el fabricante.", "La placa se presenta, se presiona y se nivela con una regla hasta alinearla con las referencias.", "Se deja el espacio que el sistema indique al suelo y al techo.", "Hay que respetar el tiempo de trabajo y de fraguado de la pasta."] },
    { t: "h", text: "Cuándo no es adecuado" },
    { t: "ul", items: ["Muros muy irregulares, descolgados o con grandes desplomes.", "Soportes húmedos, con eflorescencias o con problemas de humedad no resueltos.", "Soportes pulverulentos, pintados con productos que impidan la adherencia o con restos que no agarren.", "Cuando el proyecto exige cámara para instalaciones o aislamiento."] },
    { t: "warn", text: "Un soporte con humedad activa no se trasdosa: primero se encuentra y se resuelve el origen. La placa por sí sola no arregla una humedad." },
    { t: "note", text: SIS },
    REV,
  ],
  glossary: [
    { term: "Trasdosado", def: "Revestimiento de PYL colocado delante de un muro existente." },
    { term: "Pasta de agarre", def: "Producto a base de yeso que adhiere la placa al soporte." },
    { term: "Soporte", def: "Muro o paramento sobre el que se trabaja." },
    { term: "Desplome", def: "Desviación de la vertical de un paramento." },
    { term: "Eflorescencia", def: "Depósito de sales en la superficie, indicio de humedad." },
  ],
  activity: act("Actividad: ¿directo o no?", "Relaciona cada situación con la decisión adecuada.", match("Relaciona cada situación con la decisión adecuada.", [["Muro plano y seco", "El trasdosado directo es adecuado"], ["Muro muy irregular", "Mejor otra solución (autoportante)"], ["Humedad activa", "Resolver primero su origen"], ["Soporte pulverulento", "Preparar el soporte antes"]], "trasdosado-directo", "El directo exige un soporte sano y poco irregular.")),
  quiz: [
    single("Un trasdosado directo se fija al muro con:", ["Pasta de agarre", "Montantes", "Clavos", "Tacos largos"], 0, "No lleva perfilería.", "trasdosado-directo"),
    tf("El trasdosado directo sirve para corregir cualquier humedad.", false, "La humedad se resuelve en su origen antes de trasdosar.", "trasdosado-directo"),
    single("¿Cuándo no es adecuado el directo?", ["Muro muy irregular", "Muro plano y seco", "Muro limpio", "Muro firme"], 0, "Hace falta otra solución.", "trasdosado-directo"),
    single("La pasta de agarre debe aplicarse respetando:", ["Su tiempo de trabajo", "El color", "La moda", "Nada"], 0, "Tiene un tiempo de uso limitado.", "trasdosado-directo"),
    single("Las cifras de aplicación se toman de:", ["La documentación del sistema", "Este curso", "La costumbre", "El vecino"], 0, "Este curso no fija valores.", "trasdosado-directo"),
  ],
};

export const m4l2: LessonDef = {
  slug: "trasdosado-autoportante", title: "Trasdosado autoportante", durationMin: 12,
  objectives: ["Describir el trasdosado autoportante y su estructura.", "Distinguir los elementos que lo componen.", "Entender las ventajas frente al directo.", "Conocer los puntos de fijación a la obra."],
  content: [
    { t: "h", text: "Una estructura propia delante del muro" },
    { t: "p", text: "El trasdosado autoportante lleva una estructura metálica propia (canales y montantes) separada del muro, sobre la que se atornillan las placas. La cámara resultante permite alojar instalaciones y aislamiento." },
    { t: "h", text: "Componentes" },
    { t: "ul", items: ["Canales superior e inferior, fijados a techo y suelo.", "Montantes verticales, con la modulación que indique el sistema.", "Elementos de arriostramiento o fijación al muro (según el sistema) para dar estabilidad.", "Aislamiento en la cámara cuando proceda.", "Placas atornilladas a la estructura, con juntas trabadas."] },
    { t: "h", text: "Ventajas" },
    { t: "ul", items: ["Corrige muros irregulares, porque la estructura se alinea con sus propias referencias.", "Permite pasar instalaciones por la cámara.", "Admite aislamiento térmico y acústico.", "Evita problemas de adherencia al soporte."] },
    { t: "h", text: "Puntos de atención" },
    { t: "ul", items: ["Se pierde algo más de espacio útil que con el directo.", "La unión al muro, si el sistema la prevé, debe ser compatible con el soporte.", "Los montantes se aploman y se revisan antes de cerrar."] },
    { t: "note", text: SIS },
    REV,
  ],
  glossary: [
    { term: "Autoportante", def: "Trasdosado con estructura propia que no depende del muro para mantenerse en pie." },
    { term: "Cámara", def: "Espacio entre el muro y la placa." },
    { term: "Arriostramiento", def: "Elemento que da estabilidad lateral a la estructura." },
    { term: "Modulación", def: "Separación entre montantes definida por el sistema." },
    { term: "Instalaciones", def: "Tuberías y cables alojados en la cámara." },
  ],
  activity: act("Actividad: ordena el montaje", "Ordena los pasos de un trasdosado autoportante.", order("Ordena el montaje de un trasdosado autoportante.", ["Replantear la línea del trasdosado", "Fijar canales a suelo y techo", "Colocar y aplomar los montantes", "Alojar instalaciones y aislamiento", "Cerrar con placas y tratar juntas"], "trasdosado-autoportante", "Replanteo, canales, montantes, cámara y cierre.")),
  quiz: [
    single("El trasdosado autoportante lleva:", ["Estructura metálica propia", "Solo pasta", "Solo tornillos al muro", "Ladrillo"], 0, "Canales y montantes.", "trasdosado-autoportante"),
    single("Una ventaja frente al directo es:", ["Corrige muros irregulares", "Ocupa menos", "No necesita placas", "No lleva tornillos"], 0, "La estructura propia se alinea sola.", "trasdosado-autoportante"),
    tf("En la cámara no se puede alojar aislamiento.", false, "Es uno de sus usos.", "trasdosado-autoportante"),
    single("Antes de cerrar con placas se revisa:", ["La estructura aplomada", "El color", "La cinta", "Nada"], 0, "Para corregir a tiempo.", "trasdosado-autoportante"),
    single("La modulación entre montantes la define:", ["El sistema", "El azar", "Una regla universal", "El color"], 0, "Depende del sistema.", "trasdosado-autoportante"),
  ],
};

export const m4l3: LessonDef = {
  slug: "paredes-irregulares", title: "Paredes irregulares", durationMin: 11,
  objectives: ["Identificar los defectos habituales de un muro existente.", "Medir y comprobar el estado del soporte antes de elegir solución.", "Elegir entre directo y autoportante según las irregularidades.", "Tratar desplomes, huecos y zonas deterioradas."],
  content: [
    { t: "h", text: "Mirar antes de decidir" },
    { t: "p", text: "En obra de rehabilitación los muros rara vez están planos y a plomo. Conocer su estado determina qué trasdosado conviene y cuánto espacio hay que reservar." },
    { t: "h", text: "Qué se comprueba" },
    { t: "ul", items: ["Planeidad: con regla larga o láser, en varias posiciones y alturas.", "Verticalidad: con plomada, nivel o láser.", "Estado del soporte: firmeza, humedad, desconchados, restos de revestimientos.", "Presencia de instalaciones empotradas, pilares, resaltes o rehundidos."] },
    { t: "h", text: "Elegir la solución" },
    { t: "ul", items: ["Irregularidades pequeñas y soporte sano: el directo puede servir si el sistema lo admite.", "Irregularidades notables, desplomes o necesidad de cámara: autoportante.", "Soporte dañado o con humedad: primero reparar o tratar según el origen del problema."] },
    { t: "p", text: "Las tolerancias admisibles y los límites de cada solución los fija la documentación del sistema; el instalador comprueba que el soporte entra dentro de ellos antes de empezar." },
    { t: "warn", text: "Un soporte con humedad, moho o sales se trata antes de trasdosar. No se tapa un problema para ocultarlo." },
    { t: "note", text: SIS },
    REV,
  ],
  glossary: [
    { term: "Planeidad", def: "Grado en que una superficie es plana." },
    { term: "Verticalidad", def: "Grado en que una pared está a plomo." },
    { term: "Rehundido", def: "Zona hundida respecto al plano del muro." },
    { term: "Rehabilitación", def: "Obra sobre un edificio existente." },
    { term: "Tolerancia", def: "Desviación admisible respecto a lo ideal." },
  ],
  activity: act("Actividad: ordena la inspección", "Ordena los pasos antes de elegir trasdosado.", order("Ordena la inspección del muro.", ["Comprobar el estado y la humedad del soporte", "Medir planeidad y verticalidad", "Localizar instalaciones y resaltes", "Elegir la solución de trasdosado"], "paredes-irregulares", "Se inspecciona antes de decidir.")),
  quiz: [
    single("Para elegir el tipo de trasdosado primero hay que:", ["Inspeccionar el muro", "Comprar placas", "Pintar", "Atornillar"], 0, "El estado del soporte condiciona la solución.", "paredes-irregulares"),
    single("Con desplomes notables suele convenir:", ["Autoportante", "Directo siempre", "No hacer nada", "Solo pasta"], 0, "La estructura propia corrige.", "paredes-irregulares"),
    tf("Se puede trasdosar sobre una pared con moho sin tratar el origen.", false, "Primero se resuelve la causa.", "paredes-irregulares"),
    single("La planeidad se comprueba con:", ["Regla larga o láser", "Cinta de juntas", "Escofina", "Granete"], 0, "En varias posiciones.", "paredes-irregulares"),
    single("Las tolerancias admisibles se toman de:", ["La documentación del sistema", "Este curso", "La costumbre", "Una regla única"], 0, "No hay valores universales.", "paredes-irregulares"),
  ],
};

export const m4l4: LessonDef = {
  slug: "aislamiento-termico", title: "Aislamiento térmico", durationMin: 11,
  objectives: ["Explicar para qué sirve el aislamiento térmico en un trasdosado.", "Entender la continuidad del aislamiento y los puentes térmicos.", "Colocar el material sin huecos ni compresiones.", "Conocer el papel de la barrera de vapor, cuando proceda."],
  content: [
    { t: "h", text: "Reducir pérdidas de calor" },
    { t: "p", text: "Un trasdosado con aislamiento en la cámara mejora el comportamiento térmico de un muro, sobre todo en fachadas y medianerías. La mejora depende del material, de su espesor y de que sea continuo." },
    { t: "h", text: "Buenas prácticas" },
    { t: "ul", items: ["Colocar el aislamiento ajustado a la cámara, sin huecos ni zonas sin cubrir.", "No comprimirlo: pierde prestaciones.", "Cuidar la continuidad en encuentros con forjados, pilares y huecos.", "Mantenerlo seco y protegido hasta cerrar.", "Respetar las instrucciones del fabricante."] },
    { t: "h", text: "Puentes térmicos y humedad" },
    { t: "p", text: "Un puente térmico es una zona por donde el calor escapa con más facilidad, por ejemplo donde el aislamiento es discontinuo. En climas húmedos o en locales con mucho vapor puede formarse condensación en el interior del muro. Si el proyecto prevé barrera de vapor, se coloca según el sistema y sin roturas." },
    { t: "warn", text: "Muchos aislantes irritan piel, ojos y vías respiratorias. Usa guantes, gafas y la protección respiratoria que indique la ficha de seguridad." },
    { t: "note", text: SIS },
    REV,
  ],
  glossary: [
    { term: "Puente térmico", def: "Zona del cerramiento por la que se pierde calor con más facilidad." },
    { term: "Condensación", def: "Paso del vapor de agua a líquido al enfriarse." },
    { term: "Barrera de vapor", def: "Lámina que limita el paso del vapor de agua hacia la cámara." },
    { term: "Continuidad", def: "Ausencia de huecos o interrupciones en el aislamiento." },
    { term: "Cerramiento", def: "Elemento que separa el interior del exterior." },
  ],
  activity: act("Actividad: aislamiento bien colocado", "Relaciona cada defecto con su efecto.", match("Relaciona cada defecto con su efecto.", [["Huecos sin cubrir", "Puntos de pérdida de calor"], ["Aislante comprimido", "Pierde prestaciones"], ["Aislante mojado", "Debe protegerse y mantenerse seco"], ["Barrera de vapor rota", "Riesgo de condensación"]], "aislamiento-termico", "La continuidad es la clave.")),
  quiz: [
    single("Un puente térmico es:", ["Zona por la que escapa más calor", "Un tipo de placa", "Una herramienta", "Una cinta"], 0, "Suele aparecer donde hay discontinuidad.", "aislamiento-termico"),
    tf("Comprimir el aislamiento no afecta a sus prestaciones.", false, "Las reduce.", "aislamiento-termico"),
    single("La continuidad del aislamiento significa:", ["Sin huecos ni interrupciones", "Con huecos", "Solo en el centro", "Sin material"], 0, "Se cuida especialmente en los encuentros.", "aislamiento-termico"),
    single("La barrera de vapor, si existe, se coloca:", ["Según el sistema y sin roturas", "Con agujeros", "Al azar", "Fuera"], 0, "Se sigue la documentación.", "aislamiento-termico"),
    single("El espesor y el material los define:", ["El proyecto y la normativa", "El instalador a ojo", "Este curso", "El color"], 0, "No se improvisan.", "aislamiento-termico"),
  ],
};

export const m4l5: LessonDef = {
  slug: "aislamiento-acustico", title: "Aislamiento acústico", durationMin: 11,
  objectives: ["Distinguir aislamiento acústico y acondicionamiento acústico.", "Entender el principio masa-muelle-masa.", "Reconocer los fallos que arruinan las prestaciones acústicas.", "Saber que el resultado depende del sistema completo."],
  content: [
    { t: "h", text: "Reducir el ruido que pasa" },
    { t: "p", text: "El aislamiento acústico reduce el ruido que se transmite de un espacio a otro. No debe confundirse con el acondicionamiento, que trata cómo suena un local por dentro (reverberación)." },
    { t: "h", text: "Masa, cámara y absorbente" },
    { t: "p", text: "Un trasdosado acústico funciona como un conjunto de masa (muro y placas), cámara y material absorbente que trabaja de forma coordinada. Cada elemento es necesario: sustituir uno por otro parecido puede cambiar el resultado." },
    { t: "h", text: "Los fallos más habituales" },
    { t: "ul", items: ["Huecos o rendijas sin sellar: por ellas pasa el sonido aunque el resto esté perfecto.", "Contactos rígidos entre la estructura y el muro o el forjado cuando el sistema pide desolidarizar.", "Cajas de mecanismos enfrentadas a ambos lados sin tratamiento.", "Aislamiento mal colocado, comprimido o discontinuo.", "Cambiar materiales sin comprobar que el conjunto sigue ensayado."] },
    { t: "p", text: "Las prestaciones acústicas de un sistema se obtienen en ensayo con una configuración determinada. En obra, la ejecución cuidadosa es lo que permite acercarse a ellas." },
    { t: "note", text: SIS },
    REV,
  ],
  glossary: [
    { term: "Aislamiento acústico", def: "Reducción del ruido que pasa de un recinto a otro." },
    { term: "Acondicionamiento acústico", def: "Mejora de cómo suena un recinto por dentro." },
    { term: "Desolidarizar", def: "Evitar el contacto rígido entre elementos para que no transmitan vibración." },
    { term: "Reverberación", def: "Persistencia del sonido en un recinto tras cesar la fuente." },
    { term: "Rendija", def: "Abertura estrecha por la que se transmite el sonido." },
  ],
  activity: act("Actividad: fallos acústicos", "Relaciona cada fallo con su consecuencia.", match("Relaciona cada fallo con su consecuencia.", [["Rendijas sin sellar", "El sonido pasa por ellas"], ["Contacto rígido sin desolidarizar", "Se transmite vibración"], ["Aislante comprimido", "Pierde eficacia"], ["Sustituir un material por otro parecido", "El conjunto deja de estar ensayado"]], "aislamiento-acustico", "En acústica, el detalle ejecutado decide.")),
  quiz: [
    single("El aislamiento acústico:", ["Reduce el ruido que pasa entre recintos", "Cambia el color", "Calienta", "Pinta"], 0, "No es lo mismo que acondicionar.", "aislamiento-acustico"),
    tf("Una rendija sin sellar no afecta al resultado acústico.", false, "Por ella pasa el sonido.", "aislamiento-acustico"),
    single("Las prestaciones acústicas de un sistema:", ["Se obtienen del conjunto ensayado", "Dependen solo de la placa", "No existen", "Dependen del color"], 0, "Son del conjunto.", "aislamiento-acustico"),
    single("Desolidarizar significa:", ["Evitar contactos rígidos que transmitan vibración", "Pegar más", "Pintar", "Cortar"], 0, "Se usan bandas y soluciones del sistema.", "aislamiento-acustico"),
    single("Los valores de aislamiento exigibles los marca:", ["El proyecto y la normativa", "Este curso", "El instalador", "La moda"], 0, "No se inventan cifras.", "aislamiento-acustico"),
  ],
};

export const m4l6: LessonDef = {
  slug: "encuentros-trasdosado", title: "Encuentros y remates", durationMin: 11,
  objectives: ["Resolver los encuentros del trasdosado con suelo, techo, esquinas y huecos.", "Tratar la zona de ventanas y puertas.", "Prever el paso de instalaciones.", "Dejar la superficie lista para el tratamiento de juntas."],
  content: [
    { t: "h", text: "Los puntos delicados" },
    { t: "p", text: "Un trasdosado se juzga por sus encuentros: donde llega al suelo, al techo, a otros tabiques, a las ventanas o a las puertas. Ahí se concentran los movimientos y los errores de ejecución." },
    { t: "h", text: "Encuentros habituales" },
    { t: "ul", items: ["Suelo y techo: holgura y sellado según el sistema, sin dejar la placa apoyada si no corresponde.", "Esquinas entrantes y salientes: remates y guardavivos indicados.", "Ventanas: se cuida el jambeado o remate del hueco, evitando puentes térmicos y fisuras.", "Puertas: refuerzos y marcos según el sistema.", "Encuentros con otros tabiques o trasdosados: continuidad o juntas según el proyecto."] },
    { t: "h", text: "Instalaciones" },
    { t: "p", text: "La cámara aloja cables y tuberías. Hay que prever su paso antes de cerrar, proteger los tubos, no debilitar la estructura y mantener la continuidad del aislamiento alrededor de cajas y conductos." },
    { t: "h", text: "Antes de las juntas" },
    { t: "ul", items: ["Tornillos a ras y sin cartón roto.", "Superficie plana, sin golpes.", "Remates alineados y limpios."] },
    { t: "note", text: SIS },
    REV,
  ],
  glossary: [
    { term: "Jambeado", def: "Remate de los laterales de un hueco de ventana o puerta." },
    { term: "Holgura", def: "Espacio previsto entre la placa y el suelo o techo." },
    { term: "Esquina saliente", def: "Arista que sobresale hacia el interior del local." },
    { term: "Cámara", def: "Espacio entre el muro y la placa." },
    { term: "Sellado", def: "Cierre de una junta con material flexible." },
  ],
  activity: act("Actividad: relaciona encuentro y tratamiento", "Une cada encuentro con su cuidado principal.", match("Relaciona cada encuentro con su cuidado.", [["Suelo y techo", "Holgura y sellado según el sistema"], ["Esquina saliente", "Guardavivos o perfil de remate"], ["Ventana", "Remate del hueco sin puentes térmicos"], ["Cámara con instalaciones", "Prever el paso y mantener el aislamiento"]], "encuentros-trasdosado", "Cada encuentro tiene su detalle.")),
  quiz: [
    single("Los encuentros del trasdosado son delicados porque:", ["Concentran movimientos y errores", "Son decorativos", "No importan", "Son iguales siempre"], 0, "Ahí aparecen fisuras y fallos.", "encuentros-trasdosado"),
    tf("Las instalaciones de la cámara se improvisan después de cerrar.", false, "Se prevén antes de cerrar.", "encuentros-trasdosado"),
    single("La esquina saliente se protege con:", ["Guardavivos", "Cinta de papel solo", "Nada", "Escofina"], 0, "Protege y alinea.", "encuentros-trasdosado"),
    single("Antes del tratamiento de juntas se revisa:", ["Tornillos, planeidad y remates", "Solo el color", "Nada", "El techo del vecino"], 0, "La superficie debe estar lista.", "encuentros-trasdosado"),
    single("La holgura al suelo y al techo la indica:", ["El sistema", "El azar", "Una regla universal", "El color"], 0, "Se sigue la documentación.", "encuentros-trasdosado"),
  ],
};

export const m4FinalExam: Q[] = [
  single("Un trasdosado es:", ["Un revestimiento de PYL delante de un muro existente", "Un tabique independiente", "Una herramienta", "Una pasta"], 0, "Se apoya en el muro que reviste.", "trasdosado-directo"),
  single("El trasdosado directo se fija con:", ["Pasta de agarre", "Montantes", "Clavos", "Tacos largos"], 0, "No lleva perfilería.", "trasdosado-directo"),
  tf("El trasdosado directo corrige cualquier irregularidad.", false, "Exige un soporte poco irregular.", "trasdosado-directo"),
  single("El autoportante lleva:", ["Estructura metálica propia", "Solo pasta", "Ladrillo", "Nada"], 0, "Canales y montantes.", "trasdosado-autoportante"),
  order("Ordena el montaje de un autoportante.", ["Replantear", "Fijar canales", "Colocar y aplomar montantes", "Alojar instalaciones y aislamiento", "Cerrar con placas"], "trasdosado-autoportante", "Replanteo, canales, montantes, cámara y cierre."),
  single("Con un muro muy irregular suele convenir:", ["Autoportante", "Directo", "Nada", "Solo pintura"], 0, "La estructura propia se alinea.", "paredes-irregulares"),
  tf("Se puede trasdosar sobre moho sin tratar su origen.", false, "Antes se resuelve la causa.", "paredes-irregulares"),
  single("Un puente térmico es:", ["Zona donde escapa más calor", "Una placa", "Una cinta", "Una herramienta"], 0, "Suele deberse a discontinuidades.", "aislamiento-termico"),
  single("La continuidad del aislamiento significa:", ["Sin huecos ni interrupciones", "Con huecos", "Solo en el centro", "Sin material"], 0, "Se cuida en los encuentros.", "aislamiento-termico"),
  tf("Las rendijas sin sellar no afectan al aislamiento acústico.", false, "Por ellas pasa el sonido.", "aislamiento-acustico"),
  match("Relaciona cada fallo acústico con su consecuencia.", [["Rendijas sin sellar", "Pasa el sonido"], ["Contacto rígido", "Transmite vibración"], ["Aislante comprimido", "Pierde eficacia"], ["Sustituir materiales", "El conjunto deja de estar ensayado"]], "aislamiento-acustico", "El detalle ejecutado decide."),
  single("Las prestaciones acústicas dependen de:", ["El sistema completo ensayado", "Solo la placa", "El color", "Nada"], 0, "Son del conjunto.", "aislamiento-acustico"),
  single("La esquina saliente se protege con:", ["Guardavivos", "Nada", "Escofina", "Cinta métrica"], 0, "Protege y alinea.", "encuentros-trasdosado"),
  single("Las instalaciones de la cámara se prevén:", ["Antes de cerrar", "Después de pintar", "Nunca", "Con la obra entregada"], 0, "Después no se puede.", "encuentros-trasdosado"),
  single("Espesores, resistencias térmicas e índices acústicos se toman de:", ["La documentación del sistema, el proyecto y la normativa", "Este curso", "La costumbre", "Una regla única"], 0, "No hay valores universales.", "aislamiento-termico"),
];
