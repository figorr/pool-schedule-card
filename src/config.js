import {
  DEFAULT_ENTITIES,
  DEFAULT_ICON,
  DEFAULT_NEXT_ATTRIBUTE,
  DEFAULT_SUMMARY,
  DEFAULT_TITLE,
  MODES,
  SUMMARY_OPTIONS,
} from "./constants.js";

const SUMMARY_VALUES = new Set(SUMMARY_OPTIONS.map((option) => option.value));

function resolveSummary(value) {
  if (typeof value === "boolean") return value ? "always" : "off";
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (SUMMARY_VALUES.has(normalized)) return normalized;
  }
  return DEFAULT_SUMMARY;
}

/**
 * Resuelve la configuración de la tarjeta combinando los valores por defecto
 * con los overrides de YAML.
 *
 * - `entities`: mapa plano rol -> entity_id. Una cadena vacía desactiva la
 *   entidad (por ejemplo `pump: ""` oculta el estado de la bomba).
 * - `modes`: lista de modos visibles; si se omite se muestran todos.
 */
export function resolveConfig(config) {
  const cfg = config && typeof config === "object" ? config : {};
  const rawEntities =
    cfg.entities && typeof cfg.entities === "object" && !Array.isArray(cfg.entities)
      ? cfg.entities
      : {};

  const entities = {};
  for (const key of Object.keys(DEFAULT_ENTITIES)) {
    entities[key] = Object.prototype.hasOwnProperty.call(rawEntities, key)
      ? rawEntities[key] == null
        ? ""
        : String(rawEntities[key]).trim()
      : DEFAULT_ENTITIES[key];
  }

  let modes;
  if (Array.isArray(cfg.modes)) {
    const wanted = new Set(cfg.modes);
    modes = MODES.filter((mode) => wanted.has(mode));
  } else {
    modes = [...MODES];
  }

  return {
    title: typeof cfg.title === "string" && cfg.title.trim() ? cfg.title.trim() : DEFAULT_TITLE,
    icon: typeof cfg.icon === "string" && cfg.icon.trim() ? cfg.icon.trim() : DEFAULT_ICON,
    modes,
    nextAttribute:
      typeof cfg.next_attribute === "string" && cfg.next_attribute.trim()
        ? cfg.next_attribute.trim()
        : DEFAULT_NEXT_ATTRIBUTE,
    summary: resolveSummary(cfg.summary),
    entities,
  };
}
