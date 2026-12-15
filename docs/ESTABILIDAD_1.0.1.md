# GEOlab | Estabilidad 1.0.1

Base: ZIP oficial del commit b3ee82a6a34f131040505743cf1d393dcd0b9729. Se conservan las interfaces aprobadas y todos los archivos originales, incluidos los respaldos y la copia duplicada de Inundaciones. `version.json` mantiene `version: 1.0.0` para compatibilidad con el marcador HTML; `stability: 1.0.1` identifica esta entrega técnica.

## Protección
- `automation/integrity-baseline.json` fija hashes canónicos SHA-256 de los 142 boletines, 560 lecturas recuperadas, capa C14 y coordenadas embebidas. No ejecutar `seed` en una instalación existente: reestablecería la línea base y los archivos de control.
- `data/integridad/revisiones.json` conserva la versión anterior completa al cambiar un registro. No permite eliminar fechas ni identificadores de estación. Se compara contra HEAD y la rama remota antes de guardar; no se fuerza Git. La publicación compara con el padre cuando tiene línea base. No sustituye protección de rama ni respaldo externo.
- `data/integridad/pronosticos.json` archiva capturas originales de las fuentes. Se inicia con la captura disponible en el ZIP, no con emisiones retrospectivas reconstruidas. Las futuras consultas se archivan antes y después de actualizar. No se guardan pronósticos experimentales en esta etapa. Las métricas oficiales excluyen registros contradictorios, capturas hechas después de la fecha objetivo y duplicados de una misma emisión/valor.
- La actualización DMH deja de modificar el HTML del repositorio; las claves de caché de datos y recuperados se calculan a partir de su contenido en el artefacto publicado. Las tres automatizaciones tienen grupos independientes y conservan rebase y reintentos sin forzar. Un conflicto real no resuelto bloquea el guardado.
- Cateura conserva su diseño y puede actualizar cada una de las cinco fuentes por separado; informa consultas parciales.
- `estado/` es una página técnica independiente, regenerada en cada despliegue. No es un sistema de alerta.

## Instalación de prueba desde navegador
1. Guardar respaldo del repositorio de prueba y comprobar que no existan actualizaciones activas. Subir el contenido del ZIP de migración de prueba a la raíz de `geolab-observatorio-prueba`, no la carpeta contenedora. Este paquete excluye archivos de datos operativos existentes. Si ya se instalaron archivos de `data/integridad`, no sobrescribirlos: usar un parche adaptado.
2. Verificar `index.html`, `/cateura/index.html`, `/inundaciones/index.html`, `/estado/index.html`, `/automation/integrity.js` y `/data/integridad/pronosticos.json` en la pantalla de carga. Confirmar commit. Subir los cuatro YAML del ZIP separado dentro de `.github/workflows` (directamente los archivos, sin carpeta adicional).
3. Ejecutar Publicar observatorios GEOlab y después cada actualización individualmente. Analytics requiere sus credenciales propias; no copiar secretos oficiales al entorno de prueba. Verificar fuentes, cotas, mapa, historial, exportaciones, reproducción, móvil y página de estado. No migrar a producción hasta terminar estas pruebas.

## Límites
No se modifica el modelo de pronóstico, el datum, el DEM ni la recuperación desde fuentes adicionales. No se eliminan duplicados. Los controles nuevos protegen a partir de la línea base y de las revisiones registradas: no son un sistema inmutable frente a administradores capaces de cambiar código y datos conjuntamente. No se validó hidráulicamente la mancha de inundación ni se verificaron servicios externos en vivo. Los 284 pendientes corresponden al período auditado; no son una estimación de todo el histórico.
