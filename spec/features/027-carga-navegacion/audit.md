# Auditoria Modern Web Guidance

Revision global de src con legacy-scan: 4 candidatos.

- globals.css: 3 selectores webkit. Se agregan scrollbar-color/width estandar con fallback en @supports not; reanalisis: 0 hallazgos.
- server/restore/historical.ts:215: copia y sort. Fuera del alcance UI, conservar; no adoptar toSorted sin revisar compatibilidad de Node.
- Navbar: enlaces semanticos, aria-current, foco, dimensiones tactiles, area segura y espacio reservado. Se conserva disclosure compatible sin dependencias de polyfill.
- Carga: composiciones de tablas/tarjetas separadas y dimensiones representativas, sin prometer igualdad exacta ante textos desconocidos.

Guias consultadas: navbar, performance, css-layout, customize-scrollbar-color-and-thickness. Sin dependencias de runtime nuevas.
