# Explicaciones · Nivel 1 · Primeros pasos

Fecha de preparación: 2026-12-22
Estado del contenido: Lección 1 desarrollada; lecciones 2-4 pendientes de producción

## 1. Qué hace una IA cuando le pides un vídeo

Imagina que miras las nubes y de pronto ves un perro. Las nubes no son un perro: tu cerebro **completa** formas a partir de manchas. Una IA que genera vídeo hace algo parecido, pero a lo grande.

Funciona así, explicado sin tecnicismos:

1. **Aprendió mirando muchísimos vídeos y sus descripciones.** Así asoció palabras («atardecer», «primer plano», «un gato») con cómo se ven las cosas.
2. **Cuando le escribes una descripción, empieza desde «ruido».** El ruido es una imagen llena de manchas al azar, como la nieve de una tele antigua sin señal.
3. **Va limpiando ese ruido poco a poco**, paso a paso, guiada por tu texto, hasta que las manchas se convierten en imágenes que encajan con lo que pediste. Esta es la idea que verás en la animación de la portada.
4. **Repite el truco para cada fotograma** (cada «foto» del vídeo) intentando que uno encaje con el siguiente y se vea movimiento.

> **Término nuevo: *prompt*.** Es el texto que le escribes a la IA para pedirle algo. Es la «orden de rodaje».

Tres consecuencias prácticas de esto:

- **No busca un vídeo que ya exista.** Lo inventa en el momento, así que cada intento sale distinto.
- **No «entiende» como una persona.** Predice qué aspecto debería tener lo que describes. Por eso a veces se equivoca con manos, textos escritos o cosas que se mueven de forma imposible.
- **Solo sabe lo que tú le cuentas.** Todo lo que no digas, lo decide ella al azar. Un prompt vago da resultados al azar.

## 2. Una idea suelta no es un prompt

Una **idea suelta** es la chispa: «un perro en la playa». Es un buen punto de partida, pero deja casi todo sin decir: ¿qué perro?, ¿qué hace?, ¿a qué hora?, ¿cómo se ve?, ¿qué se oye?

Un **prompt completo** convierte la idea en instrucciones de rodaje:

> *Un cachorro de labrador marrón corre hacia la cámara y salpica agua en una playa vacía. Plano general con la cámara fija, luz dorada de atardecer. Estilo de película realista. Sonido de olas y ladridos lejanos.*

La diferencia: en el primero decide la IA; en el segundo, decides tú.

## 3. Los siete elementos de un prompt

Casi todos los buenos prompts contienen estos siete elementos. Apréndelos: los usarás en cada lección.

| # | Elemento | Responde a… | Ejemplo |
|---|----------|-------------|---------|
| 1 | **Sujeto** | ¿Quién o qué protagoniza? | «un robot de latón oxidado» |
| 2 | **Acción** | ¿Qué hace? (una sola acción principal) | «riega una maceta» |
| 3 | **Escenario** | ¿Dónde está? | «en una azotea con ropa tendida» |
| 4 | **Cámara** | ¿Cómo lo vemos? Plano y movimiento | «plano medio, travelling lento» |
| 5 | **Luz** | ¿Qué luz hay? | «luz naranja de atardecer» |
| 6 | **Estilo** | ¿Qué aspecto tiene? | «animación 3D, colores cálidos» |
| 7 | **Sonido** | ¿Qué se oye? | «música suave y ambiente de ciudad» |

### La cámara, en dos palabras

- **Plano** = cuánto se ve. *Plano general*: se ve todo el entorno y el sujeto es pequeño. *Plano medio*: se ve al sujeto de cintura para arriba. *Primer plano*: se ve de cerca, por ejemplo la cara.
- **Movimiento** = cómo se mueve la cámara. *Fija*: no se mueve. *Travelling*: la cámara se desplaza, como sobre unos raíles. *Panorámica*: la cámara gira sobre su sitio, como cuando miras de lado a lado. *Zoom*: se acerca o se aleja sin moverse del sitio. *Cámara en mano*: tiembla un poco, como grabada con el móvil.

### La luz cambia el ambiente

La misma escena con *luz dorada de amanecer* se siente tranquila; con *luz dura de mediodía* se siente seca y real; *de noche con neón* se siente urbana y misteriosa. Si no dices nada, la IA elige una luz al azar.

### Una sola acción por clip

Un **clip** es un trozo corto de vídeo (normalmente de unos pocos segundos; la duración exacta depende de la herramienta). Los clips cortos funcionan mejor con **una acción principal**. Si pides «corre, salta, se sienta y saluda», la IA suele hacer una mezcla confusa. Más adelante aprenderás a encadenar clips para contar historias largas.

## 4. Créditos: cuánto cuesta un vídeo

La mayoría de las herramientas de vídeo con IA cobran con **créditos**: una moneda interna de la herramienta. Cada vez que generas un clip se gasta una cantidad de créditos.

Lo importante: **la cantidad de créditos que cuesta un clip y los que incluye cada plan cambian según la herramienta y el modelo, y cambian con el tiempo.** Por eso en este curso no memorizas cifras: aprendes a calcular y consultas siempre la ayuda oficial de la herramienta (en la sección *Biblioteca → Herramientas* tienes los datos revisados, cada uno con su fuente y su fecha).

La fórmula es siempre la misma:

> **Coste por vídeo = créditos por clip × intentos por clip bueno × clips por vídeo**
> **Vídeos al mes = créditos al mes ÷ coste por vídeo** (redondeado hacia abajo)

**Ejemplo con números inventados para practicar** (no son los de ninguna herramienta real): tienes 1.000 créditos al mes. Un clip cuesta 20 créditos. Normalmente necesitas 3 intentos para obtener un clip bueno. Tu vídeo tiene 4 clips.

- Coste por vídeo = 20 × 3 × 4 = **240 créditos**
- Vídeos al mes = 1.000 ÷ 240 = 4,16… → **4 vídeos**
- Créditos sobrantes = 1.000 − 4 × 240 = **40 créditos**

Pruébalo con tus propios números en **Laboratorio virtual → Calculadora de créditos**.

> **Truco para gastar menos:** mejorar el prompt reduce los «intentos por clip bueno». Un prompt de siete elementos suele ahorrar más créditos que cualquier plan más caro.

## 5. Publicar con honestidad y respetando a los demás

Crear es divertido; publicar tiene reglas básicas de sentido común:

1. **No uses personajes con derechos de autor** (de películas, series, videojuegos…) ni la **cara o la voz de una persona real** sin su permiso. Inventa tus propios personajes: el curso te enseña cómo.
2. **Sé honesto con tu público.** Si un vídeo creado con IA puede parecer real, dilo claramente («Vídeo creado con IA»). Muchas redes tienen sus propias opciones para etiquetar contenido de IA, y en la Unión Europea existen obligaciones de transparencia para cierto contenido generado con IA (artículo 50 del Reglamento (UE) 2024/1689). Las condiciones exactas y las fechas de aplicación se revisan en el nivel 5 con las directrices vigentes. Hasta entonces, la regla práctica es sencilla: **ante la duda, etiqueta.**
3. **Lee las condiciones de la herramienta.** Dicen qué puedes hacer con lo que generas (por ejemplo, si puedes usarlo en un negocio).
4. **No prometas lo que no puedes cumplir.** Ni visitas, ni dinero, ni resultados.

> Esta lección es divulgativa y no es asesoramiento legal. El nivel 5 pasará una revisión legal antes de publicarse.

## 6. Resumen

- La IA parte de ruido y lo transforma poco a poco siguiendo tu texto (tu *prompt*).
- Una idea suelta deja que decida la IA; un prompt completo te deja decidir a ti.
- Los siete elementos: **sujeto, acción, escenario, cámara, luz, estilo y sonido.**
- Coste por vídeo = créditos por clip × intentos × clips. Vídeos al mes = créditos ÷ coste (hacia abajo).
- Publica con honestidad: nada de personajes con derechos ni caras reales, y etiqueta lo que pueda parecer real.

**Ahora:** haz la actividad, practica en el laboratorio y resuelve el examen.
