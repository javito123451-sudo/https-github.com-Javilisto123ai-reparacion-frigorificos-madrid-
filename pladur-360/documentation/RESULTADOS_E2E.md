# Resultados e2e (2026-12-28T16:09:26.189Z)

PASS: 119   FAIL: 0

```
PASS  health ok
PASS  landing 200
PASS  login 200
PASS  cabeceras de seguridad
PASS  /campus sin sesión redirige
PASS  /admin sin sesión redirige
PASS  API quiz sin sesión 401
PASS  API progress sin sesión 401
PASS  API admin sin sesión 401
PASS  descarga de activo sin sesión 401
PASS  registro con contraseña débil rechazado
PASS  registro sin números rechazado
PASS  registro válido 201
PASS  registro duplicado 409
PASS  el correo no distingue mayúsculas en el login
PASS  login con clave errónea 401
PASS  login con usuario inexistente 401 (sin enumeración)
PASS  campus accesible con sesión
PASS  nuevo alumno matriculado (modo abierto)
PASS  alumno no entra en /admin
PASS  alumno no edita lecciones
PASS  alumno no ve usuarios
PASS  alumno no se auto-matricula
PASS  origen cruzado rechazado
PASS  GET quiz 200 con 10 preguntas
PASS  el cuestionario NO contiene respuestas ni explicaciones
PASS  examen en blanco suspende (0 %)
PASS  el resultado incluye explicaciones y repaso
PASS  suspender no da puntos de examen
PASS  marcar animación vista
PASS  actividad con errores no se completa
PASS  examen correcto aprueba al 100 %
PASS  lección 1 completada y puntos concedidos
PASS  repetir el examen NO duplica puntos (idempotente)
PASS  historial de intentos guardado
PASS  progreso persiste
PASS  página /campus
PASS  página /campus/cursos
PASS  página /campus/curso/pladur-desde-cero
PASS  página /campus/leccion/1
PASS  página /campus/continuar
PASS  página /campus/laboratorio
PASS  página /campus/laboratorio/montaje
PASS  página /campus/laboratorio/calculadora
PASS  página /campus/laboratorio/trasdosados
PASS  página /campus/laboratorio/techos
PASS  página /campus/examenes
PASS  página /campus/biblioteca
PASS  página /campus/progreso
PASS  página /campus/certificados
PASS  página /campus/perfil
PASS  lección inexistente → 404
PASS  alumno matriculado descarga material
PASS  vídeo de la lección 1 servido en línea
PASS  vídeo admite Range (206 con Content-Range)
PASS  sin matrícula activa: descarga 403
PASS  sin matrícula activa: vídeo 403
PASS  sin matrícula activa: examen 403
PASS  sin matrícula activa: progreso 403
PASS  módulo 5 en estado 'próximamente' (no publicado)
PASS  examen final del módulo 5 no disponible
PASS  no hay lecciones publicadas fuera de los módulos 1 a 4
PASS  todas las lecciones del módulo 2 tienen contenido y test
PASS  certificado sin completar el módulo → 409
PASS  certificado sin examen final → 409
PASS  examen final aprobado
PASS  certificado emitido
PASS  emitir de nuevo devuelve el mismo código
PASS  verificación pública del certificado
PASS  código falso no verifica
PASS  certificado imprimible solo para su titular
PASS  certificado M2 sin completar → 409
PASS  las 8 lecciones del módulo 2 se completan por la API
PASS  examen final del módulo 2 (15 preguntas) aprobado
PASS  certificado del módulo 2 emitido
PASS  las 9 lecciones del módulo 3 se completan por la API
PASS  examen final del módulo 3 (16 preguntas) aprobado
PASS  certificado del módulo 3 emitido
PASS  las 6 lecciones del módulo 4 se completan por la API
PASS  examen final del módulo 4 (15 preguntas) aprobado
PASS  certificado del módulo 4 emitido
PASS  lab: montaje registrado y puntos
PASS  lab: segundo montaje no repite puntos
PASS  lab: herramienta desconocida rechazada
PASS  admin /admin
PASS  admin /admin/contenidos
PASS  admin /admin/lecciones/1
PASS  admin /admin/alumnos
PASS  admin /admin/calificaciones
PASS  admin /admin/certificados
PASS  admin /admin/sistemas
PASS  admin /admin/hotmart
PASS  admin edita título de lección
PASS  no se publica una lección sin contenido
PASS  profesor edita contenido
PASS  profesor NO marca 'revisada'
PASS  profesor NO gestiona matrículas
PASS  admin SÍ marca 'revisada'
PASS  ficha: verificar sin documento rechazado
PASS  ficha: profesor no puede verificar
PASS  ficha: admin verifica con documento
PASS  ficha: parámetros absurdos rechazados
PASS  hotmart sin token → 401
PASS  hotmart token falso → 401
PASS  hotmart sin evento → 422
PASS  hotmart compra aprobada activa acceso
PASS  hotmart duplicado ignorado
PASS  hotmart: una sola matrícula
PASS  comprador accede tras registrarse
PASS  hotmart reembolso revoca acceso
PASS  tras el reembolso: examen 403
PASS  tras el reembolso: descarga 403
PASS  hotmart reactivación tras nueva compra
PASS  registro de eventos en BD
PASS  simulador admin de Hotmart (modo prueba)
PASS  simulador no accesible para alumno
PASS  logout
PASS  tras logout: 401
PASS  rate limit de login (429)
```
