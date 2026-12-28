/**
 * Pool Schedule Card - constantes compartidas.
 *
 * Tarjeta personalizada de Home Assistant para controlar los distintos modos
 * de encendido de la bomba de la piscina desde una única tarjeta:
 *   - Manual
 *   - Horario (tramos P1-P3)
 *   - Mejores horas (tramos P0-P3)
 *   - Tiempo
 *
 * Licencia: MIT
 */

export const CARD_VERSION = "1.3.1";
export const CARD_TAG = "pool-schedule-card";
export const EDITOR_TAG = "pool-schedule-card-editor";

export const DEFAULT_TITLE = "Piscina";
export const DEFAULT_ICON = "mdi:pool";
export const DEFAULT_NEXT_ATTRIBUTE = "tiempo";
export const DEFAULT_SUMMARY = "auto";

export const SUMMARY_OPTIONS = [
  { value: "auto", label: "Automático (estado siempre; detalles en marcha)" },
  { value: "always", label: "Siempre visible (estado y detalles)" },
  { value: "off", label: "Oculto (sin estado ni resumen)" },
];

export const MODES = ["manual", "horario", "mejores", "tiempo"];

export const MODE_META = {
  manual: {
    label: "Manual",
    shortLabel: "Manual",
    icon: "mdi:power",
    description: "Encendido y apagado directo",
    autoLabel: "Piscina (MANUAL)",
  },
  horario: {
    label: "Horario",
    shortLabel: "Horario",
    icon: "mdi:calendar-clock",
    description: "Tramos con hora de encendido y apagado",
    autoLabel: "Piscina (AUTO)",
  },
  mejores: {
    label: "Mejores horas",
    shortLabel: "Mejores",
    icon: "mdi:currency-eur",
    description: "Filtrado en las horas más económicas",
    autoLabel: "Piscina (AUTO)",
  },
  tiempo: {
    label: "Tiempo",
    shortLabel: "Tiempo",
    icon: "mdi:timer-outline",
    description: "Encendido durante un tiempo determinado",
    autoLabel: "Piscina (AUTO)",
  },
};

export const HORARIO_TRAMOS = [
  { id: "p1", title: "P1" },
  { id: "p2", title: "P2" },
  { id: "p3", title: "P3" },
];

export const MEJORES_TRAMOS = [
  { id: "p0", title: "P0", range: "00:00 – 06:00" },
  { id: "p1", title: "P1", range: "06:00 – 12:00" },
  { id: "p2", title: "P2", range: "12:00 – 18:00" },
  { id: "p3", title: "P3", range: "18:00 – 00:00" },
];

export const DEFAULT_ENTITIES = {
  pump: "switch.bomba_piscina",
  manual_switch: "input_boolean.piscina_manual",
  horario_auto: "input_boolean.piscina_bomba_horaria",
  ...Object.fromEntries(
    HORARIO_TRAMOS.flatMap(({ id }) => [
      [`horario_${id}_enabled`, `input_boolean.piscina_${id}`],
      [`horario_${id}_on`, `input_datetime.piscina_${id}_on`],
      [`horario_${id}_off`, `input_datetime.piscina_${id}_off`],
      [`horario_${id}_timer`, `timer.piscina_tiempo_${id}`],
    ])
  ),
  mejores_auto: "input_boolean.piscina_bomba",
  ...Object.fromEntries(
    MEJORES_TRAMOS.flatMap(({ id }) => [
      [`mejores_${id}_enabled`, `input_boolean.piscina_mejores_${id}`],
      [`mejores_${id}_horas`, `input_number.piscina_horas_${id}`],
      [`mejores_${id}_minutos`, `input_number.piscina_minutos_${id}`],
      [`mejores_${id}_next`, `sensor.piscina_siguiente_hora_${id}`],
      [`mejores_${id}_cycles`, `sensor.piscina_ciclos_${id}`],
      [`mejores_${id}_timer`, `timer.piscina_mejores_${id}_tiempo`],
    ])
  ),
  tiempo_auto: "input_boolean.piscina_tiempo",
  tiempo_horas: "input_number.piscina_tiempo_horas",
  tiempo_minutos: "input_number.piscina_tiempo_minutos",
  tiempo_timer: "timer.piscina_tiempo",

  // Bloque condicional «En marcha» (switch de bomba en Estado y resto informativo)
  pool_state: "sensor.piscina_estado",
  next_start: "sensor.piscina_siguiente_hora_dashboard",
  next_stop: "sensor.piscina_hora_apagado",
  total_timer: "timer.piscina_tiempo_total",
};

export const UNAVAILABLE_STATES = new Set(["unavailable", "unknown"]);
