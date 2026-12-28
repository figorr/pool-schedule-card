/** Utilidades de formato y estado compartidas por la tarjeta y el editor. */

const STATE_LABELS = {
  on: "encendido",
  off: "apagado",
  unavailable: "no disponible",
  unknown: "desconocido",
  idle: "inactivo",
  active: "activo",
  paused: "pausado",
};

export function translateState(state) {
  return STATE_LABELS[state] || state;
}

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[ch]);
}

export function formatHMS(totalSeconds) {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function formatNumber(value) {
  if (!Number.isFinite(value)) return "--";
  return String(Math.round(value * 1000) / 1000);
}

export function decimalPlaces(value) {
  if (!Number.isFinite(value)) return 0;
  const text = String(value);
  if (text.includes("e-")) {
    const [base, exp] = text.split("e-");
    const baseDecimals = (base.split(".")[1] || "").length;
    return baseDecimals + Number(exp);
  }
  return (text.split(".")[1] || "").length;
}

export function formatDatetimeState(stateObj) {
  if (!stateObj) return "--:--";
  const attrs = stateObj.attributes || {};
  const raw = String(stateObj.state || "");
  if (attrs.has_date && attrs.has_time) {
    const [datePart, timePart = ""] = raw.split(" ");
    const [y, m, d] = datePart.split("-");
    if (y && m && d) {
      return `${d}/${m}/${y} ${timePart.slice(0, 5)}`.trim();
    }
  }
  if (attrs.has_date && !attrs.has_time) {
    const [y, m, d] = raw.split("-");
    return y && m && d ? `${d}/${m}/${y}` : raw;
  }
  return raw.slice(0, 5);
}

export function timerInfo(stateObj, now = Date.now()) {
  if (!stateObj) {
    return { text: "No disponible", active: false, paused: false, idle: false };
  }
  const state = stateObj.state;
  const attrs = stateObj.attributes || {};
  if (state === "active") {
    let text = attrs.remaining || "--:--:--";
    if (attrs.finishes_at) {
      const end = Date.parse(attrs.finishes_at);
      if (Number.isFinite(end)) {
        text = formatHMS(Math.max(0, Math.round((end - now) / 1000)));
      }
    }
    return { text, active: true, paused: false, idle: false };
  }
  if (state === "paused") {
    return { text: attrs.remaining || "--:--:--", active: false, paused: true, idle: false };
  }
  if (state === "idle") {
    return { text: "Inactivo", active: false, paused: false, idle: true };
  }
  return { text: "No disponible", active: false, paused: false, idle: false };
}

export function toFinite(value, fallback) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}
