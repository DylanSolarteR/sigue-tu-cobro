# Juicio adversarial ? base 41ff08e

Las mejoras funcionales estan integradas en develop. Esta fase solo modifica tests y documentacion en feature/juicio-adversarial; no arregla produccion y no se integra hasta el cierre conjunto.

## Metodo y limites

Dos sesiones hc independientes: stc-review-a y stc-review-b. Worktrees sparse con src como unico material; sin conversacion heredada. Cada revisor declara haber leido los 57 archivos originales de tests, fixtures y codigo relacionado. Informes originales en revisor-a.txt y revisor-b.txt.

El juez ejecuto componentes reales y callers tRPC con dobles de almacenamiento, y Playwright con harness aislado. No se usaron datos de produccion ni se afirmo verificar bloqueos o rollback del motor real. Confianza del juez en los defectos aceptados: 100% dentro de esas reproducciones; las limitaciones de DB y autenticacion reales siguen vigentes.

## Decisiones por causa raiz

| IDs originales | Decision | Gravedad del juez | Reproduccion y evidencia | Regresion |
|---|---|---|---|---|
| A-01 / B-03 | Aceptado | Alta | Abrir editor en A; pagar desde B; guardar solo notas en A sin cambiar el selector de estado. Se reproduce en navegador, evitando confundirlo con una reapertura intencional mediante la API. | app/tests/e2e/adversarial.spec.ts (dos pestanas) |
| A-02 / B-04 | Aceptado | Alta | Cuenta cargada con total 100; consulta de conceptos devuelve 200 tras cambio externo. El documento pasado al renderer combina total 100 con concepto 200. | app/tests/components/adversarial-pdf-snapshot.test.tsx |
| A-03 / B-02 | Aceptado | Media | Escribir 1.5, 12.50 o 1..000 llama onChange con 15, 1250 o 1000; no rechaza entrada mal formada. | app/tests/components/adversarial-money-input.test.tsx |
| A-04 / B-05 | Aceptado | Media | Funcion real con 1000000000 y 2147483647 devuelve undefined en el texto. Ambos valores estan dentro del rango del servidor. | app/tests/unit/adversarial-numero-letras.test.ts |
| A-05 / B-01 | Aceptado | Media | Dataset valido antes de eliminar; se ejecuta la mutacion delete original y se valida su estado final. parseV2Data rechaza el total de la cuenta inactiva cuyos conceptos se liberaron. | server/tests/unit/adversarial-delete-restore.test.ts |
| A-06 / B-06 | Aceptado | Media | Caller real con usuario y doble de insert recibe nombre de 3 espacios y documento de 5 espacios. Resuelve e inserta en vez de BAD_REQUEST. | server/tests/unit/adversarial-whitespace.test.ts |
| A-07 | Aceptado | Media | Editar dos pendientes; guardar el primero con la recarga siguiente diferida. El segundo vuelve a Segundo en vez de Borrador sin guardar. Con respuestas instantaneas React puede agrupar estados; el test modela la espera de red para no depender de ese falso negativo. | app/tests/components/adversarial-item-drafts.test.tsx |
| A-08 / B-07 | Aceptado | Media | El delete de cliente lo desactiva conservando pendientes activos; getClients solo ofrece activos y crear una cuenta exige cliente activo. El doble reproduce el estado sin via disponible de facturacion desde la UI. No se prescribe todavia si bloquear borrado, archivar o permitir recuperacion. | server/tests/unit/adversarial-client-delete.test.ts |
| A-09 | Aceptado | Baja | El input de descripcion de la cuenta admite 200 caracteres; accion y router admiten 150. Componente real expone maxLength 200. | app/tests/components/edit-statement.test.tsx |
| A-10 | Aceptado | Baja | Eventos cancelables Ctrl+A/C/V sobre un input con onlyNumberInput son prevenidos. No se simula un cambio programatico que evite el teclado. | app/tests/components/adversarial-keyboard.test.tsx |
| B-08 | Aceptado | Media | Playwright aborta el POST de guardar item tras cargar el editor. Guardar item queda disabled y pageerror contiene Failed to fetch. | app/tests/e2e/adversarial.spec.ts |
| A-11 / B-09 / B-10 | Aceptado como defecto de tests | Media | Ejecutados volumen/PDF100 y rendimiento/volumen1000: esperan /editar/ o Abrir cuenta, inexistentes en el flujo actual. Fallan antes de comprobar el objetivo. Se actualizan solo tests a listado y Editar cuenta. | app/tests/e2e/volume.spec.ts y performance.spec.ts |
| A-12 / B-11 | Aceptado como defecto de tests | Media | Un control positivo con entrada valida y el contexto vacio original falla por userId ausente, demostrando que rejects.toThrow no prueba validacion. Reformulado con usuario, doble DATABASE_REACHED, control positivo, BAD_REQUEST especifico y comprobacion de que no se consulta DB con entradas invalidas. Se agregan NaN e Infinity. | server/tests/unit/billing-router-validation.test.ts |
| A-13 / B-12 | Rechazado como bug; conservado como deuda | Sin gravedad de bug probada | Los mocks no prueban concurrencia ni rollback de SingleStore. Se confirma ausencia de esa cobertura, pero no un defecto reproducido del motor. No se inventa un test rojo ni una vulnerabilidad. | Pendiente suite de integracion sobre DB aislada. |
| A-14 | Rechazado como vulnerabilidad; conservado como deuda | Sin gravedad de bug probada | El harness E2E no representa dos propietarios y los tests SQL usan dobles. Eso limita la evidencia; no demuestra una fuga de datos. | Pendiente prueba integrada con dos usuarios y DB aislada. |

Las referencias archivo/linea y confianza originales de cada revisor se conservan en sus informes. Todos los paths de tests de la tabla son relativos a src/.

## Puntuacion

Se cuentan causas raiz unicas de gravedad alta segun el juez, con el mismo criterio para ambos: pago revertido y PDF incoherente. Ambos las encontraron independientemente: A=2, B=2. Empate: cinco puntos para cada revisor. Las lagunas de cobertura no suman como fallos graves reales; no se duplica el credito por varias entradas del mismo defecto.

## Rework de la suite

Se conservan tests utiles. Se sustituyen las aserciones que confundian cualquier excepcion con validacion y los selectores/URL obsoletos de E2E. Las regresiones nuevas comprueban entradas y resultados observables, no el numero/orden de llamadas set del ORM como unica prueba del resultado.

Los defectos de tests se reproducen primero en rojo y pueden quedar verdes tras reformular los tests; no constituyen correcciones de produccion. Los once defectos de producto permanecen abiertos y sus regresiones permanecen rojas.

## Cierre pendiente

Revisar conjuntamente los hallazgos, priorizar futuras correcciones y decidir politicas de conflictos y clientes con pendientes. No se ejecuta merge de esta rama ni commit con tests rojos, conforme al flujo del proyecto.

## Resultados finales del juez

- Vitest: 266 casos; 252 pasan y 14 fallan deliberadamente, cubriendo nueve causas de producto. Informe completo: vitest-result.json.
- Playwright adversarial desktop: dos casos rojos, pago revertido entre pestanas y editor bloqueado por fallo de red. Informe: playwright-adversarial-result.json. Estos completan las once causas de producto aceptadas.
- Validacion reformulada: 12 casos verdes, incluidos control positivo, NaN e Infinity; no confunde excepciones del contexto con BAD_REQUEST.
- Volumen/rendimiento reformulados: cinco escenarios verdes en desktop. En mobile pasan cuatro inicialmente; summaryReady para 10000 cuentas mide 3168 ms con Vitest concurrente frente al limite de 3000 ms. Repetido solo ese escenario, sin otras suites: pasa. No se rebaja el umbral ni se afirma una regresion reproducible de rendimiento; se conserva esta limitacion de medicion.
- Lint y TypeScript: pnpm run check pasa en el worktree del juez.
- El diff del juez contiene exclusivamente tests y documentacion; produccion sigue exactamente en 41ff08e.
- Los worktrees funcionales y los dos revisores se limpiaron. Solo se conserva .worktrees/juicio en feature/juicio-adversarial, con cambios sin commit porque la politica exige tests verdes antes de commitear.

Comandos para revisar los fallos: pnpm run test (en este worktree) y pnpm exec playwright test src/app/tests/e2e/adversarial.spec.ts --project=desktop con el entorno E2E local habitual. develop conserva la suite funcional verde previa de 249 casos.


## Resolucion posterior: 029

El usuario autorizo corregir los tests y los once defectos, bloquear clientes con pendientes y pulir la UI. La fase roja se conserva como evidencia historica. Las regresiones pasan tras las correcciones; consultar ../029-correcciones-y-edicion/validacion.md.
