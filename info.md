# Pool Schedule Card

Tarjeta personalizada de Home Assistant para controlar todos los modos de encendido de la bomba de la piscina desde una única tarjeta con pestañas.

![Pool Schedule Card](docs/preview-highlight.png)

## Lo más destacado

- **Una sola tarjeta** para los modos Manual, Horario, Mejores horas y Tiempo.
- **Pestaña del modo activo resaltada**: si otro modo está encendido mientras ves una pestaña distinta, su pestaña se muestra tintada con un punto indicador.
- **Cabecera con estado real** de la bomba, modos activos y cuenta atrás del temporizador.
- **Bloque «En marcha»**: resumen informativo condicional con el estado de la piscina, los modos y tramos activos (temporizadores, ciclos y próxima hora) y la próxima acción (encendido/apagado). Se muestra en automático cuando hay un modo activo o la bomba encendida, o siempre si lo prefieres; configurable en `auto`, `always` u `off`.
- **Controles modernos**: tiles para interruptores, horas que abren el diálogo nativo de HA, botones `−`/`+` para horas y minutos, y sensores de siguiente hora y ciclos.
- **Editor visual** para título, icono, modos visibles y todas las entidades (con autocompletado, estado actual y valores por defecto).
- **Overrides por YAML** para cualquier opción o entidad.
- **Sin dependencias externas** en tiempo de ejecución: un único archivo JavaScript.

## Configuración mínima

```yaml
type: custom:pool-schedule-card
```

Consulta el [README](README.md) para la instalación y todas las opciones.
