# GEOlab | Observatorios integrados · C17
Entorno de prueba de la Agencia Espacial del Paraguay. Versión institucional 1.0.0.

## Rutas independientes
- `index.html`: Observatorio Hidrológico, C17, basado en C16 y georreferenciación C14.
- `inundaciones/index.html`: Observatorio de Inundaciones, nivel, cota y pronósticos.
- `cateura/index.html`: seguimiento de referencias hidrológicas, lluvia y evaluación de resguardo interno con mediciones de campo.

## Datos y automatización
Se preservan las series originales y recuperadas. La capa geográfica C14 conserva 31 registros: 24 ubicaciones documentadas, tres provisionales y cuatro sin geometría. La capa no se modifica al consultar boletines. Los niveles de Asunción y la cota provisional no constituyen una medición de las piletas de Cateura.

Los workflows consultan DMH, recuperación histórica, estadísticas (requieren configuración GA4), y las fuentes regionales de pronóstico. El nuevo workflow consulta fuentes cada seis horas y publica disponibilidad, fechas y errores. Solo una tabla verificable de alturas de Asunción se utiliza para escenarios de inundación. El caudal GloFAS se mantiene en m³/s, la lluvia en mm y la perspectiva INA en su propio contexto; no se generan alturas ficticias ni se interpolan fechas no publicadas. El filtro de divergencia de 0,20 m cuando no hay incertidumbre publicada es una regla experimental de control, no un umbral oficial. El escenario trimestral del IV Foro Hidroclimático se mantiene separado de los pronósticos diarios. Las referencias históricas de Cateura (+63 y +65) requieren confirmar datum, estado y geometría actuales antes de una evaluación de seguridad. No se puede determinar una fecha de falla o desborde sin mediciones e inspecciones.

La extracción automática de fuentes externas requiere validación en GitHub Actions: el entorno local no permitió las consultas en vivo. Las pruebas locales utilizaron datos originales, sin teselas ni DEM externo, y no acreditan precisión hidráulica. No se incluyen credenciales. No usar esta compilación de prueba como alerta oficial ni reemplazar producción antes de la validación.

## Instalación
Consultar `LEEME_PRIMERO.txt`. La raíz del repositorio debe contener el índice hidrológico; el índice de inundaciones nunca debe copiarse a la raíz.
