# Pool Schedule Card

Tarjeta personalizada de Home Assistant para controlar todos los modos de encendido de la bomba de la piscina desde una única tarjeta moderna, con editor visual incluido.

Sustituye las cuatro tarjetas `entities` (Manual, Horario, Mejores horas y Tiempo) por una sola tarjeta con pestañas.

| Paneles ocultos por defecto | Panel desplegado | Solo estado (en reposo) | Tema oscuro | Horario | Editor visual |
| --- | --- | --- | --- | --- | --- |
| ![Paneles de modo ocultos por defecto](docs/preview-collapsed.png) | ![Panel desplegado](docs/preview-highlight.png) | ![Estado de la piscina en reposo](docs/preview-idle.png) | ![Tema oscuro](docs/preview-dark.png) | ![Horario](docs/preview-horario.png) | ![Editor](docs/preview-editor.png) |

## Características

- **Una sola tarjeta** con pestañas para los modos: `Manual`, `Horario`, `Mejores horas` y `Tiempo`.
- **Pestaña del modo activo resaltada**: la pestaña seleccionada se muestra en color sólido, y cualquier otro modo que esté encendido en ese momento aparece con un fondo tintado, texto en color primario y un punto indicador. Así se ve de un vistazo, por ejemplo, que *Mejores horas* está activo aunque estés viendo *Manual*.
- **Estado y resumen «En marcha»**, colocado justo encima de las pestañas de modos (el panel del modo queda siempre debajo de sus pestañas):
  - **Estado**: siempre visible en `auto` y `always`. La fila tiene dos zonas diferenciadas, como el bloque del ventilador de Fanpy Card: la parte izquierda (icono de piscina en verde/rojo + `Piscina`) abre la entidad de la bomba (`pump`), y el botón de power a la derecha enciende o apaga la bomba sin tocar los modos, tramos ni temporizadores. El texto `Encendida`/`Apagada` no se repite en la fila: ya se muestra en la píldora superior y en el estado visual del botón de power.
  - **Ahora**: solo mientras hay algún modo activo o la bomba está encendida. Muestra los modos y tramos activos de todos los modos (aunque no sean la pestaña seleccionada), con su temporizador, ciclos y próxima hora.
  - **Próxima acción**: próxima hora de encendido y de apagado, también solo mientras está en marcha.
  Salvo las dos zonas de **Estado** (abrir la entidad de la bomba y su botón de power), el bloque es solo informativo: los interruptores de modos y tramos siguen en sus pestañas. No incluye clorador ni calidad del agua, que corresponden a [BSV Touch Evo Card](https://github.com/figorr/bsv-touch-evo-card).
- **Cabecera con estado real**: el subtítulo muestra los modo(s) activos y la cuenta atrás del temporizador, y la esquina superior derecha incorpora una **píldora informativa** con el estado de la bomba (`Encendida` en verde, `Apagada` en gris o `No disponible` en rojo), igual que el resto de tarjetas de la suite (BSV Touch Evo Card, Appliance Card, Ecowater Card o Pool Lab Card). El icono comparte su estilo de marca: degradado cian-azul con un anillo pulsante cuando la bomba está encendida.
- **Paneles de modo plegables**: con varias pestañas visibles, los paneles empiezan ocultos para mantener la tarjeta compacta. Mientras están ocultos, ninguna pestaña se muestra en azul sólido; solo se resaltan tintadas las pestañas de modos activos. Al pulsar una pestaña se despliega su panel y esa pestaña pasa a azul sólido; volver a pulsarla lo oculta, y pulsarla de nuevo lo muestra. Al cambiar de vista en Lovelace o volver a montar la tarjeta, los paneles vuelven a ocultarse. Si solo hay un modo visible no hay pestañas y su panel se muestra siempre.
- **Pestañas de solo visualización**: cambiar de pestaña no enciende ni apaga nada; cada modo se activa con su propio interruptor.
- **Controles modernos**:
  - Interruptores tipo *tile* para activar modos y tramos.
  - Horas de encendido/apagado editables: al pulsar se abre el diálogo nativo de Home Assistant (`input_datetime`).
  - Horas y minutos con botones `−` / `+` (o pulsando el valor para abrir sus detalles).
  - Sensores de siguiente hora y de ciclos.
  - Temporizadores con cuenta atrás en vivo, actualizada cada segundo sin reconstruir la tarjeta.
- **Editor visual** en la UI de Home Assistant:
  - Título e icono.
  - Selector de **modos visibles** (con insignia `Oculto` en los grupos de entidades de modos no visibles).
  - **Mostrar estado y resumen**: `Automático` (estado siempre; detalles solo en marcha), `Siempre visible` u `Oculto`.
  - Todas las entidades agrupadas por modo, tramo y **Resumen en marcha**, con autocompletado, estado actual y valor por defecto.
  - Botón para restablecer las entidades por defecto.
- **Overrides por YAML** para cualquier opción o entidad.
- **Sin dependencias externas en tiempo de ejecución**: un único bundle `dist/pool-schedule-card.js` con la tarjeta y el editor.

## Instalación

### Copia local (resource de Lovelace)

1. Copia `dist/pool-schedule-card.js` a la carpeta de tu instalación de Home Assistant:

   ```text
   \\homeassistant\config\www\pool-schedule-card\pool-schedule-card.js
   ```

   (o `/config/www/pool-schedule-card/pool-schedule-card.js` si accedes desde el propio servidor).

2. Registra el recurso en Home Assistant:

   - Ve a **Ajustes → Paneles → ⋮ (menú superior derecho) → Recursos**.
   - Pulsa **Añadir recurso**.
   - URL: `/local/pool-schedule-card/pool-schedule-card.js?v=1`
   - Tipo: **JavaScript Module**.
   - Guarda y recarga el navegador (o la aplicación).

3. Añade una tarjeta nueva en tu panel y elige **Pool Schedule Card**, o añádela en modo YAML:

   ```yaml
   type: custom:pool-schedule-card
   ```

Con la configuración mínima ya usa todas tus entidades actuales y muestra los cuatro modos.

> Al actualizar el archivo en el futuro, incrementa el parámetro de caché (`?v=2`, `?v=3`, etc.) para forzar la recarga.

### HACS (repositorio personalizado)

1. En HACS ve a **Repositorios personalizados** y añade `https://github.com/figorr/pool-schedule-card` como **Dashboard**.
2. Instala **Pool Schedule Card** y recarga el navegador.
3. Añade la tarjeta a tu panel.

## Uso

### Configuración mínima

```yaml
type: custom:pool-schedule-card
```

### Ejemplo con opciones

```yaml
type: custom:pool-schedule-card
title: Piscina
icon: mdi:pool
summary: auto
modes:
  - manual
  - horario
  - tiempo
entities:
  pump: switch.bomba_piscina
```

### Ocultar el estado de la bomba en la cabecera

La entidad `pump` es opcional. Para no mostrar el estado de la bomba, asígnala a cadena vacía (o déjala vacía en el editor visual):

```yaml
type: custom:pool-schedule-card
entities:
  pump: ""
```

## Editor visual

Desde el propio editor de la tarjeta (icono del lápiz) puedes configurar todo sin tocar YAML:

- **Apariencia**: título e icono.
- **Modos visibles**: activa o desactiva cada modo. Los modos desactivados desaparecen de las pestañas de la tarjeta; si solo queda uno, la tarjeta no muestra pestañas. Si se desmarcan todos, la tarjeta muestra un aviso indicando que no hay modos visibles.
- **Entidades**: cada modo y tramo tiene su propio grupo desplegable. Cada campo muestra el estado actual de la entidad en Home Assistant, avisa si la entidad no existe y ofrece el valor por defecto. Los campos que coinciden con su valor por defecto no se escriben en el YAML, por lo que la configuración queda limpia.
- **Restablecer entidades por defecto**: elimina todos los overrides de entidades.

> Los modos visibles afectan únicamente a la interfaz de la tarjeta. Las automatizaciones y el resto de lógica de Home Assistant no se modifican. Las pestañas tampoco activan modos: solo muestran su estado.

## Opciones YAML

| Opción | Tipo | Por defecto | Descripción |
| --- | --- | --- | --- |
| `title` | string | `Piscina` | Título de la tarjeta. |
| `icon` | string | `mdi:pool` | Icono de la cabecera. |
| `modes` | lista | `[manual, horario, mejores, tiempo]` | Modos visibles. Las pestañas se muestran siempre en el orden canónico: `manual`, `horario`, `mejores`, `tiempo`. |
| `next_attribute` | string | `tiempo` | Atributo de los sensores de siguiente hora (modo Mejores horas). |
| `summary` | string | `auto` | Cuándo mostrar el estado y el bloque «En marcha»: `auto` (estado siempre visible; «Ahora» y «Próxima acción» solo con algún modo activo o la bomba encendida), `always` (estado y detalles siempre visibles) u `off` (oculta todo el bloque). También acepta `true`/`false` como alias de `always`/`off`. |
| `entities` | objeto | ver tabla inferior | Overrides de entidades. Cualquier clave omitida usa su valor por defecto. Las cuatro entidades del resumen son opcionales. |

### Entidades por defecto

```yaml
entities:
  pump: switch.bomba_piscina
  manual_switch: input_boolean.piscina_manual

  horario_auto: input_boolean.piscina_bomba_horaria
  horario_p1_enabled: input_boolean.piscina_p1
  horario_p1_on: input_datetime.piscina_p1_on
  horario_p1_off: input_datetime.piscina_p1_off
  horario_p1_timer: timer.piscina_tiempo_p1
  horario_p2_enabled: input_boolean.piscina_p2
  horario_p2_on: input_datetime.piscina_p2_on
  horario_p2_off: input_datetime.piscina_p2_off
  horario_p2_timer: timer.piscina_tiempo_p2
  horario_p3_enabled: input_boolean.piscina_p3
  horario_p3_on: input_datetime.piscina_p3_on
  horario_p3_off: input_datetime.piscina_p3_off
  horario_p3_timer: timer.piscina_tiempo_p3

  mejores_auto: input_boolean.piscina_bomba
  mejores_p0_enabled: input_boolean.piscina_mejores_p0
  mejores_p0_horas: input_number.piscina_horas_p0
  mejores_p0_minutos: input_number.piscina_minutos_p0
  mejores_p0_next: sensor.piscina_siguiente_hora_p0
  mejores_p0_cycles: sensor.piscina_ciclos_p0
  mejores_p0_timer: timer.piscina_mejores_p0_tiempo
  mejores_p1_enabled: input_boolean.piscina_mejores_p1
  mejores_p1_horas: input_number.piscina_horas_p1
  mejores_p1_minutos: input_number.piscina_minutos_p1
  mejores_p1_next: sensor.piscina_siguiente_hora_p1
  mejores_p1_cycles: sensor.piscina_ciclos_p1
  mejores_p1_timer: timer.piscina_mejores_p1_tiempo
  mejores_p2_enabled: input_boolean.piscina_mejores_p2
  mejores_p2_horas: input_number.piscina_horas_p2
  mejores_p2_minutos: input_number.piscina_minutos_p2
  mejores_p2_next: sensor.piscina_siguiente_hora_p2
  mejores_p2_cycles: sensor.piscina_ciclos_p2
  mejores_p2_timer: timer.piscina_mejores_p2_tiempo
  mejores_p3_enabled: input_boolean.piscina_mejores_p3
  mejores_p3_horas: input_number.piscina_horas_p3
  mejores_p3_minutos: input_number.piscina_minutos_p3
  mejores_p3_next: sensor.piscina_siguiente_hora_p3
  mejores_p3_cycles: sensor.piscina_ciclos_p3
  mejores_p3_timer: timer.piscina_mejores_p3_tiempo

  tiempo_auto: input_boolean.piscina_tiempo
  tiempo_horas: input_number.piscina_tiempo_horas
  tiempo_minutos: input_number.piscina_tiempo_minutos
  tiempo_timer: timer.piscina_tiempo

  # Resumen «En marcha» (opcionales; vacío = desactivado)
  pool_state: sensor.piscina_estado
  next_start: sensor.piscina_siguiente_hora_dashboard
  next_stop: sensor.piscina_hora_apagado
  total_timer: timer.piscina_tiempo_total
```

Si `pool_state` se deja vacío, el estado de la piscina se deduce de la entidad `pump` (`Encendida`/`Apagada`). Los sensores de próxima acción sin un valor válido (`--:--`, vacío, desconocido o no disponible) simplemente no se muestran.

### Sobrescribir solo algunas entidades

No hace falta copiar todas: basta con indicar las que cambian.

```yaml
type: custom:pool-schedule-card
entities:
  manual_switch: input_boolean.piscina_manual_nuevo
  mejores_p0_next: sensor.piscina_siguiente_hora_p0_nuevo
```

En el editor visual, los valores que coinciden con los de por defecto se omiten del YAML automáticamente y se muestra una ayuda con el valor por defecto cuando un campo difiere.

## Comportamiento

- **Cabecera**: píldora informativa en la esquina superior derecha con el estado de la bomba (`Encendida`/`Apagada`/`No disponible`) y subtítulo con `Modo(s) activo(s) · Quedan HH:MM:SS` (o `En pausa · HH:MM:SS`). Si la entidad `pump` está vacía, no se muestra la píldora.
- **Pestañas y paneles**: la pestaña cuyo panel está desplegado se muestra en azul sólido; las pestañas de modos encendidos que no tienen su panel desplegado se muestran resaltadas con un tono tintado y un punto, y si hay varios modos activos todos se resaltan. Con dos o más modos visibles, el panel empieza oculto y ninguna pestaña aparece sólida; pulsar una pestaña distinta selecciona ese modo y abre su panel, y pulsar la pestaña ya abierta alterna entre ocultar y mostrar su panel. Al cambiar de vista en Lovelace, navegar con el historial o desmontar y volver a montar la tarjeta, el panel vuelve a quedar oculto. Con un único modo visible no hay pestañas y el panel se muestra siempre.
- **Horario secuencial**: `P1` está siempre habilitado; `P2` solo se habilita cuando el interruptor de `P1` está activo, y `P3` solo cuando el de `P2` está activo. Mientras un tramo está bloqueado, su interruptor, horas y duración aparecen atenuados con un candado y el texto `Requiere P1` o `Requiere P2`, y no se pueden modificar. Es una restricción de la interfaz: las automatizaciones de Home Assistant o Node-RED siguen siendo la fuente de verdad.
- **Estado y resumen «En marcha»** (encima de las pestañas):
  - En `auto`, el **Estado** está siempre visible (en una tarjeta compacta cuando la piscina no está en marcha) y los bloques **Ahora** y **Próxima acción** aparecen solo cuando algún modo está activo o `switch.bomba_piscina` está encendido. `always` muestra estado y detalles siempre; `off` oculta todo el bloque.
  - Si `pool_state` no está disponible, el estado se deduce de la bomba (`Encendida`/`Apagada`).
  - La fila `Piscina` del **Estado** está dividida en dos zonas: la parte izquierda (icono verde/rojo + `Piscina`) abre el diálogo nativo (`hass-more-info`) de la entidad `pump`, y el botón de power de la derecha llama a `switch.toggle` (o `input_boolean.toggle`) para encender o apagar la bomba sin modificar los modos, tramos ni temporizadores. El botón se muestra activo en degradado azul cuando la bomba está encendida y neutro cuando está apagada. El estado textual no se duplica dentro de la fila. Si la entidad `pump` no existe, no está disponible o está vacía, la fila se muestra como texto informativo sin acciones. Con `summary: off` no se muestra el bloque.
  - Los tramos de un modo solo aparecen si ese modo está activo. Si un modo está activo pero no tiene tramos activos, se muestra como `Activado · Sin tramos activos`.
  - Cada tramo activo muestra su temporizador si está en marcha o en pausa; los de *Mejores horas* muestran además la próxima hora y los ciclos.
  - El temporizador total (`total_timer`) solo aparece si está activo o en pausa.
  - Las cuentas atrás del resumen se actualizan cada segundo, igual que las del resto de la tarjeta.
- **Interruptores**: los modos y tramos llaman a `input_boolean.toggle` sobre su entidad; el botón de power del bloque Estado llama a `switch.toggle` sobre la entidad `pump`.
- **Horas y estado de la piscina**: abren el diálogo nativo (`hass-more-info`) de la entidad correspondiente (`input_datetime` o `pump`).
- **Horas/Minutos**: los botones `−` / `+` llaman a `input_number.set_value` respetando `min`, `max` y `step`; pulsar el número abre sus detalles.
- **Temporizadores**: se calcula el tiempo restante con `finishes_at` (activo) o `remaining` (en pausa) y se actualiza cada segundo mientras haya algún temporizador activo.
- **Modos**: el modo activo se detecta con los interruptores `manual_switch`, `horario_auto`, `mejores_auto` y `tiempo_auto`; al abrir la tarjeta se selecciona la primera pestaña visible que esté activa.

## Desarrollo

El proyecto usa Rollup para generar un único bundle ES en `dist/pool-schedule-card.js` a partir de los módulos de `src/`.

```bash
npm install
npm run build      # limpia y genera dist/pool-schedule-card.js
npm run watch      # reconstruye al cambiar src/
npm run lint       # ESLint sobre src/ y tests/
npm test           # pruebas unitarias con node:test
npm run dev        # servidor local del harness de desarrollo
```

Con `npm run dev` se levanta un servidor en `http://127.0.0.1:8765/dev/` con estados simulados de Home Assistant. Parámetros útiles:

- `?scenario=horario|mejores|tiempo|manual|mixto`
- `?theme=light|dark`
- `?editor=1` (y `?open=manual,mejores` para desplegar grupos)
- `?config={"modes":["manual","tiempo"]}`

### Estructura del repositorio

```text
pool-schedule-card/
├─ .github/workflows/     # lint.yml (lint + tests + build) y release.yml (semantic-release + ZIP)
├─ dev/                   # harness de previsualización con Home Assistant simulado
├─ dist/                  # bundle generado (no versionado; se adjunta en cada release)
├─ docs/                  # capturas para el README
├─ examples/              # YAML de ejemplo para el panel
├─ scripts/               # actualización de versión y servidor de desarrollo
├─ src/
│  ├─ config.js                   # resolución de configuración y overrides YAML
│  ├─ constants.js                # modos, entidades por defecto y versión
│  ├─ editor-schema.js            # grupos y campos del editor visual
│  ├─ format.js                   # formato de estados, horas y temporizadores
│  ├─ pool-schedule-card.js       # tarjeta (entrada del bundle)
│  ├─ pool-schedule-card-editor.js# editor visual
│  └─ styles.js                   # CSS de tarjeta y editor
└─ tests/                 # pruebas unitarias (node:test)
```

## Licencia

MIT. Consulta [LICENSE](LICENSE).
