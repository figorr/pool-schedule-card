import {
  DEFAULT_ENTITIES,
  DEFAULT_ICON,
  DEFAULT_NEXT_ATTRIBUTE,
  DEFAULT_SUMMARY,
  DEFAULT_TITLE,
  EDITOR_TAG,
  MODE_META,
  MODES,
  SUMMARY_OPTIONS,
} from "./constants.js";
import { EDITOR_FIELDS, EDITOR_GROUPS } from "./editor-schema.js";
import { resolveConfig } from "./config.js";
import { escapeHtml, translateState } from "./format.js";
import { EDITOR_CSS } from "./styles.js";

function editorModeRow(mode) {
  const meta = MODE_META[mode];
  return `
    <label class="mode-row">
      <span class="mode-icon"><ha-icon icon="${meta.icon}"></ha-icon></span>
      <span class="mode-text">
        <span class="mode-name">${escapeHtml(meta.label)}</span>
        <span class="mode-desc">${escapeHtml(meta.description)}</span>
      </span>
      <input type="checkbox" data-mode="${mode}" />
      <span class="switch" aria-hidden="true"></span>
    </label>`;
}

class PoolScheduleCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._hass = null;
    this._config = {};
    this._built = false;
    this._datalistsReady = false;
    this._dlPrefix = `psc-dl-${Math.random().toString(36).slice(2, 8)}`;
    this._datalists = {};
    this._statusRaf = null;

    this.shadowRoot.addEventListener("input", (ev) => this._handleInput(ev));
    this.shadowRoot.addEventListener("change", (ev) => this._handleChange(ev));
    this.shadowRoot.addEventListener("click", (ev) => this._handleClick(ev));
    this.shadowRoot.addEventListener("focusin", (ev) => {
      const target = ev.target;
      if (target instanceof HTMLElement && target.dataset?.entityKey) {
        this._refreshDatalists();
      }
    });
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._built) return;
    if (!this._datalistsReady) {
      this._datalistsReady = true;
      this._refreshDatalists();
    }
    if (this._statusRaf) return;
    this._statusRaf = requestAnimationFrame(() => {
      this._statusRaf = null;
      this._refreshStatuses();
    });
  }

  get hass() {
    return this._hass;
  }

  connectedCallback() {
    if (!this._built) return;
    if (this._hass && !this._datalistsReady) {
      this._datalistsReady = true;
      this._refreshDatalists();
    }
    this._refreshStatuses();
  }

  disconnectedCallback() {
    if (this._statusRaf) {
      cancelAnimationFrame(this._statusRaf);
      this._statusRaf = null;
    }
  }

  setConfig(config) {
    this._config = config && typeof config === "object" ? config : {};
    if (!this._built) this._build();
    this._sync();
  }

  /* ---------------------------- Construcción ---------------------------- */

  _build() {
    const appearance = `
      <section>
        <h3 class="section-title">Apariencia</h3>
        <label class="field">
          <span class="field-label">Título</span>
          <input class="text-input" type="text" data-prop="title" placeholder="${escapeHtml(DEFAULT_TITLE)}" autocomplete="off" />
        </label>
        <label class="field">
          <span class="field-label">Icono</span>
          <input class="text-input" type="text" data-prop="icon" placeholder="${escapeHtml(DEFAULT_ICON)}" autocomplete="off" spellcheck="false" />
          <span class="field-help">Nombre de un icono de Material Design, por ejemplo <code>mdi:pool</code>.</span>
        </label>
      </section>`;

    const modes = `
      <section>
        <h3 class="section-title">Modos visibles</h3>
        <div class="section-desc">Elige qué modos quieres que aparezcan en la tarjeta. Puedes cambiarlo cuando quieras desde este editor.</div>
        <div class="modes">${MODES.map((mode) => editorModeRow(mode)).join("")}</div>
        <div class="warning" id="modes-warning" hidden>
          <ha-icon icon="mdi:alert-circle-outline"></ha-icon>
          <span>No hay ningún modo seleccionado. La tarjeta se mostrará vacía hasta que actives al menos uno.</span>
        </div>
      </section>`;

    const summaryOptions = SUMMARY_OPTIONS.map(
      (option) => `<option value="${escapeHtml(option.value)}">${escapeHtml(option.label)}</option>`
    ).join("");
    const summary = `
      <section>
        <h3 class="section-title">Estado y resumen</h3>
        <div class="section-desc">La tarjeta muestra siempre el estado de la piscina en verde o rojo y, mientras está en marcha, un bloque con los tramos activos y la próxima acción. La fila de Estado tiene dos zonas: una abre la entidad de la bomba y el botón de power la enciende o apaga; los modos y tramos se siguen controlando desde sus pestañas.</div>
        <label class="field">
          <span class="field-label">Mostrar estado y resumen</span>
          <select class="text-input" data-prop="summary">${summaryOptions}</select>
          <span class="field-help">En automático el estado está siempre visible; los detalles (Ahora y Próxima acción) solo aparecen con algún modo activo o la bomba encendida.</span>
        </label>
      </section>`;

    const entities = `
      <section>
        <h3 class="section-title">Entidades</h3>
        <div class="section-desc">Los valores por defecto ya funcionan con tu instalación. Cambia una entidad solo si algún día renombras tus helpers o sensores; si un campo coincide con el valor por defecto no se guarda en el YAML.</div>
        <div class="groups">${EDITOR_GROUPS.map((group) => this._renderGroup(group)).join("")}</div>
      </section>`;

    const footer = `
      <div class="editor-footer">
        <button type="button" class="reset-button" data-action="reset-entities">Restablecer entidades por defecto</button>
      </div>`;

    const datalistDomains = ["switch", "input_boolean", "input_datetime", "input_number", "sensor", "timer"];
    const datalists = datalistDomains
      .map((domain) => `<datalist id="${this._dlPrefix}-${domain}" data-domain="${domain}"></datalist>`)
      .join("");

    this.shadowRoot.innerHTML = `
      <style>${EDITOR_CSS}</style>
      <div class="editor">${appearance}${modes}${summary}${entities}${footer}</div>
      ${datalists}`;

    this._datalists = {};
    this.shadowRoot.querySelectorAll("datalist[data-domain]").forEach((dl) => {
      this._datalists[dl.dataset.domain] = dl;
    });
    this._built = true;
  }

  _renderGroup(group) {
    const badge = group.mode
      ? `<span class="badge" data-mode-badge="${group.mode}" hidden>Oculto</span>`
      : "";
    const fields = (group.fields || []).map((field) => this._renderField(field)).join("");
    const subgroups = (group.groups || [])
      .map(
        (subgroup) => `
        <details class="subgroup">
          <summary class="subgroup-summary">
            <span class="subgroup-title"><ha-icon icon="${subgroup.icon}"></ha-icon>${escapeHtml(subgroup.title)}</span>
            <span class="chevron"><ha-icon icon="mdi:chevron-right"></ha-icon></span>
          </summary>
          <div class="subgroup-content">${(subgroup.fields || []).map((field) => this._renderField(field)).join("")}</div>
        </details>`
      )
      .join("");

    return `
      <details class="group" data-group="${group.id}" ${group.id === "general" ? "open" : ""}>
        <summary class="group-summary">
          <span class="group-title">
            <span class="group-icon"><ha-icon icon="${group.icon}"></ha-icon></span>
            ${escapeHtml(group.title)}
          </span>
          <span class="group-tail">${badge}<span class="chevron"><ha-icon icon="mdi:chevron-right"></ha-icon></span></span>
        </summary>
        <div class="group-content">${fields}${subgroups}</div>
      </details>`;
  }

  _renderField(field) {
    const defaultValue = field.prop
      ? field.key === "next_attribute"
        ? DEFAULT_NEXT_ATTRIBUTE
        : ""
      : DEFAULT_ENTITIES[field.key] || "";
    const placeholder = field.placeholder || (field.optional ? "Ninguna (opcional)" : defaultValue);
    const inputAttrs = field.prop
      ? `data-prop="${field.key}"`
      : `data-entity-key="${field.key}" list="${this._dlPrefix}-${field.domain}"`;
    const help = field.help ? `<span class="field-help">${escapeHtml(field.help)}</span>` : "";
    const meta = field.prop
      ? ""
      : `
        <span class="field-meta">
          <span class="field-status" data-status-for="${field.key}"></span>
          <span class="field-default" data-default-for="${field.key}" hidden></span>
        </span>`;
    return `
      <label class="field">
        <span class="field-label">${escapeHtml(field.label)}</span>
        <input class="text-input" type="text" ${inputAttrs} placeholder="${escapeHtml(placeholder)}" autocomplete="off" spellcheck="false" />
        ${help}${meta}
      </label>`;
  }

  /* ------------------------------ Sincronización ------------------------------ */

  _sync() {
    if (!this._built) return;
    const resolved = resolveConfig(this._config);
    const active = this.shadowRoot.activeElement;

    this.shadowRoot.querySelectorAll("[data-prop]").forEach((input) => {
      if (input === active) return;
      const prop = input.dataset.prop;
      if (prop === "title") input.value = resolved.title;
      else if (prop === "icon") input.value = resolved.icon;
      else if (prop === "next_attribute") input.value = resolved.nextAttribute;
      else if (prop === "summary") input.value = resolved.summary;
    });

    this.shadowRoot.querySelectorAll("input[data-mode]").forEach((input) => {
      input.checked = resolved.modes.includes(input.dataset.mode);
    });

    this.shadowRoot.querySelectorAll("input[data-entity-key]").forEach((input) => {
      if (input === active) return;
      input.value = resolved.entities[input.dataset.entityKey] ?? "";
    });

    this.shadowRoot.querySelectorAll("[data-mode-badge]").forEach((badge) => {
      badge.hidden = resolved.modes.includes(badge.dataset.modeBadge);
    });

    const warning = this.shadowRoot.getElementById("modes-warning");
    if (warning) warning.hidden = resolved.modes.length > 0;

    this._refreshStatuses();
  }

  _refreshStatuses() {
    if (!this._built) return;
    const root = this.shadowRoot;
    const hass = this._hass;

    root.querySelectorAll("input[data-entity-key]").forEach((input) => {
      const key = input.dataset.entityKey;
      const field = EDITOR_FIELDS[key] || {};
      const entity = input.value.trim();
      const status = root.querySelector(`[data-status-for="${key}"]`);
      const defaultEl = root.querySelector(`[data-default-for="${key}"]`);
      const defaultValue = DEFAULT_ENTITIES[key] ?? "";

      let text = "";
      let cls = "field-status";
      if (!entity) {
        if (field.optional) {
          text = "Desactivado (sin entidad)";
          cls += " muted";
        } else {
          text = "Sin configurar";
          cls += " warn";
        }
      } else if (!hass) {
        text = "Esperando conexión con Home Assistant…";
      } else {
        const st = hass.states[entity];
        if (st) {
          const friendly = st.attributes?.friendly_name ? ` · ${st.attributes.friendly_name}` : "";
          text = `Estado actual: ${translateState(st.state)}${friendly}`;
        } else {
          text = "No se encuentra esa entidad en Home Assistant";
          cls += " error";
        }
      }

      if (status) {
        status.textContent = text;
        status.className = cls;
      }
      if (defaultEl) {
        const showDefault = Boolean(defaultValue) && entity !== defaultValue;
        defaultEl.hidden = !showDefault;
        defaultEl.textContent = showDefault ? `Por defecto: ${defaultValue}` : "";
      }
    });
  }

  _refreshDatalists() {
    const hass = this._hass;
    if (!hass || !this._built) return;
    for (const [domain, datalist] of Object.entries(this._datalists)) {
      const prefix = `${domain}.`;
      const items = Object.values(hass.states)
        .filter((st) => st.entity_id && st.entity_id.startsWith(prefix))
        .sort((a, b) => a.entity_id.localeCompare(b.entity_id));
      datalist.innerHTML = items
        .map((st) => {
          const friendly = st.attributes?.friendly_name || "";
          return `<option value="${escapeHtml(st.entity_id)}">${escapeHtml(friendly)}</option>`;
        })
        .join("");
    }
  }

  /* ------------------------------- Eventos ------------------------------- */

  _updateConfig(mutator) {
    const next = JSON.parse(JSON.stringify(this._config || {}));
    mutator(next);
    this._config = next;
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: next },
        bubbles: true,
        composed: true,
      })
    );
  }

  _handleInput(ev) {
    const target = ev.target;
    if (!(target instanceof HTMLInputElement) && !(target instanceof HTMLSelectElement)) return;
    if (target.dataset.prop) {
      this._setTopLevel(target.dataset.prop, target.value);
    } else if (target.dataset.entityKey) {
      this._setEntity(target.dataset.entityKey, target.value);
      this._refreshStatuses();
    }
  }

  _handleChange(ev) {
    const target = ev.target;
    if (!(target instanceof HTMLInputElement) || !target.dataset.mode) return;
    const selected = new Set(resolveConfig(this._config).modes);
    if (target.checked) selected.add(target.dataset.mode);
    else selected.delete(target.dataset.mode);
    const modes = MODES.filter((mode) => selected.has(mode));
    this._updateConfig((cfg) => {
      if (modes.length === MODES.length) delete cfg.modes;
      else cfg.modes = modes;
    });
    this._sync();
  }

  _handleClick(ev) {
    const el = ev.target instanceof Element ? ev.target.closest("[data-action]") : null;
    if (!el || el.dataset.action !== "reset-entities") return;
    this._updateConfig((cfg) => {
      delete cfg.entities;
    });
    this._sync();
  }

  _setTopLevel(prop, rawValue) {
    const value = String(rawValue ?? "").trim();
    this._updateConfig((cfg) => {
      if (prop === "next_attribute") {
        if (!value || value === DEFAULT_NEXT_ATTRIBUTE) delete cfg.next_attribute;
        else cfg.next_attribute = value;
      } else if (prop === "title") {
        if (!value || value === DEFAULT_TITLE) delete cfg.title;
        else cfg.title = value;
      } else if (prop === "icon") {
        if (!value || value === DEFAULT_ICON) delete cfg.icon;
        else cfg.icon = value;
      } else if (prop === "summary") {
        if (!value || value === DEFAULT_SUMMARY) delete cfg.summary;
        else cfg.summary = value;
      } else if (!value) {
        delete cfg[prop];
      } else {
        cfg[prop] = value;
      }
    });
  }

  _setEntity(key, rawValue) {
    const value = String(rawValue ?? "").trim();
    this._updateConfig((cfg) => {
      const entities =
        cfg.entities && typeof cfg.entities === "object" && !Array.isArray(cfg.entities)
          ? { ...cfg.entities }
          : {};
      if (value === (DEFAULT_ENTITIES[key] ?? "")) delete entities[key];
      else entities[key] = value;
      if (Object.keys(entities).length) cfg.entities = entities;
      else delete cfg.entities;
    });
  }
}

if (!customElements.get(EDITOR_TAG)) {
  customElements.define(EDITOR_TAG, PoolScheduleCardEditor);
}

export { PoolScheduleCardEditor };
