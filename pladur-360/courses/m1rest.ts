import type { LessonDef, Q } from "./types";
import { single, tf } from "./types";

const REV: Block = { t: "verify", text: "Borrador pendiente de revisión técnica: contenido didáctico general. Debe ser revisado por un profesional con experiencia y contrastado con la documentación del fabricante y la normativa vigente antes de comercializarse." } as any;
type Block = import("./types").Block;

export const m1l2: LessonDef = {
  slug: "como-funciona-un-tabique",
  title: "Cómo funciona un tabique",
  durationMin: 12,
  animation: "tabique",
  objectives: ["Explicar cómo se reparten las funciones entre estructura y placas.", "Describir las capas de un tabique en sección.", "Entender que un tabique no es un elemento estructural del edificio.", "Reconocer por qué el montaje se hace por fases."],
  content: [
    { t: "h", text: "El principio: estructura + placas trabajando juntas" },
    { t: "p", text: "Un tabique PYL es una pared ligera formada por una estructura de perfiles metálicos y placas atornilladas en sus dos caras. La estructura aporta la forma y la rigidez; las placas, al atornillarse a los montantes, arriostran el conjunto y forman las superficies. Por eso se habla de un sistema: la pared funciona cuando todas las piezas están en su sitio." },
    { t: "h", text: "Las capas, de una cara a otra" },
    { t: "ul", items: ["Acabado de la primera cara (juntas tratadas y pintura u otro revestimiento).", "Placa(s) de la primera cara, atornilladas a los montantes.", "Cámara: entre los perfiles, con aislamiento cuando el sistema lo indica.", "Placa(s) de la segunda cara.", "Acabado de la segunda cara."] },
    { t: "diagram", key: "seccion-tabique", caption: "Capas de un tabique en sección." },
    { t: "h", text: "Alzado: cómo se ve la estructura de frente" },
    { t: "p", text: "Visto de frente (sin placas), el canal inferior y el superior recorren el trazado y los montantes se colocan a intervalos regulares dentro de ellos. La distancia entre montantes la define el sistema elegido, no la intuición del instalador." },
    { t: "diagram", key: "alzado-estructura", caption: "Alzado esquemático de la estructura: canales y montantes. La separación real la fija el sistema." },
    { t: "h", text: "Qué NO hace un tabique" },
    { t: "p", text: "Un tabique PYL es una partición interior: divide espacios, pero no soporta las cargas del edificio. Tampoco se debe cargar con cualquier peso: las cargas colgadas (estanterías, muebles, televisores) requieren refuerzos y fijaciones previstos en el sistema. Lo veremos en el módulo 7." },
    { t: "h", text: "Montaje por fases" },
    { t: "p", text: "El orden importa: primero replanteo, luego canales, montantes, instalaciones y aislamiento; después la primera cara de placas; a continuación la segunda cara; y por último el tratamiento de juntas y acabado. Si cierras una cara antes de tiempo, no puedes comprobar lo que hay dentro." },
    { t: "warn", text: "Las separaciones entre montantes, el número de capas de placa y las distancias entre tornillos no son universales: salen de la ficha del sistema." },
    REV,
  ],
  glossary: [
    { term: "Partición interior", def: "Elemento que divide espacios dentro de un edificio sin función estructural general." },
    { term: "Cámara", def: "Espacio entre las dos caras del tabique, donde van los montantes y el aislamiento." },
    { term: "Arriostrar", def: "Dar rigidez a un conjunto uniendo sus piezas para que no se deformen." },
    { term: "Capa", def: "Cada placa superpuesta en una cara. Un tabique puede llevar una o más capas por cara, según el sistema." },
    { term: "Paramento", def: "Cada una de las superficies de un muro, suelo o techo contra la que se trabaja." },
  ],
  activity: { title: "Actividad: ordena el montaje", instructions: "Ordena las fases de montaje de un tabique.", questions: [{
    id: "a1", type: "order", prompt: "Ordena las fases del montaje de un tabique.",
    payload: { items: [{ id: "f4", text: "Colocar las placas de la primera cara" }, { id: "f1", text: "Replanteo" }, { id: "f6", text: "Tratamiento de juntas" }, { id: "f3", text: "Montantes, instalaciones y aislamiento" }, { id: "f5", text: "Colocar las placas de la segunda cara" }, { id: "f2", text: "Canales" }] },
    answer: { order: ["f1", "f2", "f3", "f4", "f5", "f6"] },
    explanation: "Replanteo → canales → montantes, instalaciones y aislamiento → primera cara → segunda cara → juntas.",
  }] },
  quiz: [
    single("¿Qué aportan las placas al conjunto una vez atornilladas a los montantes?", ["Nada, solo estética", "Forman las superficies y arriostran el conjunto", "Sustituyen a los canales", "Eliminan la necesidad de tornillos"], 1, "Las placas, unidas a los perfiles, forman las caras y contribuyen a la rigidez del sistema.", "funcionamiento"),
    tf("Un tabique PYL soporta las cargas estructurales del edificio.", false, "Es una partición interior: no tiene función estructural general.", "funcionamiento"),
    single("¿Quién define la distancia entre montantes?", ["El instalador por experiencia", "La documentación del sistema elegido", "Siempre la misma en todos los sistemas", "El color de la placa"], 1, "Los parámetros salen de la ficha técnica del sistema.", "sistema-tecnico"),
    single("¿Por qué no se cierra la segunda cara antes de terminar las instalaciones y el aislamiento?", ["Porque la placa se estropea", "Porque después ya no se puede comprobar ni colocar lo que va en la cámara", "Porque no hay tornillos", "No hay motivo"], 1, "La cámara debe quedar terminada antes de cerrarla.", "fases"),
    single("En el alzado de la estructura, los canales:", ["Van arriba y abajo y alojan los montantes", "Sustituyen a las placas", "Van siempre en vertical", "Solo se usan en techos"], 0, "Los canales (superior e inferior) recorren el trazado y los montantes se insertan en ellos.", "perfileria"),
  ],
};

export const m1l3: LessonDef = {
  slug: "tipos-de-placas-y-aplicaciones",
  title: "Tipos de placas y aplicaciones",
  durationMin: 12,
  objectives: ["Distinguir los grandes tipos de placa y para qué se usan.", "Saber que la designación técnica está en la norma y la ficha del fabricante.", "No fiarse únicamente del color de la placa.", "Elegir el tipo de placa según la necesidad del local."],
  content: [
    { t: "h", text: "No todas las placas son iguales" },
    { t: "p", text: "Aunque a simple vista parezcan iguales, las placas de yeso laminado se fabrican con distintas prestaciones. La norma europea de placas (UNE-EN 520) las clasifica con letras según sus características. Los fabricantes comercializan cada tipo con sus propios nombres y colores comerciales." },
    { t: "h", text: "Los tipos más habituales" },
    { t: "ul", items: ["Placa estándar (tipo A): uso general en interiores secos.", "Placa con absorción de agua reducida (tipo H): para locales con humedad, como baños y cocinas, siempre dentro del sistema y las condiciones que indique el fabricante. «Reducida» no significa impermeable.", "Placa con cohesión del núcleo a alta temperatura (tipo F): usada en sistemas con exigencias de resistencia al fuego.", "Placa de densidad controlada (tipo D): empleada, por ejemplo, para mejorar prestaciones acústicas o mecánicas.", "Otros tipos: de dureza superficial elevada (I), de resistencia mejorada (R)... Un mismo producto comercial puede combinar varias designaciones."] },
    { t: "verify", text: "Las designaciones, definiciones y exigencias exactas deben consultarse en la norma UNE-EN 520 vigente y en la ficha del fabricante; aquí se resumen solo con fines didácticos." },
    { t: "h", text: "El color no es una norma" },
    { t: "p", text: "Cada fabricante usa sus colores. Dos placas del mismo color de distintos fabricantes pueden ser tipos diferentes. Para identificar una placa hay que leer su marcado, la etiqueta del palé y la ficha técnica." },
    { t: "h", text: "Bordes" },
    { t: "p", text: "El borde longitudinal de la placa puede ser recto o afinado. El borde afinado deja un pequeño rebaje para alojar la cinta y la pasta en el tratamiento de juntas sin crear un abultamiento." },
    { t: "h", text: "Cómo elegir" },
    { t: "p", text: "La elección parte de la necesidad (¿hay humedad?, ¿hay requisito de fuego?, ¿y de aislamiento acústico?) y se concreta en un sistema documentado. Nunca se sustituye una placa de un sistema por otra de distinto tipo sin autorización del técnico." },
    REV,
  ],
  glossary: [
    { term: "UNE-EN 520", def: "Norma europea (con versión UNE) que define las placas de yeso laminado y sus clasificaciones." },
    { term: "Placa tipo A", def: "Placa estándar para uso general." }, { term: "Placa tipo H", def: "Placa con absorción de agua reducida, para locales con humedad." },
    { term: "Placa tipo F", def: "Placa con cohesión del núcleo a alta temperatura, usada en sistemas resistentes al fuego." },
    { term: "Borde afinado", def: "Borde longitudinal con rebaje que facilita el tratamiento de juntas." },
  ],
  activity: { title: "Actividad: elige la placa", instructions: "Relaciona cada necesidad con el tipo de placa adecuado.", questions: [{
    id: "a1", type: "match", prompt: "Relaciona cada necesidad con el tipo de placa.",
    payload: { left: [{ id: "l1", text: "Local seco de uso general" }, { id: "l2", text: "Baño o cocina (humedad)" }, { id: "l3", text: "Sistema con requisito de resistencia al fuego" }], right: [{ id: "r1", text: "Tipo F (o la que indique el sistema)" }, { id: "r2", text: "Tipo A (estándar)" }, { id: "r3", text: "Tipo H (absorción de agua reducida)" }] },
    answer: { pairs: { l1: "r2", l2: "r3", l3: "r1" } }, explanation: "A para uso general, H para humedad, F para exigencias de fuego, siempre según el sistema documentado." }] },
  quiz: [
    single("¿Qué norma europea clasifica las placas de yeso laminado?", ["UNE-EN 520", "UNE 1000", "EN 2020", "Ninguna"], 0, "La UNE-EN 520 define las placas y sus tipos.", "norma"),
    tf("Una placa de tipo H es impermeable.", false, "Tiene la absorción de agua reducida, pero no es impermeable.", "humedad"),
    single("Para un baño con humedad, ¿qué tipo de placa se usa normalmente?", ["Tipo A", "Tipo H", "Cualquiera", "Ninguna"], 1, "El tipo H, siempre dentro del sistema indicado por el fabricante.", "humedad"),
    tf("Puedo identificar el tipo de placa solo por su color.", false, "Los colores son comerciales y cambian de fabricante a fabricante.", "identificacion"),
    single("El borde afinado sirve para:", ["Cortar mejor", "Alojar cinta y pasta sin abultamiento en la junta", "Aumentar la resistencia", "Hacerla impermeable"], 1, "Deja un rebaje para el tratamiento de juntas.", "bordes"),
  ],
};

export const m1l4: LessonDef = {
  slug: "componentes-de-un-sistema",
  title: "Componentes de un sistema",
  durationMin: 12,
  animation: "tabique",
  objectives: ["Nombrar los componentes de un sistema completo.", "Conocer los accesorios habituales.", "Saber que los componentes se eligen del mismo sistema.", "Reconocer cada pieza en un esquema."],
  content: [
    { t: "h", text: "Visión de conjunto" },
    { t: "p", text: "Un sistema PYL no se compone solo de lo que se ve en la sección. Alrededor hay una lista completa de componentes que debe figurar en la documentación del sistema." },
    { t: "ul", items: ["Placas de yeso laminado.", "Canales y montantes (perfilería de acero galvanizado).", "Aislamiento (cuando corresponde).", "Tornillos autoperforantes para unir placa y perfil.", "Anclajes y fijaciones al soporte (suelo, techo, paredes).", "Banda estanca o acústica bajo los canales, si el sistema la prevé.", "Cinta de juntas y pasta de juntas.", "Esquineros y accesorios de remate."] },
    { t: "diagram", key: "componentes", caption: "Componentes de un tabique sobre planta y sección." },
    { t: "h", text: "Compatibilidad" },
    { t: "p", text: "Los componentes están pensados para trabajar juntos: una placa de un sistema atornillada con un tornillo inadecuado, o un perfil de otra serie, puede dar un montaje que parece correcto y no cumple. La regla: usar los componentes que indica la documentación del sistema." },
    { t: "warn", text: "Antes de montar, comprueba en la ficha del sistema la lista de componentes y su referencia. Si falta alguno, no lo sustituyas «por uno parecido»." },
    REV,
  ],
  glossary: [
    { term: "Banda estanca / acústica", def: "Banda elástica que se pega bajo el canal para mejorar la estanqueidad y reducir la transmisión de vibraciones." },
    { term: "Esquinero", def: "Perfil que protege y define las esquinas salientes tras el tratamiento de juntas." },
    { term: "Anclaje", def: "Fijación adecuada al soporte para sujetar el canal al suelo, techo o pared." },
    { term: "Acabado", def: "Capa final de la superficie (pasta fina, pintura, etc.)." },
  ],
  activity: { title: "Actividad: lista de materiales", instructions: "Selecciona la lista ordenada de pasos de preparación del material.", questions: [{
    id: "a1", type: "single", prompt: "Antes de montar un tabique, ¿qué haces con la lista de componentes?",
    payload: { options: [{ id: "a", text: "La ignoro y uso lo que haya en obra" }, { id: "b", text: "Compruebo que dispongo de todos los componentes que indica la documentación del sistema" }, { id: "c", text: "Cambio lo que no tenga por algo parecido" }] },
    answer: { id: "b" }, explanation: "Se verifica que están todos los componentes del sistema antes de empezar." }] },
  quiz: [
    single("¿Qué pieza fija la placa al perfil?", ["El anclaje", "El tornillo autoperforante", "La cinta", "La banda acústica"], 1, "El tornillo autoperforante une placa y perfil.", "fijaciones"),
    single("¿Para qué sirve la cinta de juntas?", ["Unir los canales", "Reforzar la unión entre placas en las juntas", "Aislar del calor", "Cortar placas"], 1, "Forma parte del tratamiento de juntas.", "juntas"),
    tf("Es válido mezclar componentes de distintos sistemas si «parecen» compatibles.", false, "Las prestaciones solo se garantizan con los componentes del sistema.", "sistema-tecnico"),
    single("El anclaje sirve para:", ["Fijar el canal al soporte", "Cerrar juntas", "Cortar placa", "Aislar"], 0, "Los anclajes fijan la perfilería al soporte.", "fijaciones"),
    single("La banda bajo el canal, si el sistema la prevé, ayuda a:", ["Acelerar el montaje", "Mejorar estanqueidad y reducir la transmisión de vibraciones", "Sustituir a los montantes", "Sustituir al aislamiento"], 1, "Es una banda elástica estanca/acústica.", "componentes"),
  ],
};

export const m1l5: LessonDef = {
  slug: "seguridad-y-preparacion-de-obra",
  title: "Seguridad y preparación de obra",
  durationMin: 14,
  objectives: ["Identificar los riesgos principales de trabajar con PYL.", "Conocer los equipos de protección individual básicos.", "Manipular y almacenar las placas de forma segura.", "Prepararse para trabajar en altura con medios adecuados.", "Revisar el estado de la obra antes de empezar."],
  content: [
    { t: "h", text: "Riesgos principales" },
    { t: "ul", items: ["Manipulación manual de cargas: las placas son pesadas y voluminosas.", "Cortes: cúter, tijeras de chapa y bordes de los perfiles.", "Polvo: al cortar y, sobre todo, al lijar la pasta.", "Herramientas eléctricas: atornilladoras, taladros, lijadoras.", "Trabajo en altura: techos, andamios, torres y plataformas.", "Caídas al mismo nivel: materiales, restos y cables por el suelo."] },
    { t: "h", text: "Equipos de protección individual (EPI)" },
    { t: "p", text: "Los EPI concretos los determina la evaluación de riesgos de la obra. Como mínimo, piensa en protección ocular, guantes adecuados, calzado de seguridad y protección respiratoria frente al polvo cuando lijes o cortes. Un EPI inadecuado o mal ajustado no protege." },
    { t: "h", text: "Manipulación y almacenaje de placas" },
    { t: "ul", items: ["Transporta las placas de canto y entre dos personas o con medios auxiliares.", "Almacénalas planas, sobre soportes que eviten la deformación y protegidas de la humedad.", "No las apoyes sobre una pared de canto sin sujeción: pueden caer.", "Respeta los límites de carga del forjado donde las acopies."] },
    { t: "h", text: "Polvo y herramientas" },
    { t: "p", text: "El polvo del lijado es molesto e irritante. Ventila, usa lijadoras con aspiración cuando sea posible y protección respiratoria. Desconecta las herramientas antes de cambiar puntas o discos y revisa cables y protecciones." },
    { t: "h", text: "Trabajo en altura" },
    { t: "warn", text: "Para trabajar en techos usa plataformas, torres o andamios adecuados, montados según las instrucciones del fabricante y con las protecciones colectivas que exija la obra. No subas a sillas, cajas ni escaleras improvisadas." },
    { t: "h", text: "Preparación de la obra" },
    { t: "ul", items: ["Revisa el estado del soporte (suelo, techo, paredes): limpio, firme y sin humedades.", "Confirma el replanteo y las cotas con el proyecto o la dirección de obra.", "Consulta las instalaciones previstas (eléctricas, fontanería) para no perforarlas.", "Mantén el orden y la limpieza: la mayor parte de los accidentes ocurren por tropiezos.", "Señaliza las zonas de trabajo y acopio."] },
    { t: "verify", text: "Marco normativo a verificar por el revisor técnico: Ley 31/1995 de Prevención de Riesgos Laborales y RD 1627/1997 (seguridad y salud en obras de construcción), además del plan de seguridad y salud y las normas de la empresa." },
    REV,
  ],
  glossary: [
    { term: "EPI", def: "Equipo de protección individual: gafas, guantes, calzado, mascarilla, etc." },
    { term: "Evaluación de riesgos", def: "Análisis que identifica los peligros de la tarea y las medidas preventivas." },
    { term: "Protección colectiva", def: "Medida que protege a varios trabajadores a la vez, como barandillas o redes." },
    { term: "Manipulación manual de cargas", def: "Levantar, sujetar o transportar cargas con el esfuerzo físico del trabajador." },
    { term: "Plan de seguridad y salud", def: "Documento de la obra que desarrolla las medidas preventivas." },
  ],
  activity: { title: "Actividad: detecta el riesgo", instructions: "Relaciona cada situación con la medida preventiva adecuada.", questions: [{
    id: "a1", type: "match", prompt: "Relaciona cada situación con la medida preventiva.",
    payload: { left: [{ id: "l1", text: "Lijar la pasta de juntas" }, { id: "l2", text: "Colocar un techo" }, { id: "l3", text: "Mover placas" }, { id: "l4", text: "Cambiar la punta de la atornilladora" }], right: [{ id: "r1", text: "Desconectar la herramienta" }, { id: "r2", text: "Protección respiratoria y ventilación" }, { id: "r3", text: "Transportar de canto, entre dos personas o con medios auxiliares" }, { id: "r4", text: "Plataforma o torre adecuada" }] },
    answer: { pairs: { l1: "r2", l2: "r4", l3: "r3", l4: "r1" } }, explanation: "Cada riesgo tiene su medida: polvo→respiración, altura→plataforma, carga→transporte seguro, herramienta→desconectar." }] },
  quiz: [
    single("Para trabajar en un techo, lo correcto es:", ["Subirse a una caja", "Usar una plataforma o torre adecuada", "Subirse a una silla", "Trabajar apoyado en la pared"], 1, "Se emplean medios de acceso diseñados para trabajar en altura.", "altura"),
    tf("El polvo del lijado de la pasta es inofensivo y no requiere protección.", false, "Es irritante: hay que ventilar y proteger las vías respiratorias.", "polvo"),
    single("Las placas se transportan preferentemente:", ["Planas y por una sola persona", "De canto y entre dos personas o con medios auxiliares", "Arrastrándolas", "Sobre la cabeza"], 1, "Son voluminosas y pesadas.", "manipulacion"),
    single("¿Quién determina los EPI concretos de una tarea?", ["Lo que haya en la furgoneta", "La evaluación de riesgos de la obra", "El color del casco", "Nadie"], 1, "Se deducen de la evaluación de riesgos.", "epi"),
    tf("Antes de empezar hay que revisar que el soporte esté limpio, firme y sin humedades.", true, "Es parte de la preparación de obra.", "preparacion"),
  ],
};

export const m1FinalExam: Q[] = [
  single("¿Qué es el sistema PYL?", ["Una pintura", "Un sistema constructivo en seco con placas de yeso laminado y perfilería", "Un tipo de ladrillo", "Una herramienta eléctrica"], 1, "Es un sistema de componentes: placas, perfilería, aislamiento, fijaciones y juntas.", "que-es-pyl"),
  single("El perfil en C que se coloca en vertical es:", ["Canal", "Montante", "Esquinero", "Cinta"], 1, "El montante es el perfil en C vertical.", "perfileria"),
  tf("El aislamiento es siempre obligatorio en todos los sistemas.", false, "Depende del sistema y de lo que se quiera conseguir.", "aislamiento"),
  single("¿Qué familia de sistemas lleva placa solo por una cara y se coloca contra un muro?", ["Tabique", "Trasdosado", "Techo", "Foseado"], 1, "Es el trasdosado.", "familias"),
  { type: "order", prompt: "Ordena las fases de montaje de un tabique.", payload: { items: [{ id: "f3", text: "Montantes, instalaciones y aislamiento" }, { id: "f1", text: "Replanteo" }, { id: "f5", text: "Segunda cara de placas" }, { id: "f2", text: "Canales" }, { id: "f4", text: "Primera cara de placas" }, { id: "f6", text: "Tratamiento de juntas" }] }, answer: { order: ["f1", "f2", "f3", "f4", "f5", "f6"] }, explanation: "Replanteo, canales, montantes y aislamiento, primera cara, segunda cara, juntas.", topic: "fases" },
  single("¿Qué norma europea clasifica las placas?", ["UNE-EN 520", "UNE 100", "No existe", "UNE-EN 9999"], 0, "La UNE-EN 520.", "norma"),
  tf("Una placa tipo H es impermeable.", false, "Tiene absorción de agua reducida, no es impermeable.", "humedad"),
  tf("Para identificar una placa basta con fijarse en su color.", false, "Cada fabricante usa sus colores.", "identificacion"),
  single("Para fijar la placa al perfil se usa:", ["Cinta", "Tornillo autoperforante", "Pasta", "Banda"], 1, "Tornillo autoperforante para placa.", "fijaciones"),
  { type: "numeric", prompt: "Una pared de 4 m de longitud y 2,5 m de altura se reviste por las dos caras con una capa de placa. ¿Cuántos m² netos de placa se necesitan en total (sin huecos ni desperdicio)?", payload: { unit: "m²" }, answer: { value: 20, tolerance: 0.01 }, explanation: "4 × 2,5 = 10 m² por cara × 2 caras = 20 m².", topic: "calculo" },
  single("Para trabajar en altura en un techo se debe usar:", ["Una silla", "Una caja", "Una plataforma o torre adecuada", "Nada especial"], 2, "Medios de acceso adecuados y protecciones colectivas.", "altura"),
  tf("Las prestaciones de un sistema se garantizan aunque se cambien placas o separaciones de montantes.", false, "Solo se garantizan con los componentes y parámetros del sistema documentado.", "sistema-tecnico"),
  { type: "case", prompt: "Caso práctico: vas a lijar la pasta de juntas de una habitación cerrada sin ventilación. ¿Qué haces?", payload: { options: [{ id: "a", text: "Lijo sin protección: es poco rato" }, { id: "b", text: "Ventilo, uso protección respiratoria y, si puedo, lijadora con aspiración" }, { id: "c", text: "Cierro la puerta para que no salga el polvo" }, { id: "d", text: "Pido a otro que lije" }] }, answer: { id: "b" }, explanation: "El polvo es un riesgo: ventilación y protección respiratoria.", topic: "polvo" },
  { type: "identify", prompt: "En el esquema, el elemento resaltado es:", payload: { diagram: "seccion-tabique-highlight-aislamiento", options: [{ id: "a", text: "Una placa" }, { id: "b", text: "Un montante" }, { id: "c", text: "El aislamiento" }, { id: "d", text: "Cinta de juntas" }] }, answer: { id: "c" }, explanation: "El relleno de la cámara es el aislamiento.", topic: "aislamiento" },
  { type: "match", prompt: "Relaciona cada tipo de placa con su uso.", payload: { left: [{ id: "l1", text: "Tipo A" }, { id: "l2", text: "Tipo H" }, { id: "l3", text: "Tipo F" }], right: [{ id: "r1", text: "Sistemas con exigencia de resistencia al fuego" }, { id: "r2", text: "Uso general en interiores secos" }, { id: "r3", text: "Locales con humedad" }] }, answer: { pairs: { l1: "r2", l2: "r3", l3: "r1" } }, explanation: "A general, H humedad, F fuego.", topic: "tipos-placas" },
];
