import "./pool-schedule-card-editor.js";
import {
  CARD_TAG,
  CARD_VERSION,
  DEFAULT_ICON,
  DEFAULT_TITLE,
  EDITOR_TAG,
  HORARIO_TRAMOS,
  MEJORES_TRAMOS,
  MODE_META,
  MODES,
  UNAVAILABLE_STATES,
} from "./constants.js";
import { resolveConfig } from "./config.js";
import {
  decimalPlaces,
  escapeHtml,
  formatDatetimeState,
  formatNumber,
  timerInfo,
  toFinite,
} from "./format.js";
import { CARD_CSS } from "./styles.js";

class PoolScheduleCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = null;
    this._hass = null;
    this._resolved = null;
    this._selectedMode = null;
    this._panelOpen = false;
    this._lastSig = null;
    this._forceRender = false;
    this._raf = null;
    this._ticker = null;
    this._connected = false;
    this._onLocationChange = () => {
      if (!this._panelOpen) return;
      this._panelOpen = false;
      this._requestRender(true);
    };
    this.shadowRoot.addEventListener("click", (ev) => this._handleClick(ev));
  }

  setConfig(config) {
    if (!config || typeof config !== "object" || Array.isArray(config)) {
      throw new Error("La configuración de pool-schedule-card no es válida");
    }
    this._config = config;
    this._panelOpen = false;
    this._lastSig = null;
    this._requestRender(true);
  }

  set hass(hass) {
    this._hass = hass;
    this._requestRender();
  }

  get hass() {
    return this._hass;
  }

  connectedCallback() {
    this._connected = true;
    window.addEventListener("location-changed", this._onLocationChange);
    window.addEventListener("hashchange", this._onLocationChange);
    window.addEventListener("popstate", this._onLocationChange);
    this._requestRender(true);
  }

  disconnectedCallback() {
    this._connected = false;
    // Al salir de la vista o desmontar la tarjeta, los paneles vuelven a ocultarse.
    this._panelOpen = false;
    window.removeEventListener("location-changed", this._onLocationChange);
    window.removeEventListener("hashchange", this._onLocationChange);
    window.removeEventListener("popstate", this._onLocationChange);
    if (this._ticker) {
      clearInterval(this._ticker);
      this._ticker = null;
    }
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = null;
    }
  }

  getCardSize() {
    const r = this._resolved || resolveConfig(this._config || {});
    const mode = this._selectedMode && r.modes.includes(this._selectedMode) ? this._selectedMode : r.modes[0];
    const sizes = { manual: 5, horario: 15, mejores: 25, tiempo: 8 };
    const collapsed = r.modes.length > 1 && !this._panelOpen;
    const size = r.modes.length === 0 ? 4 : collapsed ? 3 : sizes[mode] || 5;
    if (!this._hass || r.summary === "off") return size;
    return size + (this._summaryPoolStatus(r) ? 2 : 0) + (this._summaryVisible(r) ? 5 : 0);
  }

  /* ----------------------------- Render ----------------------------- */

  _requestRender(force = false) {
    if (force) this._forceRender = true;
    if (this._raf) return;
    this._raf = requestAnimationFrame(() => {
      this._raf = null;
      this._render();
    });
  }

  _render() {
    if (!this._config || !this._hass) return;
    const r = resolveConfig(this._config);

    if (!r.modes.includes(this._selectedMode)) {
      const activeVisible = r.modes.filter((mode) => this._isModeActive(r, mode));
      this._selectedMode = activeVisible[0] || r.modes[0] || null;
    }

    const ticking = this._hasActiveTimer(r);
    this._syncTicker(ticking);

    const sig = this._signature(r);
    if (!this._forceRender && sig === this._lastSig) {
      if (ticking) this._updateCountdowns(r);
      return;
    }

    this._forceRender = false;
    this._lastSig = sig;
    this._resolved = r;
    this.shadowRoot.innerHTML = `<style>${CARD_CSS}</style>${this._template(r)}`;
  }

  _syncTicker(needed) {
    const shouldTick = needed && this._connected;
    if (shouldTick && !this._ticker) {
      this._ticker = setInterval(() => this._requestRender(), 1000);
    } else if (!shouldTick && this._ticker) {
      clearInterval(this._ticker);
      this._ticker = null;
    }
  }

  _signature(r) {
    const parts = [
      this._selectedMode || "",
      this._panelOpen ? "open" : "closed",
      r.title,
      r.icon,
      r.modes.join(","),
      r.nextAttribute,
      r.summary,
      JSON.stringify(r.entities),
    ];
    const seen = new Set();
    for (const entity of Object.values(r.entities)) {
      if (!entity || seen.has(entity)) continue;
      seen.add(entity);
      const st = this._hass.states[entity];
      if (!st) {
        parts.push(`${entity}:missing`);
        continue;
      }
      const a = st.attributes || {};
      parts.push(
        [
          entity,
          st.state,
          a.min,
          a.max,
          a.step,
          a.finishes_at,
          a.remaining,
          a.has_date,
          a.has_time,
          a[r.nextAttribute],
        ].join("|")
      );
    }
    return parts.join("~");
  }

  _template(r) {
    const summary = this._renderSummary(r);
    let body = "";
    if (r.modes.length === 0) {
      body = `
        ${summary}
        <div class="empty">
          <ha-icon icon="mdi:eye-off-outline"></ha-icon>
          <strong>No hay modos visibles</strong>
          <span>Activa al menos un modo desde el editor de la tarjeta.</span>
        </div>`;
    } else {
      const selected = this._selectedMode || r.modes[0];
      const meta = MODE_META[selected];
      const collapsible = r.modes.length > 1;
      const panelOpen = !collapsible || this._panelOpen;
      const tabs = collapsible ? this._renderTabs(r, selected) : "";
      const panel = panelOpen
        ? `<div class="panel" role="tabpanel" aria-label="${escapeHtml(meta.label)}">${this._renderMode(r, selected)}</div>`
        : "";
      body = `${summary}${tabs}${panel}`;
    }
    return `<ha-card><div class="card-content">${this._renderHeader(r)}${body}</div></ha-card>`;
  }

  _renderHeader(r) {
    const pumpEntity = r.entities.pump;
    const pumpState = pumpEntity ? this._hass.states[pumpEntity] : null;
    let pumpOn = false;
    let pumpPill = "";

    if (pumpEntity) {
      if (!pumpState || UNAVAILABLE_STATES.has(pumpState.state)) {
        pumpPill = `<span class="status tone-red" title="Bomba no disponible" aria-label="Bomba: no disponible"><span class="status-dot"></span>No disponible</span>`;
      } else {
        pumpOn = pumpState.state === "on";
        pumpPill = pumpOn
          ? `<span class="status tone-green on" title="Bomba encendida" aria-label="Bomba: encendida"><span class="status-dot"></span>Encendida</span>`
          : `<span class="status tone-grey" title="Bomba apagada" aria-label="Bomba: apagada"><span class="status-dot"></span>Apagada</span>`;
      }
    }

    const activeModes = MODES.filter((mode) => this._isModeActive(r, mode)).map((mode) => MODE_META[mode].label);
    const staticText = activeModes.length ? activeModes.join(" + ") : "Sin modo activo";

    const timer = this._getHeaderTimer(r);
    const timerHtml = timer
      ? `<span class="subtitle-sep"> · </span><span data-header-timer>${escapeHtml(this._headerTimerText(timer))}</span>`
      : "";

    return `
      <div class="header">
        <div class="header-icon ${pumpOn ? "on" : ""}">
          <ha-icon icon="${escapeHtml(r.icon)}"></ha-icon>
        </div>
        <div class="header-text">
          <div class="title">${escapeHtml(r.title)}</div>
          <div class="subtitle">${escapeHtml(staticText)}${timerHtml}</div>
        </div>
        ${pumpPill}
      </div>`;
  }

  _renderTabs(r, selected) {
    const buttons = r.modes
      .map((mode) => {
        const meta = MODE_META[mode];
        const isSelected = mode === selected;
        const isExpanded = isSelected && this._panelOpen;
        const isActive = this._isModeActive(r, mode);
        const classes = ["tab"];
        if (isExpanded) classes.push("selected");
        if (isActive) classes.push("active");
        const label = isActive ? `${meta.label} (activo)` : meta.label;
        return `
          <button type="button" class="${classes.join(" ")}" role="tab"
            aria-selected="${isExpanded}" aria-expanded="${isExpanded}"
            aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}"
            data-action="select-mode" data-mode="${mode}">
            <ha-icon icon="${meta.icon}"></ha-icon>
            <span class="tab-label">${escapeHtml(meta.shortLabel)}</span>
          </button>`;
      })
      .join("");
    return `<div class="tabs" role="tablist" aria-label="Modos de encendido">${buttons}</div>`;
  }

  /* ------------------------- Resumen en marcha ------------------------- */

  _summaryVisible(r) {
    if (r.summary === "off") return false;
    if (r.summary === "always") return true;
    const pumpEntity = r.entities.pump;
    const pumpOn = Boolean(pumpEntity && this._hass.states[pumpEntity]?.state === "on");
    return pumpOn || MODES.some((mode) => this._isModeActive(r, mode));
  }

  _summaryPoolStatus(r) {
    const stateEntity = r.entities.pool_state;
    const poolState = stateEntity ? this._hass.states[stateEntity] : null;
    if (poolState && !UNAVAILABLE_STATES.has(poolState.state)) {
      const text = String(poolState.state).trim();
      if (text) {
        const lower = text.toLowerCase();
        let tone = "neutral";
        if (lower === "encendida" || lower === "on") tone = "ok";
        else if (lower === "apagada" || lower === "off") tone = "bad";
        return { text, tone };
      }
    }

    const pumpEntity = r.entities.pump;
    const pumpState = pumpEntity ? this._hass.states[pumpEntity] : null;
    if (pumpState && !UNAVAILABLE_STATES.has(pumpState.state)) {
      return pumpState.state === "on"
        ? { text: "Encendida", tone: "ok" }
        : { text: "Apagada", tone: "bad" };
    }
    return null;
  }

  _summaryPumpControl(r) {
    const entity = r.entities.pump;
    if (!entity) return null;
    const st = this._hass.states[entity];
    if (!st || UNAVAILABLE_STATES.has(st.state)) return null;
    const domain = entity.split(".")[0];
    if (domain !== "switch" && domain !== "input_boolean") return null;
    return { entity, on: st.state === "on" };
  }

  _summaryNowItems(r) {
    const ents = r.entities;
    const now = Date.now();
    const items = [];

    if (this._isModeActive(r, "manual")) {
      items.push({
        icon: MODE_META.manual.icon,
        title: MODE_META.manual.label,
        sub: "",
        value: "Activo",
        timer: null,
      });
    }

    // Los tramos solo cuentan como activos si su modo también lo está.
    const horarioActive = this._isModeActive(r, "horario");
    let horarioTramos = 0;
    if (horarioActive) {
      for (const tramo of HORARIO_TRAMOS) {
        const id = tramo.id;
        if (!this._stateOn(ents[`horario_${id}_enabled`])) continue;
        horarioTramos += 1;
        const on = this._clockText(ents[`horario_${id}_on`]);
        const off = this._clockText(ents[`horario_${id}_off`]);
        const range = on && off ? `${on} – ${off}` : on || off;
        const timer = this._summaryTimer(ents[`horario_${id}_timer`], now);
        let sub = range;
        if (timer?.paused) sub = range ? `En pausa · ${range}` : "En pausa";
        items.push({
          icon: MODE_META.horario.icon,
          title: `Horario · ${tramo.title}`,
          sub,
          value: "Activo",
          timer,
        });
      }
    }
    if (horarioActive && horarioTramos === 0) {
      items.push({
        icon: MODE_META.horario.icon,
        title: MODE_META.horario.label,
        sub: "Sin tramos activos",
        value: "Activado",
        timer: null,
      });
    }

    const mejoresActive = this._isModeActive(r, "mejores");
    let mejoresTramos = 0;
    if (mejoresActive) {
      for (const tramo of MEJORES_TRAMOS) {
        const p = `mejores_${tramo.id}`;
        if (!this._stateOn(ents[`${p}_enabled`])) continue;
        mejoresTramos += 1;
        const timer = this._summaryTimer(ents[`${p}_timer`], now);
        const subParts = [];
        if (timer?.paused) subParts.push("En pausa");
        const next = this._nextHourText(ents[`${p}_next`], r.nextAttribute);
        if (next) subParts.push(`Próxima ${next}`);
        const cycles = this._validStateText(ents[`${p}_cycles`]);
        if (cycles) subParts.push(`Ciclos ${cycles}`);
        items.push({
          icon: MODE_META.mejores.icon,
          title: `Mejores horas · ${tramo.title}`,
          sub: subParts.join(" · "),
          value: "Activo",
          timer,
        });
      }
    }
    if (mejoresActive && mejoresTramos === 0) {
      items.push({
        icon: MODE_META.mejores.icon,
        title: MODE_META.mejores.label,
        sub: "Sin tramos activos",
        value: "Activado",
        timer: null,
      });
    }

    if (this._isModeActive(r, "tiempo")) {
      const timer = this._summaryTimer(ents.tiempo_timer, now);
      items.push({
        icon: MODE_META.tiempo.icon,
        title: MODE_META.tiempo.label,
        sub: timer?.paused ? "En pausa" : "",
        value: "Activo",
        timer,
      });
    }

    const totalTimer = this._summaryTimer(ents.total_timer, now);
    if (totalTimer && (totalTimer.active || totalTimer.paused)) {
      items.push({
        icon: "mdi:timer-sand",
        title: "Tiempo total",
        sub: totalTimer.paused ? "En pausa" : "",
        value: "",
        timer: totalTimer,
      });
    }

    return items;
  }

  _summaryActions(r) {
    const rows = [];
    const nextStart = this._validTimeText(r.entities.next_start);
    if (nextStart) rows.push({ icon: "mdi:play-circle-outline", label: "Próximo encendido", value: nextStart });
    const nextStop = this._validTimeText(r.entities.next_stop);
    if (nextStop) rows.push({ icon: "mdi:stop-circle-outline", label: "Próximo apagado", value: nextStop });
    return rows;
  }

  _renderSummary(r) {
    if (r.summary === "off") return "";
    const showDetails = this._summaryVisible(r);
    const status = this._summaryPoolStatus(r);
    if (!status && !showDetails) return "";

    const sections = [];
    if (status) {
      // El estado de la piscina está siempre visible, esté o no en marcha.
      const pump = this._summaryPumpControl(r);
      const pumpLabel = `${pump?.on ? "Apagar" : "Encender"} bomba de la piscina`;
      const statusRow = pump
        ? `
          <div class="pump-control">
            <button type="button" class="summary-row pump-main"
              aria-label="Bomba de la piscina: ${escapeHtml(status.text)}. Abrir detalles"
              title="Abrir bomba de la piscina"
              data-action="more-info" data-entity="${escapeHtml(pump.entity)}">
              <span class="summary-row-icon ${status.tone}"><ha-icon icon="mdi:pool"></ha-icon></span>
              <span class="summary-row-label">Piscina</span>
              <span class="summary-row-value ${status.tone}">${escapeHtml(status.text)}</span>
            </button>
            <button type="button" class="pump-power ${pump.on ? "active" : ""}"
              role="switch" aria-checked="${pump.on}" aria-label="${pumpLabel}" title="${pumpLabel}"
              data-action="toggle" data-entity="${escapeHtml(pump.entity)}">
              <ha-icon icon="mdi:power"></ha-icon>
            </button>
          </div>`
        : `
          <div class="summary-row">
            <span class="summary-row-icon ${status.tone}"><ha-icon icon="mdi:pool"></ha-icon></span>
            <span class="summary-row-label">Piscina</span>
            <span class="summary-row-value ${status.tone}">${escapeHtml(status.text)}</span>
          </div>`;
      sections.push(`
        <div class="summary-section">
          <div class="summary-title">Estado</div>
          ${statusRow}
        </div>`);
    }

    if (showDetails) {
      const nowItems = this._summaryNowItems(r);
      const nowHtml = nowItems.length
        ? nowItems.map((item) => this._renderSummaryItem(item)).join("")
        : `<div class="summary-empty">Sin modos activos</div>`;
      sections.push(`
        <div class="summary-section">
          <div class="summary-title">Ahora</div>
          ${nowHtml}
        </div>`);

      const actions = this._summaryActions(r);
      if (actions.length) {
        const rowsHtml = actions
          .map(
            (row) => `
              <div class="summary-row">
                <span class="summary-row-icon"><ha-icon icon="${escapeHtml(row.icon)}"></ha-icon></span>
                <span class="summary-row-label">${escapeHtml(row.label)}</span>
                <span class="summary-row-value">${escapeHtml(row.value)}</span>
              </div>`
          )
          .join("");
        sections.push(`
          <div class="summary-section">
            <div class="summary-title">Próxima acción</div>
            ${rowsHtml}
          </div>`);
      }
    }

    const cls = showDetails ? "summary" : "summary compact";
    return `<div class="${cls}" data-summary role="region" aria-label="Resumen en marcha">${sections.join("")}</div>`;
  }

  _renderSummaryItem(item) {
    const sub = item.sub ? `<span class="summary-item-sub">${escapeHtml(item.sub)}</span>` : "";
    let valueHtml;
    if (item.timer && (item.timer.active || item.timer.paused)) {
      const cls = item.timer.paused ? "paused" : "active";
      valueHtml = `<span class="summary-timer ${cls}" data-summary-timer="${escapeHtml(item.timer.entity)}">${escapeHtml(item.timer.text)}</span>`;
    } else {
      valueHtml = `<span class="summary-value">${escapeHtml(item.value)}</span>`;
    }
    return `
      <div class="summary-item">
        <span class="summary-item-icon"><ha-icon icon="${escapeHtml(item.icon)}"></ha-icon></span>
        <span class="summary-item-text">
          <span class="summary-item-title">${escapeHtml(item.title)}</span>
          ${sub}
        </span>
        ${valueHtml}
      </div>`;
  }

  _summaryTimer(entity, now) {
    if (!entity) return null;
    const st = this._hass.states[entity];
    if (!st || UNAVAILABLE_STATES.has(st.state)) return null;
    if (st.state !== "active" && st.state !== "paused" && st.state !== "idle") return null;
    const info = timerInfo(st, now);
    return { entity, text: info.text, active: info.active, paused: info.paused, idle: info.idle };
  }

  _stateOn(entity) {
    return Boolean(entity && this._hass.states[entity]?.state === "on");
  }

  _clockText(entity) {
    if (!entity) return "";
    const st = this._hass.states[entity];
    if (!st || UNAVAILABLE_STATES.has(st.state) || !String(st.state).trim()) return "";
    const text = formatDatetimeState(st);
    return text === "--:--" || text === "--" ? "" : text;
  }

  _validStateText(entity) {
    if (!entity) return "";
    const st = this._hass.states[entity];
    if (!st || UNAVAILABLE_STATES.has(st.state)) return "";
    const text = String(st.state).trim();
    if (!text || text === "unknown" || text === "--") return "";
    return text;
  }

  _nextHourText(entity, attribute) {
    if (!entity) return "";
    const st = this._hass.states[entity];
    if (!st || UNAVAILABLE_STATES.has(st.state)) return "";
    const raw = (st.attributes || {})[attribute];
    if (raw === undefined || raw === null) return "";
    const text = String(raw).trim();
    if (!text || UNAVAILABLE_STATES.has(text) || /^[-\s:]+$/.test(text)) return "";
    return text;
  }

  _validTimeText(entity) {
    if (!entity) return "";
    const st = this._hass.states[entity];
    if (!st || UNAVAILABLE_STATES.has(st.state)) return "";
    const text = String(st.state).trim();
    if (!text || UNAVAILABLE_STATES.has(text) || /^[-\s:]+$/.test(text)) return "";
    return text.replace(/^(\d{1,2}:\d{2}):\d{2}$/, "$1");
  }

  _renderMode(r, mode) {
    switch (mode) {
      case "horario":
        return this._renderHorario(r);
      case "mejores":
        return this._renderMejores(r);
      case "tiempo":
        return this._renderTiempo(r);
      case "manual":
      default:
        return this._renderManual(r);
    }
  }

  _renderManual(r) {
    return this._renderSwitchTile(r.entities.manual_switch, {
      name: MODE_META.manual.autoLabel,
      icon: MODE_META.manual.icon,
      onText: "Activado",
      offText: "Desactivado",
    });
  }

  _horarioTramoRequirement(r, id) {
    const ents = r.entities;
    if (id === "p2") {
      return this._stateOn(ents.horario_p1_enabled) ? "" : "P1";
    }
    if (id === "p3") {
      return this._stateOn(ents.horario_p2_enabled) ? "" : "P2";
    }
    return "";
  }

  _isLockedHorarioEntity(r, entity) {
    if (!entity) return false;
    for (const tramo of HORARIO_TRAMOS) {
      if (!this._horarioTramoRequirement(r, tramo.id)) continue;
      const id = tramo.id;
      const related = [
        r.entities[`horario_${id}_enabled`],
        r.entities[`horario_${id}_on`],
        r.entities[`horario_${id}_off`],
        r.entities[`horario_${id}_timer`],
      ];
      if (related.includes(entity)) return true;
    }
    return false;
  }

  _renderHorario(r) {
    const ents = r.entities;
    let html = this._renderSwitchTile(ents.horario_auto, {
      name: MODE_META.horario.autoLabel,
      icon: MODE_META.horario.icon,
      onText: "Activado",
      offText: "Desactivado",
    });
    for (const tramo of HORARIO_TRAMOS) {
      const id = tramo.id;
      const requirement = this._horarioTramoRequirement(r, id);
      const locked = Boolean(requirement);
      html += `<div class="tramo ${locked ? "locked" : ""}">`;
      html += this._renderSwitchTile(ents[`horario_${id}_enabled`], {
        name: `Tramo ${tramo.title}`,
        icon: "mdi:clock-outline",
        onText: "Activo",
        offText: "Inactivo",
        compact: true,
        disabled: locked,
        disabledText: `Requiere ${requirement}`,
      });
      html += `<div class="tramo-body">`;
      html += this._renderDatetimeRow(
        ents[`horario_${id}_on`],
        `${tramo.title} ON`,
        "mdi:clock-outline",
        locked
      );
      html += this._renderDatetimeRow(
        ents[`horario_${id}_off`],
        `${tramo.title} OFF`,
        "mdi:clock-outline",
        locked
      );
      html += this._renderTimerRow(ents[`horario_${id}_timer`], `Duración ${tramo.title}`, locked);
      html += `</div></div>`;
    }
    return html;
  }

  _renderMejores(r) {
    const ents = r.entities;
    let html = this._renderSwitchTile(ents.mejores_auto, {
      name: MODE_META.mejores.autoLabel,
      icon: MODE_META.mejores.icon,
      onText: "Activado",
      offText: "Desactivado",
    });
    for (const tramo of MEJORES_TRAMOS) {
      const p = `mejores_${tramo.id}`;
      html += `<div class="tramo">`;
      html += this._renderSwitchTile(ents[`${p}_enabled`], {
        name: `Tramo ${tramo.title}`,
        icon: "mdi:cash-clock",
        onText: `Activo · ${tramo.range}`,
        offText: `Inactivo · ${tramo.range}`,
        compact: true,
      });
      html += `<div class="tramo-body">`;
      html += this._renderNumberRow(ents[`${p}_horas`], "Horas de filtrado", "mdi:clock-outline");
      html += this._renderNumberRow(ents[`${p}_minutos`], "Minutos de filtrado", "mdi:timer-sand");
      html += this._renderNextHourRow(ents[`${p}_next`], `Siguiente hora ${tramo.title}`, r.nextAttribute);
      html += this._renderStaticRow(ents[`${p}_cycles`], `Ciclos ${tramo.title}`, "mdi:refresh");
      html += this._renderTimerRow(ents[`${p}_timer`], `Duración ${tramo.title}`);
      html += `</div></div>`;
    }
    return html;
  }

  _renderTiempo(r) {
    const ents = r.entities;
    let html = this._renderSwitchTile(ents.tiempo_auto, {
      name: MODE_META.tiempo.autoLabel,
      icon: MODE_META.tiempo.icon,
      onText: "Activado",
      offText: "Desactivado",
    });
    html += `<div class="tramo"><div class="tramo-body">`;
    html += this._renderNumberRow(ents.tiempo_horas, "Horas", "mdi:clock-outline");
    html += this._renderNumberRow(ents.tiempo_minutos, "Minutos", "mdi:timer-sand");
    html += this._renderTimerRow(ents.tiempo_timer, "Duración");
    html += `</div></div>`;
    return html;
  }

  /* --------------------------- Filas / tiles --------------------------- */

  _renderSwitchTile(entity, opts) {
    const compact = Boolean(opts.compact);
    const st = entity ? this._hass.states[entity] : null;
    const available = Boolean(st) && !UNAVAILABLE_STATES.has(st.state);
    const on = available && st.state === "on";
    const icon = escapeHtml(opts.icon);

    if (!available) {
      const reason = !entity ? "Entidad no configurada" : !st ? "Entidad no encontrada" : "No disponible";
      return `
        <div class="tile unavailable ${compact ? "compact" : ""}" role="switch" aria-checked="false" aria-disabled="true">
          <span class="tile-icon"><ha-icon icon="${icon}"></ha-icon></span>
          <span class="tile-text">
            <span class="tile-name">${escapeHtml(opts.name)}</span>
            <span class="tile-state">${escapeHtml(reason)}</span>
          </span>
          <span class="switch" aria-hidden="true"></span>
        </div>`;
    }

    if (opts.disabled) {
      const lockedText = opts.disabledText || "No disponible";
      return `
        <button type="button" class="tile locked ${compact ? "compact" : ""}"
          role="switch" aria-checked="${on}" aria-disabled="true" disabled
          data-entity="${escapeHtml(entity)}" title="${escapeHtml(lockedText)}">
          <span class="tile-icon"><ha-icon icon="mdi:lock-outline"></ha-icon></span>
          <span class="tile-text">
            <span class="tile-name">${escapeHtml(opts.name)}</span>
            <span class="tile-state">${escapeHtml(lockedText)}</span>
          </span>
          <span class="switch ${on ? "on" : ""}" aria-hidden="true"></span>
        </button>`;
    }

    const stateText = on ? opts.onText : opts.offText;
    return `
      <button type="button" class="tile ${on ? "on" : ""} ${compact ? "compact" : ""}"
        role="switch" aria-checked="${on}" data-action="toggle" data-entity="${escapeHtml(entity)}">
        <span class="tile-icon"><ha-icon icon="${icon}"></ha-icon></span>
        <span class="tile-text">
          <span class="tile-name">${escapeHtml(opts.name)}</span>
          <span class="tile-state">${escapeHtml(stateText)}</span>
        </span>
        <span class="switch ${on ? "on" : ""}" aria-hidden="true"></span>
      </button>`;
  }

  _renderStaticErrorRow(icon, label, text) {
    return `
      <div class="row">
        <span class="row-icon"><ha-icon icon="${icon}"></ha-icon></span>
        <span class="row-label">${escapeHtml(label)}</span>
        <span class="row-value error">${escapeHtml(text)}</span>
      </div>`;
  }

  _renderDatetimeRow(entity, label, icon, disabled = false) {
    if (!entity) return this._renderStaticErrorRow(icon, label, "Sin configurar");
    const st = this._hass.states[entity];
    if (!st) return this._renderStaticErrorRow(icon, label, "Entidad no encontrada");
    if (UNAVAILABLE_STATES.has(st.state)) return this._renderStaticErrorRow(icon, label, "No disponible");

    if (disabled) {
      return `
        <div class="row locked" aria-disabled="true">
          <span class="row-icon"><ha-icon icon="${icon}"></ha-icon></span>
          <span class="row-label">${escapeHtml(label)}</span>
          <span class="row-value">${escapeHtml(formatDatetimeState(st))}</span>
        </div>`;
    }

    return `
      <button type="button" class="row row-button" data-action="more-info" data-entity="${escapeHtml(entity)}"
        title="Editar ${escapeHtml(label)}">
        <span class="row-icon"><ha-icon icon="${icon}"></ha-icon></span>
        <span class="row-label">${escapeHtml(label)}</span>
        <span class="row-value">${escapeHtml(formatDatetimeState(st))}</span>
        <ha-icon class="row-chevron" icon="mdi:chevron-right"></ha-icon>
      </button>`;
  }

  _renderNumberRow(entity, label, icon) {
    if (!entity) return this._renderStaticErrorRow(icon, label, "Sin configurar");
    const st = this._hass.states[entity];
    if (!st) return this._renderStaticErrorRow(icon, label, "Entidad no encontrada");
    if (UNAVAILABLE_STATES.has(st.state)) return this._renderStaticErrorRow(icon, label, "No disponible");

    const value = Number(st.state);
    if (!Number.isFinite(value)) return this._renderStaticErrorRow(icon, label, "Valor no válido");

    const attrs = st.attributes || {};
    const min = toFinite(attrs.min, 0);
    const max = toFinite(attrs.max, 100);
    const display = formatNumber(value);
    const atMin = value <= min + 1e-9;
    const atMax = value >= max - 1e-9;

    return `
      <div class="row">
        <span class="row-icon"><ha-icon icon="${icon}"></ha-icon></span>
        <span class="row-label">${escapeHtml(label)}</span>
        <span class="stepper">
          <button type="button" data-action="number-step" data-entity="${escapeHtml(entity)}" data-direction="-1"
            aria-label="Reducir ${escapeHtml(label)}" ${atMin ? "disabled" : ""}>−</button>
          <button type="button" class="stepper-value" data-action="more-info" data-entity="${escapeHtml(entity)}"
            aria-label="${escapeHtml(label)}: ${escapeHtml(display)}. Abrir detalles" title="Abrir detalles">${escapeHtml(display)}</button>
          <button type="button" data-action="number-step" data-entity="${escapeHtml(entity)}" data-direction="1"
            aria-label="Aumentar ${escapeHtml(label)}" ${atMax ? "disabled" : ""}>+</button>
        </span>
      </div>`;
  }

  _renderNextHourRow(entity, label, attribute) {
    const icon = "mdi:update";
    if (!entity) return this._renderStaticErrorRow(icon, label, "Sin configurar");
    const st = this._hass.states[entity];
    if (!st) return this._renderStaticErrorRow(icon, label, "Entidad no encontrada");
    if (UNAVAILABLE_STATES.has(st.state)) return this._renderStaticErrorRow(icon, label, "No disponible");

    const raw = (st.attributes || {})[attribute];
    const missing = raw === undefined || raw === null || raw === "" || UNAVAILABLE_STATES.has(String(raw));
    const text = missing ? "--" : String(raw);

    return `
      <div class="row">
        <span class="row-icon"><ha-icon icon="${icon}"></ha-icon></span>
        <span class="row-label">${escapeHtml(label)}</span>
        <span class="row-value ${missing ? "muted" : ""}">${escapeHtml(text)}</span>
      </div>`;
  }

  _renderStaticRow(entity, label, icon) {
    if (!entity) return this._renderStaticErrorRow(icon, label, "Sin configurar");
    const st = this._hass.states[entity];
    if (!st) return this._renderStaticErrorRow(icon, label, "Entidad no encontrada");
    if (UNAVAILABLE_STATES.has(st.state)) return this._renderStaticErrorRow(icon, label, "No disponible");

    const text = String(st.state);
    const missing = text === "unknown" || text === "";
    return `
      <div class="row">
        <span class="row-icon"><ha-icon icon="${icon}"></ha-icon></span>
        <span class="row-label">${escapeHtml(label)}</span>
        <span class="row-value ${missing ? "muted" : ""}">${escapeHtml(missing ? "--" : text)}</span>
      </div>`;
  }

  _renderTimerRow(entity, label, disabled = false) {
    const icon = "mdi:timer-outline";
    if (!entity) return this._renderStaticErrorRow(icon, label, "Sin configurar");
    const st = this._hass.states[entity];
    if (!st) return this._renderStaticErrorRow(icon, label, "Entidad no encontrada");

    const info = timerInfo(st, Date.now());
    const text = info.paused ? `${info.text} (pausado)` : info.text;
    const cls = info.active ? "active" : info.paused ? "active" : info.idle ? "muted" : "error";
    if (disabled) {
      return `
        <div class="row locked" aria-disabled="true">
          <span class="row-icon"><ha-icon icon="${icon}"></ha-icon></span>
          <span class="row-label">${escapeHtml(label)}</span>
          <span class="row-value ${cls}" data-timer-value="${escapeHtml(entity)}">${escapeHtml(text)}</span>
        </div>`;
    }
    return `
      <button type="button" class="row row-button" data-action="more-info" data-entity="${escapeHtml(entity)}"
        title="Ver ${escapeHtml(label)}">
        <span class="row-icon"><ha-icon icon="${icon}"></ha-icon></span>
        <span class="row-label">${escapeHtml(label)}</span>
        <span class="row-value ${cls}" data-timer-value="${escapeHtml(entity)}">${escapeHtml(text)}</span>
        <ha-icon class="row-chevron" icon="mdi:chevron-right"></ha-icon>
      </button>`;
  }

  /* ---------------------------- Estado / eventos ---------------------------- */

  _modeEntity(r, mode) {
    switch (mode) {
      case "manual":
        return r.entities.manual_switch;
      case "horario":
        return r.entities.horario_auto;
      case "mejores":
        return r.entities.mejores_auto;
      case "tiempo":
        return r.entities.tiempo_auto;
      default:
        return "";
    }
  }

  _isModeActive(r, mode) {
    const entity = this._modeEntity(r, mode);
    return Boolean(entity && this._hass?.states?.[entity]?.state === "on");
  }

  _timerEntities(r) {
    const entities = [];
    for (const [key, entity] of Object.entries(r.entities)) {
      if (key.endsWith("_timer") && entity && !entities.includes(entity)) entities.push(entity);
    }
    return entities;
  }

  _hasActiveTimer(r) {
    return this._timerEntities(r).some((entity) => this._hass.states[entity]?.state === "active");
  }

  _getHeaderTimer(r) {
    const now = Date.now();
    let paused = null;
    for (const entity of this._timerEntities(r)) {
      const st = this._hass.states[entity];
      if (!st) continue;
      const info = timerInfo(st, now);
      if (info.active) return info;
      if (info.paused && !paused) paused = info;
    }
    return paused;
  }

  _headerTimerText(info) {
    return info.paused ? `En pausa · ${info.text}` : `Quedan ${info.text}`;
  }

  _updateCountdowns(r) {
    const root = this.shadowRoot;
    const now = Date.now();

    const headerTimer = root.querySelector("[data-header-timer]");
    if (headerTimer) {
      const info = this._getHeaderTimer(r);
      if (info) headerTimer.textContent = this._headerTimerText(info);
    }

    root.querySelectorAll("[data-timer-value]").forEach((el) => {
      const entity = el.dataset.timerValue;
      const st = entity ? this._hass.states[entity] : null;
      if (!st) return;
      const info = timerInfo(st, now);
      const text = info.paused ? `${info.text} (pausado)` : info.text;
      const cls = info.active || info.paused ? "active" : info.idle ? "muted" : "error";
      el.textContent = text;
      el.className = `row-value ${cls}`;
    });

    root.querySelectorAll("[data-summary-timer]").forEach((el) => {
      const entity = el.dataset.summaryTimer;
      const st = entity ? this._hass.states[entity] : null;
      if (!st) return;
      const info = timerInfo(st, now);
      if (!info.active && !info.paused) return;
      el.textContent = info.text;
      el.className = `summary-timer ${info.paused ? "paused" : "active"}`;
    });
  }

  _handleClick(ev) {
    let el = ev.target instanceof Element ? ev.target.closest("[data-action]") : null;
    if (!el && typeof ev.composedPath === "function") {
      el = ev.composedPath().find((node) => node instanceof Element && node.dataset?.action);
    }
    if (!el || !this.shadowRoot.contains(el)) return;

    const action = el.dataset.action;
    if (action === "select-mode") {
      const mode = el.dataset.mode;
      if (!mode) return;
      if (mode === this._selectedMode) {
        this._panelOpen = !this._panelOpen;
      } else {
        this._selectedMode = mode;
        this._panelOpen = true;
      }
      this._requestRender(true);
      return;
    }

    if (!this._hass) return;

    const resolved = this._resolved || resolveConfig(this._config || {});
    if (el.dataset.entity && this._isLockedHorarioEntity(resolved, el.dataset.entity)) return;

    if (action === "toggle") {
      const entity = el.dataset.entity;
      if (!entity) return;
      const domain = entity.split(".")[0];
      if (domain === "input_boolean" || domain === "switch") {
        this._hass.callService(domain, "toggle", { entity_id: entity });
      }
      return;
    }

    if (action === "more-info") {
      const entityId = el.dataset.entity;
      if (!entityId) return;
      this.dispatchEvent(
        new CustomEvent("hass-more-info", {
          detail: { entityId },
          bubbles: true,
          composed: true,
        })
      );
      return;
    }

    if (action === "number-step") {
      const entity = el.dataset.entity;
      const direction = Number(el.dataset.direction);
      if (!entity || !direction) return;
      const st = this._hass.states[entity];
      if (!st || UNAVAILABLE_STATES.has(st.state)) return;
      const current = Number(st.state);
      if (!Number.isFinite(current)) return;

      const attrs = st.attributes || {};
      const min = toFinite(attrs.min, 0);
      const max = toFinite(attrs.max, 100);
      const step = toFinite(attrs.step, 1) > 0 ? toFinite(attrs.step, 1) : 1;
      const decimals = decimalPlaces(step);
      let next = current + direction * step;
      next = Math.min(max, Math.max(min, next));
      next = Number(next.toFixed(decimals));
      if (next === current) return;

      this._hass.callService("input_number", "set_value", { entity_id: entity, value: next });
    }
  }
}

if (!customElements.get(CARD_TAG)) {
  customElements.define(CARD_TAG, PoolScheduleCard);
}

PoolScheduleCard.getConfigElement = () => document.createElement(EDITOR_TAG);
PoolScheduleCard.getStubConfig = () => ({ title: DEFAULT_TITLE, icon: DEFAULT_ICON });

window.customCards = window.customCards || [];
if (!window.customCards.some((entry) => entry.type === CARD_TAG)) {
  window.customCards.push({
    type: CARD_TAG,
    name: "Pool Schedule Card",
    description:
      "Controla los modos de encendido de la bomba de la piscina (Manual, Horario, Mejores horas y Tiempo) desde una sola tarjeta.",
    preview: true,
    documentationURL: "https://github.com/figorr/pool-schedule-card",
  });
}

console.info(
  `%c POOL-SCHEDULE-CARD %c v${CARD_VERSION} `,
  "color:#fff;background:#03a9f4;font-weight:700;border-radius:4px 0 0 4px;padding:2px 4px;",
  "color:#03a9f4;background:#fff;font-weight:700;border-radius:0 4px 4px 0;padding:2px 4px;"
);
