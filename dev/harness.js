/* Dev preview harness: mocks the pieces of Home Assistant that the card uses. */

const params = new URLSearchParams(location.search);
const scenario = params.get("scenario") || "mixto";
const theme = params.get("theme") || "light";
document.body.className = `theme-${theme}`;

if (params.get("w")) {
  document.documentElement.style.setProperty("--preview-width", `${params.get("w")}px`);
}

// --- ha-icon stub (MDI SVG paths from dev/icons.json) ----------------------

const MDI = await (await fetch("./icons.json")).json();

class MockHaIcon extends HTMLElement {
  static get observedAttributes() {
    return ["icon"];
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    this._render();
  }

  attributeChangedCallback() {
    if (this.isConnected) this._render();
  }

  _render() {
    const icon = this.getAttribute("icon") || "";
    const name = icon.startsWith("mdi:") ? icon.slice(4) : icon;
    const path = MDI[name];
    const style =
      "<style>:host{display:inline-flex;flex:none;align-items:center;justify-content:center;width:var(--mdc-icon-size,24px);height:var(--mdc-icon-size,24px)}svg{display:block;width:100%;height:100%;fill:currentColor}</style>";
    this.shadowRoot.innerHTML = path
      ? `${style}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"></path></svg>`
      : style;
  }
}
customElements.define("ha-icon", MockHaIcon);

// --- Mock Home Assistant states -------------------------------------------

const now = Date.now();
const states = {};

function makeState(entityId, state, attributes = {}) {
  return {
    entity_id: entityId,
    state,
    attributes: { friendly_name: entityId, ...attributes },
    last_changed: new Date().toISOString(),
    last_updated: new Date().toISOString(),
  };
}

function setState(entityId, state, attributes = {}) {
  const prev = states[entityId];
  states[entityId] = makeState(entityId, state, {
    ...(prev?.attributes || {}),
    ...attributes,
  });
}

states["switch.bomba_piscina"] = makeState("switch.bomba_piscina", "off", {
  friendly_name: "Bomba piscina",
});
states["input_boolean.piscina_manual"] = makeState("input_boolean.piscina_manual", "off", {
  friendly_name: "Piscina (MANUAL)",
});
states["input_boolean.piscina_bomba_horaria"] = makeState(
  "input_boolean.piscina_bomba_horaria",
  "off",
  { friendly_name: "Piscina (AUTO)" }
);
for (const p of ["p1", "p2", "p3"]) {
  setState(`input_boolean.piscina_${p}`, p === "p1" ? "on" : "off");
  setState(`input_datetime.piscina_${p}_on`, ["08:00:00", "12:00:00", "18:00:00"][Number(p.slice(1)) - 1], {
    has_date: false,
    has_time: true,
    friendly_name: `Piscina ${p} ON`,
  });
  setState(`input_datetime.piscina_${p}_off`, ["10:00:00", "14:00:00", "20:00:00"][Number(p.slice(1)) - 1], {
    has_date: false,
    has_time: true,
    friendly_name: `Piscina ${p} OFF`,
  });
  setState(`timer.piscina_tiempo_${p}`, p === "p1" ? "active" : "idle", {
    duration: "2:00:00",
    remaining: "2:00:00",
    ...(p === "p1"
      ? {
          finishes_at: new Date(now + 3723000).toISOString(),
          remaining: "1:02:03",
        }
      : {}),
  });
}

states["input_boolean.piscina_bomba"] = makeState("input_boolean.piscina_bomba", "off", {
  friendly_name: "Piscina (AUTO)",
});
for (const p of ["p0", "p1", "p2", "p3"]) {
  const active = p === "p0" || p === "p2";
  setState(`input_boolean.piscina_mejores_${p}`, active ? "on" : "off");
  setState(`input_number.piscina_horas_${p}`, p === "p0" ? "2.0" : "1.0", {
    min: 0,
    max: 12,
    step: 1,
    mode: "box",
    friendly_name: `Horas ${p}`,
  });
  setState(`input_number.piscina_minutos_${p}`, p === "p0" ? "30.0" : "0.0", {
    min: 0,
    max: 55,
    step: 5,
    mode: "box",
    friendly_name: `Minutos ${p}`,
  });
  setState(`sensor.piscina_siguiente_hora_${p}`, "14:00", {
    tiempo: active ? (p === "p0" ? "14:00" : "16:00") : "--:--",
    friendly_name: `Siguiente hora ${p}`,
  });
  setState(`sensor.piscina_ciclos_${p}`, active ? (p === "p0" ? "1/3" : "1/2") : "0/3", {
    friendly_name: `Ciclos ${p}`,
  });
  setState(`timer.piscina_mejores_${p}_tiempo`, p === "p0" ? "active" : "idle", {
    duration: "2:00:00",
    ...(p === "p0"
      ? {
          finishes_at: new Date(now + 5400000).toISOString(),
          remaining: "1:30:00",
        }
      : { remaining: "2:00:00" }),
  });
}

states["input_boolean.piscina_tiempo"] = makeState("input_boolean.piscina_tiempo", "off", {
  friendly_name: "Piscina (AUTO)",
});
states["input_number.piscina_tiempo_horas"] = makeState("input_number.piscina_tiempo_horas", "1.0", {
  min: 0,
  max: 24,
  step: 1,
  friendly_name: "Horas",
});
states["input_number.piscina_tiempo_minutos"] = makeState("input_number.piscina_tiempo_minutos", "30.0", {
  min: 0,
  max: 55,
  step: 5,
  friendly_name: "Minutos",
});
states["timer.piscina_tiempo"] = makeState("timer.piscina_tiempo", "paused", {
  duration: "1:30:00",
  remaining: "0:12:34",
});

function pumpRunning() {
  return (
    states["input_boolean.piscina_manual"].state === "on" ||
    states["input_boolean.piscina_bomba_horaria"].state === "on" ||
    states["input_boolean.piscina_bomba"].state === "on" ||
    states["input_boolean.piscina_tiempo"].state === "on"
  );
}

function syncPumpAndSummary() {
  const running = pumpRunning();
  setState("switch.bomba_piscina", running ? "on" : "off", {
    friendly_name: "Bomba piscina",
  });
  setState("sensor.piscina_estado", running ? "Encendida" : "Apagada", { icon: "mdi:pool" });
  setState("sensor.piscina_siguiente_hora_dashboard", running ? "--:--" : "08:00", {
    hora: running ? "--" : "08",
    minuto: running ? "--" : "00",
    icon: "mdi:clock-outline",
  });
  setState("sensor.piscina_hora_apagado", running ? "10:00" : "--:--");
  if (running) {
    setState("timer.piscina_tiempo_total", "active", {
      duration: "2:00:00",
      finishes_at: new Date(now + 7300000).toISOString(),
      remaining: "2:00:00",
    });
  } else {
    setState("timer.piscina_tiempo_total", "idle", {
      duration: "1:00:00",
      finishes_at: undefined,
      remaining: undefined,
    });
  }
}

function applyScenario(name) {
  setState("input_boolean.piscina_manual", "off");
  setState("input_boolean.piscina_bomba_horaria", "off");
  setState("input_boolean.piscina_bomba", "off");
  setState("input_boolean.piscina_tiempo", "off");
  setState("input_boolean.piscina_p1", "on");
  setState("input_boolean.piscina_p2", "off");
  setState("input_boolean.piscina_p3", "off");

  if (name === "horario") {
    setState("input_boolean.piscina_bomba_horaria", "on");
  } else if (name === "horario-bloqueado") {
    setState("input_boolean.piscina_bomba_horaria", "on");
    setState("input_boolean.piscina_p1", "off");
  } else if (name === "mejores") {
    setState("input_boolean.piscina_bomba", "on");
  } else if (name === "tiempo") {
    setState("input_boolean.piscina_tiempo", "on");
  } else if (name === "manual") {
    setState("input_boolean.piscina_manual", "on");
  } else if (name === "apagado") {
    // Todos los modos apagados: solo debe verse el estado compacto.
  } else if (name === "mantenimiento") {
    // Modos activos con la bomba apagada: parada manual sin tocar los modos.
    setState("input_boolean.piscina_manual", "on");
    setState("input_boolean.piscina_bomba", "on");
  } else {
    // mixto: Manual seleccionado y Mejores horas activo en segundo plano
    setState("input_boolean.piscina_manual", "on");
    setState("input_boolean.piscina_bomba", "on");
  }
  syncPumpAndSummary();
  if (name === "mantenimiento") {
    setState("switch.bomba_piscina", "off");
    setState("sensor.piscina_estado", "Apagada", { icon: "mdi:pool" });
  }
}

applyScenario(scenario);

// --- Services & hass object ------------------------------------------------

function applyService(domain, service, data = {}) {
  const entityId = data.entity_id;
  if (domain === "input_boolean" && service === "toggle" && states[entityId]) {
    setState(entityId, states[entityId].state === "on" ? "off" : "on");
    syncPumpAndSummary();
  }
  if (domain === "switch" && service === "toggle" && states[entityId]) {
    const next = states[entityId].state === "on" ? "off" : "on";
    setState(entityId, next);
    if (entityId === "switch.bomba_piscina") {
      setState("sensor.piscina_estado", next === "on" ? "Encendida" : "Apagada", { icon: "mdi:pool" });
    }
  }
  if (domain === "input_number" && service === "set_value" && states[entityId]) {
    const attrs = states[entityId].attributes;
    const value = Math.min(attrs.max ?? 100, Math.max(attrs.min ?? 0, Number(data.value)));
    setState(entityId, String(value));
  }
}

const hass = {
  states,
  callService(domain, service, data) {
    applyService(domain, service, data);
    pushHass();
    return Promise.resolve();
  },
};

// --- Boot -------------------------------------------------------------------

await import("../dist/pool-schedule-card.js");

const root = document.getElementById("root");
let card = null;
let editor = null;

function currentHass() {
  return hass;
}

function pushHass() {
  if (card) card.hass = currentHass();
  if (editor) editor.hass = currentHass();
}

window.addEventListener("hass-more-info", (ev) => {
  window.__lastMoreInfo = ev.detail;
});

if (params.get("editor")) {
  root.innerHTML = `<div id="editor-host"></div>`;
  editor = document.createElement("pool-schedule-card-editor");
  editor.setConfig({
    type: "custom:pool-schedule-card",
    modes: ["manual", "horario", "tiempo"],
    entities: { manual_switch: "input_boolean.otra_manual" },
    ...(params.get("config") ? JSON.parse(params.get("config")) : {}),
  });
  document.getElementById("editor-host").appendChild(editor);
  editor.hass = currentHass();
  editor.addEventListener("config-changed", (ev) => {
    window.__editorConfig = ev.detail.config;
  });
  for (const id of (params.get("open") || "").split(",").filter(Boolean)) {
    const details = editor.shadowRoot.querySelector(`details[data-group="${id}"]`);
    if (details) details.open = true;
  }
  if (params.get("opensub")) {
    editor.shadowRoot.querySelectorAll("details.subgroup").forEach((details) => {
      details.open = true;
    });
  }
  window.__editor = editor;
} else {
  card = document.createElement("pool-schedule-card");
  card.setConfig({
    type: "custom:pool-schedule-card",
    ...(params.get("config") ? JSON.parse(params.get("config")) : {}),
  });
  root.appendChild(card);
  card.hass = currentHass();
  window.__card = card;
  if (params.get("panel")) {
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
    );
    card.shadowRoot
      .querySelector(`.tab[data-mode="${params.get("panel")}"]`)
      ?.click();
  }
}

window.__pushHass = pushHass;
window.__ready = true;
