# Implementacion

Worktree del juicio actualizado a a4db92a. Lectura tRPC getDetails bloquea primero la cuenta padre para serializar PDF con mutaciones; devuelve cuenta y conceptos juntos. Estado opcional en guardado conserva el vigente si el usuario no lo cambia. Formularios usan try/catch/finally y callback onSaved independiente de onUpdated. No desmontar pendientes durante recarga del mismo cliente. Validar solo totales de cuentas activas en restauracion, conservando importes historicos de cuentas eliminadas.

Tests: controles positivos y codigos BAD_REQUEST; snapshots de PDF actualizados; dos pestanas; red abortada; teclado y pegado; padding y bordes calculados; volumen y rendimiento aislados. Build final de produccion e integracion en develop. Sin dependencias ni migracion.
