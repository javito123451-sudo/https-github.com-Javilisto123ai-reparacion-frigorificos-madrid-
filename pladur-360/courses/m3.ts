import type { LessonDef, Q } from "./types";
import { single, tf } from "./types";
import { REV, SEG, match, order, act } from "./m2";

/**
 * MÓDULO 3 · Construcción de tabiques.
 * Contenido didáctico GENERAL. Sin valores técnicos (modulaciones, separaciones, espesores, tiempos, rendimientos):
 * esos datos salen siempre de la documentación del sistema, del proyecto y de la normativa aplicable.
 */
const SIS = "Las cifras concretas se toman siempre de la documentación del sistema elegido, del proyecto y de la normativa aplicable; este curso no fija valores.";

export const m3l1: LessonDef = {
  slug: "replanteo", title: "Replanteo", durationMin: 12,
  objectives: ["Explicar qué es el replanteo y por qué se hace antes de montar.", "Trasladar una línea de tabique del plano a la obra.", "Comprobar escuadras, alineaciones y niveles de referencia.", "Detectar discrepancias entre plano y obra antes de empezar."],
  content: [
    { t: "h", text: "Del plano a la obra" },
    { t: "p", text: "El replanteo consiste en marcar sobre el suelo, el techo y los paramentos la posición exacta de cada tabique según el proyecto. Un error aquí se arrastra a todo lo demás: es el paso más barato de revisar y el más caro de corregir después." },
    { t: "h", text: "Pasos habituales" },
    { t: "ul", items: ["Revisar el plano y localizar ejes, cotas de referencia y espesor total del tabique.", "Establecer una referencia fiable (un eje, una pared existente o un nivel marcado) y medir siempre desde ella.", "Marcar en el suelo la línea del canal con cordel entizado o láser.", "Trasladar esa línea al techo con plomada o láser, comprobando que ambas coinciden.", "Marcar la posición de huecos de puertas y cruces con otros tabiques.", "Comprobar escuadras y alineaciones y revisar posibles interferencias con instalaciones y estructura."] },
    { t: "h", text: "Cuando plano y obra no coinciden" },
    { t: "p", text: "Es habitual encontrar diferencias entre el proyecto y la realidad: paredes fuera de escuadra, suelos con desnivel, pilares no previstos. Hay que detectarlas ahora y consultarlas con la dirección de obra, no resolverlas improvisando sobre la marcha." },
    { t: "note", text: SIS },
    REV,
  ],
  glossary: [
    { term: "Eje", def: "Línea de referencia a partir de la cual se miden las posiciones." },
    { term: "Cota", def: "Medida indicada en un plano." },
    { term: "Escuadra", def: "Ángulo recto entre dos líneas o paramentos." },
    { term: "Referencia", def: "Punto o línea fiable desde el que se mide todo lo demás." },
    { term: "Interferencia", def: "Elemento (instalación, estructura) que choca con lo previsto." },
  ],
  activity: act("Actividad: ordena el replanteo", "Ordena los pasos del replanteo de un tabique.", order("Ordena el replanteo de un tabique.", ["Revisar el plano y fijar la referencia", "Marcar la línea del canal en el suelo", "Trasladar la línea al techo con plomada o láser", "Marcar huecos y cruces", "Comprobar escuadras y posibles interferencias"], "replanteo", "Primero la referencia, luego suelo, techo, huecos y comprobaciones.")),
  quiz: [
    single("¿Cuándo es más barato corregir un error de posición del tabique?", ["En el replanteo", "Al pintar", "Al entregar la obra", "Nunca se corrige"], 0, "El replanteo es el paso más barato de revisar.", "replanteo"),
    single("Para trasladar la línea del suelo al techo se usa:", ["Plomada o láser", "Espátula", "Escofina", "Cinta de juntas"], 0, "Ambos marcan la vertical.", "replanteo"),
    tf("Si plano y obra no coinciden, se resuelve improvisando durante el montaje.", false, "Se consulta con la dirección de obra antes de empezar.", "replanteo"),
    single("Todas las medidas deben partir de:", ["Una referencia fiable", "Cualquier pared", "Lo que parezca", "El último tabique montado"], 0, "Una referencia única evita errores acumulados.", "replanteo"),
    single("Los valores concretos de espesor total y modulación se toman de:", ["La documentación del sistema y el proyecto", "Una regla general de este curso", "La costumbre", "El color del perfil"], 0, "Este curso no fija cifras.", "replanteo"),
  ],
};

export const m3l2: LessonDef = {
  slug: "mediciones", title: "Mediciones", durationMin: 12,
  objectives: ["Medir superficies y alturas de tabique con orden.", "Distinguir medición de obra y cantidad de material necesaria.", "Entender por qué se prevén recortes y desperdicios.", "Usar la calculadora del laboratorio como estimación educativa."],
  content: [
    { t: "h", text: "Medir para pedir y para planificar" },
    { t: "p", text: "La medición permite calcular cuánta superficie hay que construir y, a partir de ella, qué material pedir y cuánto trabajo supone. Se mide por tramos y se anota por separado: longitud, altura, huecos a descontar y particularidades." },
    { t: "h", text: "Cómo ordenar la medición" },
    { t: "ul", items: ["Medir cada tabique por separado y anotar longitud y altura reales, no las del plano si difieren.", "Anotar los huecos (puertas, ventanas, pasos) para descontarlos o tratarlos aparte, según el criterio de medición del proyecto.", "Separar tabiques con distinto sistema o número de capas: no se pueden sumar sin distinguir.", "Prever recortes y mermas: no toda la placa se aprovecha."] },
    { t: "h", text: "Cantidad de obra y cantidad de material" },
    { t: "p", text: "La superficie medida no es igual que el material comprado: las placas tienen formatos fijos y los perfiles longitudes comerciales, así que siempre sobra algo. El porcentaje de merma depende de la obra y del sistema." },
    { t: "note", text: "La calculadora del laboratorio calcula con las hipótesis de la ficha del sistema y muestra fórmulas, desperdicio y limitaciones. Es una estimación educativa, no un presupuesto. " + SIS },
    REV,
  ],
  glossary: [
    { term: "Medición", def: "Cuantificación de las unidades de obra a ejecutar." },
    { term: "Merma", def: "Material que se pierde o sobra por recortes y formatos." },
    { term: "Formato", def: "Dimensión comercial de una placa." },
    { term: "Descuento de huecos", def: "Restar de la superficie los huecos que no llevan tabique." },
    { term: "Criterio de medición", def: "Regla del proyecto para medir y descontar." },
  ],
  activity: act("Actividad: medición correcta", "Relaciona cada situación con la buena práctica.", match("Relaciona cada situación con la buena práctica.", [["Altura distinta a la del plano", "Medir y anotar la real"], ["Dos tabiques con distinto número de capas", "Medirlos por separado"], ["Hueco de puerta", "Tratarlo según el criterio de medición"], ["Formato fijo de placa", "Prever recortes y merma"]], "mediciones", "Se mide lo real, por separado, y se prevé la merma.")),
  quiz: [
    single("La superficie medida y el material a pedir:", ["Son siempre iguales", "Difieren por recortes y formatos", "No se relacionan", "Dependen del color"], 1, "Siempre hay merma.", "mediciones"),
    tf("Basta con copiar las medidas del plano aunque la obra difiera.", false, "Se mide lo real.", "mediciones"),
    single("Los huecos de puertas se:", ["Ignoran siempre", "Tratan según el criterio de medición del proyecto", "Suman al tabique", "Pintan"], 1, "El criterio lo marca el proyecto.", "mediciones"),
    single("La calculadora del laboratorio ofrece:", ["Una estimación educativa con hipótesis", "Un presupuesto cerrado", "Una garantía", "Un dato oficial"], 0, "Muestra fórmulas, merma y limitaciones.", "mediciones"),
    single("¿Se suman tabiques con distinto sistema sin distinguirlos?", ["Sí", "No: se miden por separado", "Solo en techos", "Solo si son cortos"], 1, "Cada sistema lleva su material.", "mediciones"),
  ],
};

export const m3l3: LessonDef = {
  slug: "canales-y-montantes", title: "Canales y montantes", durationMin: 12,
  objectives: ["Distinguir canal y montante y su función.", "Saber dónde y cómo se fija el canal.", "Colocar los montantes con orientación y encaje correctos.", "Evitar los errores más comunes de montaje de la estructura."],
  content: [
    { t: "h", text: "Dos perfiles, dos funciones" },
    { t: "p", text: "El canal es el perfil horizontal que se fija al suelo y al techo y guía a los montantes. El montante es el perfil vertical que da rigidez al tabique y sobre el que se atornillan las placas." },
    { t: "h", text: "Fijación del canal" },
    { t: "ul", items: ["Sigue exactamente la línea replanteada, en suelo y techo.", "Se ancla al soporte con el taco adecuado a su material (lección 7 del módulo 2).", "Entre el canal y el soporte suele colocarse una banda de estanqueidad o acústica cuando el sistema lo prevé.", "Los extremos y encuentros se cortan y ajustan sin dejar huecos."] },
    { t: "h", text: "Colocación de montantes" },
    { t: "ul", items: ["Se cortan a la altura del tabique, algo menos que la distancia entre canales para que encajen sin forzar.", "Se introducen en el canal inferior y se giran hasta el superior, aplomándolos.", "Se orientan todos en el mismo sentido, de modo que las alas queden coherentes con el sentido de colocación de las placas.", "La separación entre montantes (modulación) la define el sistema."] },
    { t: "warn", text: "Los perfiles recién cortados tienen cantos cortantes: usa guantes. Al elevar y girar montantes de gran altura, asegura espacio libre y no trabajes sobre superficies inestables." },
    { t: "note", text: SIS },
    REV,
  ],
  glossary: [
    { term: "Canal", def: "Perfil horizontal en forma de U que se fija al suelo y al techo." },
    { term: "Montante", def: "Perfil vertical que forma la estructura del tabique." },
    { term: "Modulación", def: "Separación entre montantes definida por el sistema." },
    { term: "Banda de estanqueidad", def: "Banda que se coloca bajo el canal para sellar y desolidarizar del soporte." },
    { term: "Aplomar", def: "Colocar en vertical exacta." },
  ],
  activity: act("Actividad: canal o montante", "Relaciona cada elemento con su función.", match("Relaciona cada elemento con su función.", [["Canal", "Guía horizontal fijada a suelo y techo"], ["Montante", "Perfil vertical que rigidiza el tabique"], ["Modulación", "Separación entre montantes según el sistema"], ["Banda bajo el canal", "Sella y desolidariza del soporte"]], "canales-y-montantes", "Cada elemento tiene una función distinta.")),
  quiz: [
    single("El perfil que se fija al suelo y al techo es:", ["El canal", "El montante", "El guardavivos", "La cinta"], 0, "El canal guía a los montantes.", "canales-y-montantes"),
    single("El montante debe cortarse:", ["Algo menos que la distancia entre canales", "Más largo que ella", "Exactamente igual forzado", "No se corta"], 0, "Para que encaje sin forzar.", "canales-y-montantes"),
    tf("La separación entre montantes es igual en cualquier sistema.", false, "La define el sistema.", "canales-y-montantes"),
    single("Para anclar el canal se usa el taco según:", ["El soporte", "El color", "La marca de cinta", "El día"], 0, "Cada soporte exige su fijación.", "canales-y-montantes"),
    single("Los montantes se colocan:", ["Aplomados y con orientación coherente", "Inclinados", "Al azar", "Sin canal"], 0, "Aplomados y orientados.", "canales-y-montantes"),
  ],
};

export const m3l4: LessonDef = {
  slug: "estructura-metalica", title: "Estructura metálica", durationMin: 12,
  objectives: ["Entender la estructura como conjunto: canales, montantes y uniones.", "Comprobar verticalidad, planeidad y estabilidad.", "Reconocer los puntos donde la estructura se debe reforzar o interrumpir.", "Revisar la estructura antes de cerrar con placas."],
  content: [
    { t: "h", text: "Un esqueleto que trabaja en conjunto" },
    { t: "p", text: "La estructura metálica es el esqueleto del tabique: debe ser recta, estable y estar bien fijada, porque las placas copiarán todos sus defectos. Una estructura desplomada da un tabique desplomado." },
    { t: "h", text: "Qué se comprueba" },
    { t: "ul", items: ["Verticalidad de cada montante y alineación del conjunto con una regla larga o el láser.", "Planeidad del plano en el que se atornillarán las placas.", "Encaje firme de montantes en los canales y fijación del canal en todo su recorrido.", "Continuidad en los encuentros y esquinas, según los detalles del sistema.", "Ausencia de perfiles dañados o deformados."] },
    { t: "h", text: "Cuándo se hace doble estructura o se interrumpe" },
    { t: "p", text: "Algunos sistemas emplean estructuras dobles o desfasadas por razones acústicas o de altura, y en las juntas de dilatación la estructura se interrumpe. Son decisiones de proyecto y del sistema, no del instalador." },
    { t: "note", text: SIS },
    REV,
  ],
  glossary: [
    { term: "Estructura", def: "Conjunto de canales y montantes que sostiene las placas." },
    { term: "Desplome", def: "Desviación de la vertical." },
    { term: "Estructura doble", def: "Dos filas de perfiles, según el sistema, por altura o por prestaciones." },
    { term: "Junta de dilatación", def: "Interrupción prevista en el tabique para absorber movimientos." },
    { term: "Planeidad", def: "Grado en que una superficie es plana." },
  ],
  activity: act("Actividad: revisión de estructura", "Ordena la revisión antes de cerrar con placas.", order("Ordena la revisión de la estructura antes de cerrar.", ["Revisar la fijación del canal", "Comprobar la verticalidad de los montantes", "Comprobar la planeidad del plano de placas", "Revisar encuentros, huecos y refuerzos", "Dar el visto bueno para cerrar"], "estructura-metalica", "Se revisa de la base al conjunto y luego se cierra.")),
  quiz: [
    single("Un defecto de la estructura:", ["Se corrige solo al poner la placa", "Lo reproducirá la placa", "No tiene efecto", "Solo afecta al aislamiento"], 1, "La placa copia los defectos.", "estructura-metalica"),
    single("La planeidad del plano de montantes se comprueba con:", ["Regla larga o láser", "Cinta de juntas", "Tijeras", "Espátula"], 0, "Se comprueba antes de cerrar.", "estructura-metalica"),
    tf("Las estructuras dobles o interrumpidas las decide el instalador a su gusto.", false, "Las define el sistema y el proyecto.", "estructura-metalica"),
    single("Antes de cerrar con placas conviene:", ["Revisar la estructura", "Pintar", "Lijar", "Nada"], 0, "Cerrar sin revisar impide corregir.", "estructura-metalica"),
    single("Un perfil deformado:", ["Se sustituye", "Se usa igual", "Se pinta", "Se dobla más"], 0, "No se usan perfiles dañados.", "estructura-metalica"),
  ],
};

export const m3l5: LessonDef = {
  slug: "huecos-de-puertas", title: "Huecos de puertas", durationMin: 12,
  objectives: ["Identificar los elementos que forman un hueco de puerta.", "Entender por qué el hueco exige refuerzo estructural.", "Reconocer cómo se enmarca y se cierra el dintel.", "Prevenir fisuras en las esquinas del hueco."],
  content: [
    { t: "h", text: "El punto más exigido del tabique" },
    { t: "p", text: "Una puerta rompe la continuidad del tabique y concentra cargas y movimientos: la hoja se abre y cierra, el marco recibe golpes y los extremos del dintel trabajan. Por eso el hueco lleva estructura propia." },
    { t: "h", text: "Elementos del hueco" },
    { t: "ul", items: ["Montantes laterales (jambas), a veces reforzados o dobles según el peso de la puerta.", "Dintel: perfil horizontal sobre el hueco, unido a los montantes con las uniones que indique el sistema.", "Montantes cortos sobre el dintel, que continúan la modulación hasta el techo.", "Refuerzos para fijar el cerco o el marco de la puerta, según la documentación."] },
    { t: "h", text: "Cómo se evitan las fisuras" },
    { t: "p", text: "Las fisuras aparecen sobre todo en las esquinas superiores del hueco. Se previenen no haciendo coincidir una junta de placas con la esquina: la placa se recorta en L y la junta queda desplazada del vértice." },
    { t: "warn", text: "Las puertas pesadas o con cierres especiales requieren refuerzos específicos. No se fija una puerta pesada solo a las placas." },
    { t: "note", text: SIS },
    REV,
  ],
  glossary: [
    { term: "Jamba", def: "Cada uno de los lados verticales del hueco." },
    { term: "Dintel", def: "Parte horizontal que cierra el hueco por arriba." },
    { term: "Cerco", def: "Marco fijo de la puerta." },
    { term: "Recorte en L", def: "Placa recortada con forma de L para rodear la esquina del hueco." },
    { term: "Refuerzo", def: "Elemento añadido para soportar una carga o fijación." },
  ],
  activity: act("Actividad: partes del hueco", "Relaciona cada parte con su función.", match("Relaciona cada parte del hueco con su función.", [["Jambas", "Lados verticales del hueco, a menudo reforzados"], ["Dintel", "Cierra el hueco por arriba"], ["Montantes sobre el dintel", "Continúan la modulación hasta el techo"], ["Recorte en L", "Evita juntas en las esquinas del hueco"]], "huecos-de-puertas", "Cada parte cumple un papel estructural.")),
  quiz: [
    single("¿Dónde aparecen más fisuras en un hueco?", ["En las esquinas superiores", "En el centro del tabique", "En el suelo", "Nunca"], 0, "Las esquinas concentran tensiones.", "huecos-de-puertas"),
    single("La placa en las esquinas del hueco se corta:", ["En L, sin junta en el vértice", "Recta con junta en la esquina", "En diagonal siempre", "No se corta"], 0, "Se evita que la junta coincida con el vértice.", "huecos-de-puertas"),
    tf("Una puerta pesada se fija solo a las placas.", false, "Requiere refuerzo estructural.", "huecos-de-puertas"),
    single("El dintel es:", ["Perfil horizontal sobre el hueco", "Un tornillo", "Un tipo de pasta", "Una cinta"], 0, "Cierra el hueco por arriba.", "huecos-de-puertas"),
    single("Los refuerzos del hueco los define:", ["El sistema y la documentación", "El azar", "El color", "Una regla única"], 0, "Se siguen los detalles del sistema.", "huecos-de-puertas"),
  ],
};

export const m3l6: LessonDef = {
  slug: "refuerzos", title: "Refuerzos", durationMin: 11,
  objectives: ["Saber cuándo un tabique necesita refuerzo interior.", "Planificar los refuerzos antes de cerrar la cara.", "Distinguir refuerzo de estructura y refuerzo de fijación.", "Dejar registrada la posición de los refuerzos."],
  content: [
    { t: "h", text: "Cargas que el tabique no sostiene por sí solo" },
    { t: "p", text: "Un tabique de PYL no está pensado para colgar cargas importantes sin preparación. Cuando se prevé fijar elementos pesados (muebles altos, lavabos, radiadores, televisores, barras), hay que prever un refuerzo dentro del tabique." },
    { t: "h", text: "Tipos habituales" },
    { t: "ul", items: ["Refuerzos de perfil: perfiles adicionales horizontales o verticales entre montantes.", "Refuerzos de madera o de tablero entre montantes, cuando el sistema los admite, para fijar mecanismos o cargas.", "Placas o chapas de refuerzo específicas, según el fabricante.", "Elementos de fijación específicos para cargas, indicados por el fabricante del sistema."] },
    { t: "h", text: "Antes de cerrar" },
    { t: "ul", items: ["Conocer qué se va a colgar y dónde, antes de cerrar la segunda cara.", "Colocar el refuerzo en su posición exacta y fijarlo bien a los montantes.", "Fotografiar y anotar la posición de los refuerzos: después de cerrar no se ven."] },
    { t: "warn", text: "Si no se previó un refuerzo y hay que colgar una carga, no se improvisa con tacos en la placa: se consulta el sistema o se abre y se refuerza correctamente." },
    { t: "note", text: "La carga admisible y el tipo de refuerzo dependen del sistema y del fabricante. " + SIS },
    REV,
  ],
  glossary: [
    { term: "Refuerzo", def: "Elemento añadido dentro del tabique para soportar cargas o fijaciones." },
    { term: "Carga puntual", def: "Peso concentrado en un punto de fijación." },
    { term: "Tablero", def: "Panel de madera o derivados usado a veces como refuerzo, si el sistema lo permite." },
    { term: "Cerrar la cara", def: "Atornillar las placas sobre la estructura." },
    { term: "Registro fotográfico", def: "Fotografías que documentan lo que queda oculto." },
  ],
  activity: act("Actividad: ordena la previsión de refuerzos", "Ordena los pasos.", order("Ordena la previsión de refuerzos.", ["Saber qué elementos se van a colgar y dónde", "Colocar y fijar el refuerzo entre montantes", "Fotografiar y anotar su posición", "Cerrar la cara con las placas"], "refuerzos", "Se prevé, se coloca, se documenta y luego se cierra.")),
  quiz: [
    single("¿Cuándo se coloca un refuerzo?", ["Antes de cerrar la segunda cara", "Después de pintar", "Nunca", "Con la obra entregada"], 0, "Después de cerrar no se puede.", "refuerzos"),
    tf("Basta un taco en la placa para colgar un mueble pesado.", false, "Las cargas importantes necesitan refuerzo.", "refuerzos"),
    single("Conviene registrar la posición de los refuerzos porque:", ["Quedan ocultos tras las placas", "Es decorativo", "Lo exige el color", "No sirve"], 0, "Después no se ven.", "refuerzos"),
    single("La carga admisible la define:", ["El sistema y el fabricante", "El instalador a ojo", "El color", "Este curso"], 0, "Depende del sistema.", "refuerzos"),
    single("Si no se previó un refuerzo y hay que colgar una carga:", ["Se consulta y se refuerza bien", "Se cuelga igual", "Se pega", "Se ignora"], 0, "No se improvisa.", "refuerzos"),
  ],
};

export const m3l7: LessonDef = {
  slug: "aislamiento", title: "Aislamiento", durationMin: 12,
  objectives: ["Explicar para qué se coloca aislamiento en el tabique.", "Distinguir aislamiento térmico y acústico.", "Colocar el aislamiento sin huecos ni compresiones.", "Manipularlo con las protecciones adecuadas."],
  content: [
    { t: "h", text: "Para qué sirve" },
    { t: "p", text: "El aislamiento colocado en la cámara del tabique mejora su comportamiento acústico, térmico o frente al fuego, según el material elegido. No todos los tabiques lo llevan: lo decide el proyecto y el sistema." },
    { t: "h", text: "Buenas prácticas de colocación" },
    { t: "ul", items: ["Colocar el material ajustado a la cámara, sin huecos ni zonas sin cubrir.", "No comprimirlo ni plegarlo: pierde parte de sus prestaciones.", "Cortar con la herramienta adecuada y rellenar cuidadosamente los entornos de cajas e instalaciones.", "Respetar el sentido y las instrucciones del fabricante, y mantenerlo seco.", "Colocarlo antes de cerrar la segunda cara y después de revisar instalaciones."] },
    { t: "h", text: "Acústica y fuego" },
    { t: "p", text: "Las prestaciones acústicas o de resistencia al fuego de un tabique son resultado del sistema completo (estructura, placas, aislamiento y sellados) ensayado: no se garantizan cambiando materiales por otros parecidos." },
    { t: "warn", text: "Muchos aislantes irritan piel, ojos y vías respiratorias. Usa guantes, gafas y la protección respiratoria que indique la ficha de seguridad y la evaluación de riesgos." },
    { t: "note", text: SIS },
    REV,
  ],
  glossary: [
    { term: "Cámara", def: "Espacio entre las dos caras del tabique." },
    { term: "Aislante acústico", def: "Material que reduce la transmisión de ruido." },
    { term: "Aislante térmico", def: "Material que reduce la transmisión de calor." },
    { term: "Sistema ensayado", def: "Combinación de materiales cuyas prestaciones han sido ensayadas en conjunto." },
    { term: "Ficha de seguridad", def: "Documento con riesgos y protecciones de un producto." },
  ],
  activity: act("Actividad: ¿bien o mal colocado?", "Relaciona la situación con su efecto.", match("Relaciona la situación con su efecto.", [["Aislante comprimido o plegado", "Pierde parte de sus prestaciones"], ["Huecos sin cubrir", "Puntos débiles acústicos o térmicos"], ["Aislante ajustado a la cámara", "Colocación correcta"], ["Material mojado", "Debe protegerse y mantenerse seco"]], "aislamiento", "La colocación determina el rendimiento.")),
  quiz: [
    single("El aislamiento debe colocarse:", ["Ajustado, sin huecos", "Comprimido", "Plegado", "Solo en una zona"], 0, "Sin huecos ni compresión.", "aislamiento-tabique"),
    tf("Se puede sustituir un material por otro parecido sin afectar a las prestaciones del sistema.", false, "El sistema es un conjunto ensayado.", "aislamiento-tabique"),
    single("Antes de manipular lana mineral o similar conviene:", ["Leer la ficha de seguridad y protegerse", "Nada", "Quitar los guantes", "Soplar"], 0, "Puede irritar.", "aislamiento-tabique"),
    single("El aislamiento se instala:", ["Antes de cerrar la segunda cara", "Después de pintar", "Sin revisar instalaciones", "Nunca"], 0, "Tras revisar instalaciones y antes de cerrar.", "aislamiento-tabique"),
    single("¿Todos los tabiques llevan aislamiento?", ["No, lo decide el proyecto y el sistema", "Sí siempre", "Solo los altos", "Solo los largos"], 0, "Depende del proyecto.", "aislamiento-tabique"),
  ],
};

export const m3l8: LessonDef = {
  slug: "colocacion-de-placas", title: "Colocación de placas", durationMin: 13,
  objectives: ["Colocar las placas ajustadas, en el orden y sentido correctos.", "Entender el trabado de las juntas y por qué se evitan las coincidencias.", "Atornillar con la profundidad y el reparto adecuados.", "Detectar defectos antes del tratamiento de juntas."],
  content: [
    { t: "h", text: "Cerrar el tabique" },
    { t: "p", text: "Con la estructura revisada y las instalaciones y el aislamiento colocados, se cierra el tabique con las placas. De esta fase depende en buena parte el aspecto final: placas bien ajustadas facilitan mucho el tratamiento de juntas." },
    { t: "h", text: "Reglas de colocación" },
    { t: "ul", items: ["Las placas se colocan con sus bordes sobre un montante, de modo que cada junta quede respaldada por perfil.", "Se traban las juntas: no deben coincidir en línea continua entre las dos caras ni entre capas.", "Se ajustan a tope, sin forzar, dejando la holgura al suelo y al techo que indique el sistema.", "Con varias capas, la segunda capa se coloca desplazada respecto a la primera.", "Los bordes cortados se rectifican; los bordes de fábrica se colocan sobre juntas cuando sea posible."] },
    { t: "h", text: "Atornillado" },
    { t: "ul", items: ["Se empieza por un punto y se avanza en un sentido, evitando tensiones y abombamientos.", "La separación y la distancia a bordes se toman de la documentación del sistema.", "Cabeza a ras, sin romper el cartón (lección 3 del módulo 2)."] },
    { t: "warn", text: "Las placas son pesadas y se manipulan en vertical con riesgo de golpes y atrapamientos. Trabaja en pareja con placas grandes, protege manos y espalda y usa medios de elevación cuando sean necesarios." },
    { t: "note", text: SIS },
    REV,
  ],
  glossary: [
    { term: "Trabar", def: "Desplazar las juntas de modo que no coincidan." },
    { term: "A tope", def: "Placas colocadas sin separación forzada entre ellas." },
    { term: "Abombamiento", def: "Deformación de la placa por tensiones de montaje." },
    { term: "Cara", def: "Cada lado del tabique." },
    { term: "Capa", def: "Cada placa superpuesta en una cara." },
  ],
  activity: act("Actividad: ordena el cierre de una cara", "Ordena los pasos básicos.", order("Ordena la colocación de una placa.", ["Presentar la placa con sus bordes sobre montantes", "Ajustar a tope respetando la holgura del sistema", "Atornillar avanzando en un sentido", "Comprobar planeidad y ausencia de defectos"], "colocacion-de-placas", "Presentar, ajustar, atornillar y comprobar.")),
  quiz: [
    single("Cada junta de placas debe quedar:", ["Sobre un montante", "En el aire", "Sobre el suelo", "Sobre el canal siempre"], 0, "Respaldada por perfil.", "colocacion-de-placas"),
    single("En tabiques de varias capas la segunda se coloca:", ["Desplazada respecto a la primera", "Coincidiendo", "Sin tornillos", "Sin cartón"], 0, "Se traban las juntas.", "colocacion-de-placas"),
    tf("La holgura al suelo y al techo se decide a ojo.", false, "La indica el sistema.", "colocacion-de-placas"),
    single("Al atornillar conviene:", ["Avanzar en un sentido sin tensiones", "Saltar al azar", "Forzar la placa", "Romper el cartón"], 0, "Evita abombamientos.", "colocacion-de-placas"),
    single("Las placas grandes se manipulan:", ["Con ayuda y protección", "Una persona sola sin más", "Lanzándolas", "De canto sobre el pie"], 0, "Pesan y pueden atrapar.", "colocacion-de-placas"),
  ],
};

export const m3l9: LessonDef = {
  slug: "remates", title: "Remates", durationMin: 11,
  objectives: ["Reconocer los remates de un tabique terminado.", "Tratar encuentros con suelo, techo y otros paramentos.", "Colocar guardavivos y perfiles de remate.", "Revisar el tabique antes del tratamiento de juntas."],
  content: [
    { t: "h", text: "Los detalles que se ven" },
    { t: "p", text: "Los remates son las terminaciones en los bordes y encuentros del tabique: contra suelo, techo, paredes existentes, esquinas y huecos. Un remate bien hecho protege y da un aspecto limpio; uno mal hecho es el origen de fisuras y desperfectos." },
    { t: "h", text: "Encuentros habituales" },
    { t: "ul", items: ["Con el suelo: la holgura prevista se sella según el sistema, sin dejar la placa apoyada si no corresponde.", "Con el techo y paredes: encuentros con banda o sellado cuando el sistema lo prevé, para evitar fisuras por movimiento.", "Esquinas salientes: guardavivos u otros perfiles de protección.", "Esquinas entrantes y encuentros con otros materiales: juntas o perfiles de remate indicados en el sistema."] },
    { t: "h", text: "Revisión final" },
    { t: "ul", items: ["Tornillos a ras y sin cartón roto.", "Placas sin golpes, roturas ni bordes dañados.", "Perfiles de remate bien alineados.", "Superficie plana y limpia, lista para el tratamiento de juntas del módulo 5."] },
    { t: "note", text: SIS },
    REV,
  ],
  glossary: [
    { term: "Remate", def: "Terminación de un borde o encuentro del tabique." },
    { term: "Guardavivos", def: "Perfil que protege una esquina saliente." },
    { term: "Esquina entrante", def: "Encuentro de dos paramentos que forman un rincón." },
    { term: "Sellado", def: "Cierre de una junta con un material flexible." },
    { term: "Banda perimetral", def: "Banda que se coloca en el perímetro para absorber movimientos." },
  ],
  activity: act("Actividad: relaciona remate y función", "Relaciona cada remate con su función.", match("Relaciona cada remate con su función.", [["Guardavivos", "Protege una esquina saliente"], ["Sellado en el suelo", "Cierra la holgura según el sistema"], ["Banda perimetral", "Absorbe movimientos en los encuentros"], ["Revisión final", "Comprueba tornillos, placas y superficie"]], "remates", "Cada remate resuelve un encuentro.")),
  quiz: [
    single("El guardavivos protege:", ["Esquinas salientes", "El suelo", "El techo", "Los tornillos"], 0, "Protege y alinea.", "remates"),
    tf("Los remates son un detalle sin importancia.", false, "Son origen de fisuras si se hacen mal.", "remates"),
    single("La holgura con el suelo se trata:", ["Según el sistema", "Siempre igual", "Con cinta de papel", "Pintando"], 0, "La define el sistema.", "remates"),
    single("Antes del tratamiento de juntas se revisa:", ["Tornillos, placas y superficie", "Solo el color", "Nada", "El techo del vecino"], 0, "La superficie debe estar lista.", "remates"),
    single("El tratamiento de juntas se estudia en:", ["El módulo 5", "El módulo 1", "No se estudia", "El módulo 8 solo"], 0, "Módulo 5.", "remates"),
  ],
};

export const m3FinalExam: Q[] = [
  single("El replanteo debe hacerse:", ["Antes de montar", "Después de pintar", "Al entregar", "Nunca"], 0, "Es el paso más barato de corregir.", "replanteo"),
  single("Todas las medidas de replanteo parten de:", ["Una referencia fiable", "Cualquier pared", "El último tabique", "El plano sin revisar"], 0, "Una referencia única evita errores.", "replanteo"),
  tf("La superficie medida coincide con el material a pedir.", false, "Hay recortes y formatos fijos.", "mediciones"),
  single("Los tabiques con distinto sistema se miden:", ["Por separado", "Juntos", "Solo uno", "Sin altura"], 0, "Cada sistema lleva su material.", "mediciones"),
  single("El perfil vertical de la estructura es:", ["El montante", "El canal", "El guardavivos", "La banda"], 0, "El montante rigidiza el tabique.", "canales-y-montantes"),
  single("El canal se ancla al soporte con:", ["El taco adecuado al soporte", "Pasta", "Cinta", "Nada"], 0, "Depende del soporte.", "canales-y-montantes"),
  single("Antes de cerrar con placas se revisa:", ["La estructura", "El color", "La cinta", "El nivel de ruido"], 0, "Para corregir a tiempo.", "estructura-metalica"),
  tf("Un montante desplomado no afecta al tabique final.", false, "La placa reproduce el defecto.", "estructura-metalica"),
  single("Las fisuras de un hueco aparecen sobre todo:", ["En las esquinas superiores", "En el suelo", "En el centro", "En el techo"], 0, "Concentran tensiones.", "huecos-de-puertas"),
  single("La placa alrededor del hueco se corta:", ["En L", "Con junta en el vértice", "Sin cortar", "En círculo"], 0, "Evita juntas en la esquina.", "huecos-de-puertas"),
  single("Un refuerzo para colgar una carga pesada se coloca:", ["Antes de cerrar la cara", "Después de pintar", "Nunca", "En la placa"], 0, "Después no se puede.", "refuerzos"),
  tf("Un taco en la placa basta para una carga pesada.", false, "Requiere refuerzo.", "refuerzos"),
  single("El aislamiento debe colocarse:", ["Ajustado y sin huecos", "Comprimido", "Plegado", "A medias"], 0, "Mantiene sus prestaciones.", "aislamiento-tabique"),
  order("Ordena la colocación de una placa.", ["Presentar con bordes sobre montantes", "Ajustar a tope respetando la holgura", "Atornillar en un sentido", "Comprobar planeidad"], "colocacion-de-placas", "Presentar, ajustar, atornillar y comprobar."),
  match("Relaciona cada remate con su función.", [["Guardavivos", "Protege una esquina saliente"], ["Banda perimetral", "Absorbe movimientos"], ["Sellado", "Cierra holguras según el sistema"], ["Revisión final", "Deja el tabique listo para juntas"]], "remates", "Cada remate resuelve un encuentro."),
  single("Las cifras de separación, holgura y modulación se toman de:", ["La documentación del sistema", "Este curso", "La costumbre", "El color"], 0, "No hay valores universales.", "replanteo"),
];
