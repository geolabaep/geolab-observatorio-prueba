# GEOlab | Observatorios de la Agencia Espacial del Paraguay

Edición integral pública, versión 1.0.0. Monitoreo hidrométrico del Paraguay, estimación topográfica de inundaciones y seguimiento de las condiciones hidrológicas y meteorológicas del entorno de Cateura.

- [Observatorio Hidrológico](https://geolabaep.github.io/geolab-observatorio/)
- [Observatorio de Inundaciones](https://geolabaep.github.io/geolab-observatorio/inundaciones/)
- [Monitoreo de Cateura](https://geolabaep.github.io/geolab-observatorio/cateura/)

## Fuentes y alcance

Niveles y pronósticos oficiales: DMH/DINAC. Perspectivas regionales: INA. Precipitaciones previstas: Open-Meteo. GloFAS se consulta con fines de evaluación técnica; no se muestran caudales sin validación espacial. No se inventan alturas futuras ni se completan vacíos con interpolación. Las superficies inundables son estimaciones topográficas, no observaciones satelitales ni alertas oficiales. Las referencias verticales de Cateura son históricas y no certifican el estado actual de las piletas o diques.

## Mantenimiento

GitHub Actions conserva históricos, consulta fuentes, actualiza estadísticas GA4 y publica los tres módulos. Los workflows comparten grupo de concurrencia y reintentan guardado sin push forzado. Los secretos y variables de Analytics se configuran en GitHub, nunca en archivos públicos. El documento LEEME_PRIMERO.txt contiene el procedimiento de publicación.

## Validación local

`node automation/validate-repository.js`, `node automation/validate-integral.js`, `node automation/test-dmh.js`, `node automation/test-history.js`, `python automation/test-pronosticos.py`.

Desarrollado por Ing. Thanya Idoyaga | GEOlab · AEP.
