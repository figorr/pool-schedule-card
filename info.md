# Pool Schedule Card

Tarjeta personalizada de Home Assistant para controlar todos los modos de encendido de la bomba de la piscina desde una única tarjeta con pestañas.

![Pool Schedule Card](docs/preview-collapsed.png)

## Lo más destacado

- **Una sola tarjeta** para los modos Manual, Horario, Mejores horas y Tiempo.
- **Pestaña del modo activo resaltada**: si otro modo está encendido mientras ves una pestaña distinta, su pestaña se muestra tintada con un punto indicador.
- **Paneles de modo plegables**: por defecto los paneles empiezan ocultos y ninguna pestaña se muestra en azul sólido; pulsar una pestaña despliega su panel y lo resalta en sólido, y volver a pulsarla lo oculta. Al cambiar de vista en Lovelace vuelven a quedar ocultos. Con un solo modo visible, el panel se muestra siempre.
- **Horario secuencial**: P2 solo se habilita con P1 activo y P3 con P2 activo; los tramos bloqueados aparecen atenuados con un candado y no se pueden configurar.
- **Cabecera con estado real**: píldora informativa con el estado de la bomba (`Encendida`/`Apagada`/`No disponible`), modos activos y cuenta atrás del temporizador.
- **Estado y bloque «En marcha»**, encima de las pestañas de modos: el estado de la piscina está siempre visible mediante el icono verde/rojo, la píldora de cabecera y una fila dividida en dos zonas: una abre la entidad de la bomba y otra con un botón de power la enciende o apaga sin tocar los modos ni los tramos. Cuando hay un modo activo o la bomba encendida, se añaden los modos y tramos activos (temporizadores, ciclos y próxima hora) y la próxima acción (encendido/apagado). Configurable en `auto`, `always` u `off`.
- **Controles modernos**: tiles para interruptores, horas que abren el diálogo nativo de HA, botones `−`/`+` para horas y minutos, y sensores de siguiente hora y ciclos.
- **Editor visual** para título, icono, modos visibles, visibilidad del estado/resumen y todas las entidades (con autocompletado, estado actual y valores por defecto).
- **Overrides por YAML** para cualquier opción o entidad.
- **Sin dependencias externas** en tiempo de ejecución: un único archivo JavaScript.

## Configuración mínima

```yaml
type: custom:pool-schedule-card
```

Consulta el [README](README.md) para la instalación y todas las opciones.
