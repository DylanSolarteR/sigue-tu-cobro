# Validacion

- Vitest final: 59 archivos, 267 casos pasan, incluidos PDFs reales y todas las regresiones del juicio.
- pnpm run check: lint y TypeScript pasan.
- Playwright funcional: 46 escenarios pasan en desktop/mobile, incluidos PDF de 100 conceptos, 10000 cuentas, dos pestanas, fallos de red y calculo de padding/bordes.
- Revision visual: editor movil con padding interior y texto Unicode correcto; footer de pendientes en desktop/movil con resumen y accion fuera del encabezado.
- Modern Web Guidance consultada: forms. Se conserva semantica de formularios, etiquetas, foco visible y recuperacion ante errores; la preferencia del producto limita bordes a 1px.
- Los tests de PDF usan el nuevo contrato de snapshot; no importan infraestructura real en el runner de componentes.
- El escenario de items se actualiza para reconocer que guardar conserva el panel abierto, sin alternarlo a ciegas.
- No hay nuevas dependencias, migraciones ni cambios en datos de produccion. DB/Clerk reales no se verifican mediante el harness E2E.

- Rendimiento aislado: cuatro escenarios desktop/mobile con 1000 y 10000 cuentas pasan; umbrales sin cambios. Total E2E: 50 escenarios verdes.

- Build de produccion validada con scripts/production-build.mjs usando las variables locales existentes sin copiarlas.
