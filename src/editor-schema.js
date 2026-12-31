import { HORARIO_TRAMOS, MEJORES_TRAMOS, MODE_META } from "./constants.js";

export const EDITOR_GROUPS = [
  {
    id: "general",
    title: "General",
    icon: "mdi:information-outline",
    fields: [
      {
        key: "pump",
        label: "Estado de la bomba (opcional)",
        domain: "switch",
        optional: true,
        help: "Se usa en la cabecera (píldora de estado e icono) para mostrar si la bomba está encendida. Déjalo vacío para ocultar el estado de la bomba.",
      },
    ],
  },
  {
    id: "manual",
    title: "Manual",
    icon: MODE_META.manual.icon,
    mode: "manual",
    fields: [
      {
        key: "manual_switch",
        label: "Interruptor del modo manual",
        domain: "input_boolean",
      },
    ],
  },
  {
    id: "horario",
    title: "Horario",
    icon: MODE_META.horario.icon,
    mode: "horario",
    fields: [
      {
        key: "horario_auto",
        label: "Interruptor general — Piscina (AUTO)",
        domain: "input_boolean",
      },
    ],
    groups: HORARIO_TRAMOS.map((tramo) => ({
      id: `horario_${tramo.id}`,
      title: `Tramo ${tramo.title}`,
      icon: "mdi:clock-outline",
      fields: [
        { key: `horario_${tramo.id}_enabled`, label: "Activar tramo", domain: "input_boolean" },
        { key: `horario_${tramo.id}_on`, label: "Hora de encendido (ON)", domain: "input_datetime" },
        { key: `horario_${tramo.id}_off`, label: "Hora de apagado (OFF)", domain: "input_datetime" },
        { key: `horario_${tramo.id}_timer`, label: "Temporizador de duración", domain: "timer" },
      ],
    })),
  },
  {
    id: "mejores",
    title: "Mejores horas",
    icon: MODE_META.mejores.icon,
    mode: "mejores",
    fields: [
      {
        key: "mejores_auto",
        label: "Interruptor general — Piscina (AUTO)",
        domain: "input_boolean",
      },
      {
        key: "next_attribute",
        label: "Atributo de la siguiente hora",
        prop: true,
        placeholder: "tiempo",
        help: "Atributo de los sensores «Siguiente hora» que contiene la hora calculada. Por defecto: tiempo.",
      },
    ],
    groups: MEJORES_TRAMOS.map((tramo) => ({
      id: `mejores_${tramo.id}`,
      title: `Tramo ${tramo.title} · ${tramo.range}`,
      icon: "mdi:cash-clock",
      fields: [
        { key: `mejores_${tramo.id}_enabled`, label: "Activar tramo", domain: "input_boolean" },
        { key: `mejores_${tramo.id}_horas`, label: "Horas de filtrado", domain: "input_number" },
        { key: `mejores_${tramo.id}_minutos`, label: "Minutos de filtrado", domain: "input_number" },
        { key: `mejores_${tramo.id}_next`, label: "Sensor siguiente hora", domain: "sensor" },
        { key: `mejores_${tramo.id}_cycles`, label: "Sensor de ciclos", domain: "sensor" },
        { key: `mejores_${tramo.id}_timer`, label: "Temporizador de duración", domain: "timer" },
      ],
    })),
  },
  {
    id: "tiempo",
    title: "Tiempo",
    icon: MODE_META.tiempo.icon,
    mode: "tiempo",
    fields: [
      {
        key: "tiempo_auto",
        label: "Interruptor general — Piscina (AUTO)",
        domain: "input_boolean",
      },
    ],
    groups: [
      {
        id: "tiempo_valores",
        title: "Configuración de tiempo",
        icon: "mdi:timer-outline",
        fields: [
          { key: "tiempo_horas", label: "Horas", domain: "input_number" },
          { key: "tiempo_minutos", label: "Minutos", domain: "input_number" },
          { key: "tiempo_timer", label: "Temporizador de duración", domain: "timer" },
        ],
      },
    ],
  },
  {
    id: "resumen",
    title: "Resumen en marcha",
    icon: "mdi:play-circle-outline",
    fields: [
      {
        key: "pool_state",
        label: "Estado de la piscina",
        domain: "sensor",
        optional: true,
        help: "Sensor con el estado global (Encendida/Apagada). Si se deja vacío se usa el estado de la bomba.",
      },
      {
        key: "next_start",
        label: "Próxima hora de encendido",
        domain: "sensor",
        optional: true,
        help: "Se muestra en «Próxima acción» cuando tiene una hora válida.",
      },
      {
        key: "next_stop",
        label: "Próxima hora de apagado",
        domain: "sensor",
        optional: true,
        help: "Se muestra en «Próxima acción» cuando tiene una hora válida.",
      },
      {
        key: "total_timer",
        label: "Temporizador total",
        domain: "timer",
        optional: true,
        help: "Temporizador con el tiempo total restante. Solo se muestra si está activo o en pausa.",
      },
    ],
  },
];

export const EDITOR_FIELDS = {};
for (const group of EDITOR_GROUPS) {
  for (const field of group.fields || []) EDITOR_FIELDS[field.key] = field;
  for (const subgroup of group.groups || []) {
    for (const field of subgroup.fields || []) EDITOR_FIELDS[field.key] = field;
  }
}
