/** Hojas de estilo de la tarjeta y del editor. */

export const CARD_CSS = `
:host {
  --psc-green: #10b981;
  --psc-amber: #f59e0b;
  --psc-red: #ef4444;
  --psc-grey: #94a3b8;
  display: block;
}
ha-card { overflow: hidden; }
.card-content {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  container-type: inline-size;
  color: var(--primary-text-color, #212121);
}

/* Cabecera */
.header { display: flex; align-items: center; gap: 10px; min-width: 0; }
.header-icon {
  position: relative;
  width: 42px; height: 42px; border-radius: 14px; flex: none;
  display: grid; place-items: center;
  color: #fff;
  background: linear-gradient(135deg, #06b6d4, #0ea5e9 55%, #4f46e5);
  box-shadow: 0 6px 16px rgba(6, 182, 212, 0.35);
  box-shadow: 0 6px 16px color-mix(in srgb, #06b6d4 35%, transparent);
  --mdc-icon-size: 24px;
}
.header-icon.on::after {
  content: "";
  position: absolute;
  inset: -4px;
  border-radius: 18px;
  border: 2px solid rgba(6, 182, 212, 0.55);
  border-color: color-mix(in srgb, #06b6d4 55%, transparent);
  animation: pool-pulse 2.4s ease-out infinite;
  pointer-events: none;
}
.header-text { flex: 1; min-width: 0; }
.title {
  font-size: 18px; font-weight: 600; line-height: 1.25;
  color: var(--primary-text-color, #212121);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.subtitle {
  margin-top: 2px; font-size: 13px; line-height: 1.35;
  color: var(--secondary-text-color, #727272);
  overflow-wrap: anywhere;
}
.status {
  display: inline-flex; align-items: center; gap: 6px; flex: none;
  padding: 6px 10px; border-radius: 999px;
  font-size: 12px; font-weight: 600; line-height: 1;
  white-space: nowrap;
  --tone: var(--psc-grey);
  color: var(--primary-text-color, #212121);
  color: color-mix(in oklab, var(--tone) 74%, var(--primary-text-color, #212121));
  background: rgba(127, 127, 127, 0.12);
  background: color-mix(in srgb, var(--tone) 13%, transparent);
  border: 1px solid rgba(127, 127, 127, 0.22);
  border-color: color-mix(in srgb, var(--tone) 22%, transparent);
}
.status.tone-green { --tone: var(--psc-green); }
.status.tone-amber { --tone: var(--psc-amber); }
.status.tone-red { --tone: var(--psc-red); }
.status.tone-grey { --tone: var(--psc-grey); }
.status-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--tone); flex: none; }
.status.on .status-dot { animation: pool-blink 1.6s ease-in-out infinite; }

/* Pestañas */
.tabs {
  display: flex; gap: 2px; padding: 3px;
  border-radius: 999px; background: rgba(127, 127, 127, 0.13);
}
.tab {
  position: relative; flex: 1; min-width: 0; overflow: hidden;
  display: flex; align-items: center; justify-content: center; gap: 6px;
  padding: 8px 6px; border: none; border-radius: 999px;
  background: transparent; color: var(--secondary-text-color, #727272);
  font: inherit; font-size: 13px; font-weight: 500; white-space: nowrap;
  cursor: pointer; transition: background 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;
  --mdc-icon-size: 18px;
}
.tab:hover { color: var(--primary-text-color, #212121); }
.tab.selected {
  background: var(--primary-color, #03a9f4);
  color: var(--text-primary-color, #fff);
  font-weight: 600;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
}
/* Modo activo aunque no sea la pestaña seleccionada */
.tab.active:not(.selected) {
  background: rgba(3, 169, 244, 0.14);
  background: color-mix(in srgb, var(--primary-color, #03a9f4) 16%, transparent);
  color: var(--primary-color, #03a9f4);
  font-weight: 600;
  box-shadow: inset 0 0 0 1px rgba(3, 169, 244, 0.32);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--primary-color, #03a9f4) 32%, transparent);
}
.tab.active:not(.selected)::after {
  content: ""; position: absolute; top: 4px; right: 6px;
  width: 6px; height: 6px; border-radius: 50%;
  background: var(--primary-color, #03a9f4);
}
.tab:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: 2px; }
@container (max-width: 350px) {
  .tab-label { display: none; }
  .tab { padding: 8px 6px; --mdc-icon-size: 20px; }
}

/* Panel */
.panel { display: flex; flex-direction: column; gap: 10px; }

/* Tile principal / interruptores */
.tile {
  display: flex; align-items: center; gap: 12px; width: 100%;
  box-sizing: border-box; padding: 10px 12px; border: none; border-radius: 14px;
  background: rgba(127, 127, 127, 0.1);
  color: var(--primary-text-color, #212121);
  font: inherit; text-align: left; cursor: pointer;
  transition: background 0.2s ease;
}
.tile:hover { background: rgba(127, 127, 127, 0.16); }
.tile:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: 1px; }
.tile.on { background: rgba(127, 127, 127, 0.1); }
.tile-icon {
  width: 38px; height: 38px; border-radius: 50%; flex: none;
  display: flex; align-items: center; justify-content: center;
  background: rgba(127, 127, 127, 0.16);
  color: var(--secondary-text-color, #727272);
  --mdc-icon-size: 21px;
  transition: background 0.2s ease, color 0.2s ease;
}
.tile.on .tile-icon { background: var(--primary-color, #03a9f4); color: var(--text-primary-color, #fff); }
.tile-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.tile-name {
  font-size: 15px; font-weight: 500; line-height: 1.25;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.tile-state { font-size: 12px; line-height: 1.3; color: var(--secondary-text-color, #727272); }
.tile.unavailable { cursor: default; opacity: 0.7; }
.tile.unavailable:hover { background: rgba(127, 127, 127, 0.1); }
.tile.unavailable .tile-icon { color: var(--error-color, #f44336); }
.tile.locked { cursor: default; opacity: 0.55; }
.tile.locked:hover { background: rgba(127, 127, 127, 0.1); }
.tramo .tile.locked:hover { background: transparent; }
.tile.compact { padding: 7px 8px; gap: 10px; border-radius: 10px; }
.tile.compact .tile-icon { width: 32px; height: 32px; --mdc-icon-size: 18px; }
.tile.compact .tile-name { font-size: 14px; }
.tile.compact .tile-state { font-size: 11.5px; }

/* Switch visual */
.switch {
  position: relative; flex: none; width: 40px; height: 24px; border-radius: 999px;
  background: rgba(127, 127, 127, 0.5); transition: background 0.2s ease;
}
.switch::after {
  content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px;
  border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
  transition: transform 0.2s ease;
}
.switch.on { background: var(--primary-color, #03a9f4); }
.switch.on::after { transform: translateX(16px); }
.tile.compact .switch { width: 38px; height: 22px; }
.tile.compact .switch::after { width: 16px; height: 16px; }

/* Tramos */
.tramo {
  display: flex; flex-direction: column; gap: 2px;
  padding: 4px; border-radius: 14px; background: rgba(127, 127, 127, 0.06);
}
.tramo .tile { background: transparent; }
.tramo .tile:hover { background: rgba(127, 127, 127, 0.1); }
.tramo .tile.on { background: transparent; }
.tramo .tile:focus-visible { outline-offset: -2px; }
.tramo-body { display: flex; flex-direction: column; padding: 0 0 4px; }
.tramo > .tramo-body:first-child { padding-top: 4px; }
.tramo.locked .tramo-body { opacity: 0.55; }

/* Filas de datos */
.row {
  display: flex; align-items: center; gap: 8px; min-height: 40px;
  width: 100%; box-sizing: border-box; padding: 4px 8px; border: none; border-radius: 10px;
  background: transparent; color: var(--primary-text-color, #212121);
  font: inherit; text-align: left;
}
.row-button { cursor: pointer; transition: background 0.2s ease; }
.row.locked { cursor: default; }
.row-button:hover { background: rgba(127, 127, 127, 0.1); }
.row-button:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: -2px; }
.row-icon {
  display: flex; align-items: center; justify-content: center; flex: none; width: 28px;
  color: var(--secondary-text-color, #727272); --mdc-icon-size: 19px;
}
.row-label { flex: 1; min-width: 0; font-size: 13px; line-height: 1.25; color: var(--secondary-text-color, #727272); }
.row-value {
  flex: none; font-size: 14px; font-weight: 500; white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.row-value.active { color: var(--primary-color, #03a9f4); }
.row-value.muted { color: var(--secondary-text-color, #727272); font-weight: 400; }
.row-value.error { color: var(--error-color, #f44336); font-weight: 400; font-size: 13px; }
.row-chevron { flex: none; color: var(--secondary-text-color, #727272); opacity: 0.55; --mdc-icon-size: 18px; }

/* Stepper numérico */
.stepper {
  flex: none; display: flex; align-items: center; gap: 1px;
  padding: 2px; border-radius: 999px; background: rgba(127, 127, 127, 0.13);
}
.stepper button {
  display: flex; align-items: center; justify-content: center;
  width: 28px; height: 28px; padding: 0; border: none; border-radius: 50%;
  background: transparent; color: var(--primary-text-color, #212121);
  font: inherit; font-size: 17px; line-height: 1; cursor: pointer;
  transition: background 0.2s ease;
}
.stepper button:hover { background: rgba(127, 127, 127, 0.18); }
.stepper button:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: -2px; }
.stepper button:disabled { opacity: 0.35; cursor: default; background: transparent; }
.stepper .stepper-value {
  width: auto; min-width: 30px; padding: 0 4px; border-radius: 999px;
  font-size: 14px; font-weight: 600; font-variant-numeric: tabular-nums;
}

/* Resumen en marcha */
.summary {
  display: flex; flex-direction: column; gap: 10px;
  padding: 10px 12px; border-radius: 14px;
  background: rgba(127, 127, 127, 0.07);
}
.summary.compact { padding: 8px 12px; }
.summary-section { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.summary-section + .summary-section {
  padding-top: 8px;
  border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.16));
}
.summary-title {
  padding: 0 2px 3px; font-size: 11px; font-weight: 600; letter-spacing: 0.06em;
  text-transform: uppercase; color: var(--secondary-text-color, #727272);
}
.summary-row, .summary-item { display: flex; align-items: center; gap: 8px; min-width: 0; padding: 2px; }
.summary-item { min-height: 34px; }
.pump-control {
  display: flex; align-items: center; gap: 4px; min-width: 0;
  margin: -3px 0;
}
.pump-main {
  display: flex; align-items: center; gap: 8px; flex: 1; min-width: 0;
  padding: 4px 2px; border: 0; border-radius: 10px; background: transparent;
  color: inherit; font: inherit; text-align: left; cursor: pointer;
  transition: background 0.2s ease;
}
.pump-main:hover { background: rgba(127, 127, 127, 0.1); }
.pump-main:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: 0; }
.pump-main .summary-row-label { color: var(--primary-text-color, #212121); font-weight: 500; }
.pump-power {
  display: grid; place-items: center; flex: none;
  width: 36px; height: 36px; padding: 0;
  border: 0; border-radius: 11px;
  background: rgba(127, 127, 127, 0.14);
  background: color-mix(in srgb, var(--primary-text-color, #212121) 8%, transparent);
  color: var(--secondary-text-color, #727272);
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease, box-shadow 0.2s ease, filter 0.2s ease, transform 0.08s ease;
  --mdc-icon-size: 20px;
}
.pump-power:hover:not(.active) {
  background: rgba(127, 127, 127, 0.22);
  background: color-mix(in srgb, var(--primary-text-color, #212121) 14%, transparent);
  color: var(--primary-text-color, #212121);
}
.pump-power:active { transform: scale(0.94); }
.pump-power:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: 2px; }
.pump-power.active {
  color: #fff;
  background: linear-gradient(135deg, #06b6d4, #0ea5e9 55%, #3b82f6);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.38);
  box-shadow: 0 4px 12px color-mix(in srgb, #3b82f6 38%, transparent);
}
.pump-power.active:hover { filter: brightness(1.06); color: #fff; }
.summary-row-icon, .summary-item-icon {
  display: flex; align-items: center; justify-content: center; flex: none; width: 22px;
  color: var(--secondary-text-color, #727272); --mdc-icon-size: 18px;
}
.summary-row-icon.ok { color: var(--success-color, #43a047); }
.summary-row-icon.bad { color: var(--error-color, #f44336); }
.summary-row-label {
  flex: 1; min-width: 0; font-size: 13px; line-height: 1.3;
  color: var(--secondary-text-color, #727272);
}
.summary-row-value {
  flex: none; font-size: 14px; font-weight: 600; white-space: nowrap;
  color: var(--primary-text-color, #212121); font-variant-numeric: tabular-nums;
}
.summary-row-value.ok { color: var(--success-color, #43a047); }
.summary-row-value.bad { color: var(--error-color, #f44336); }
.summary-row-value.neutral { color: var(--secondary-text-color, #727272); }
.summary-item-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.summary-item-title {
  font-size: 13.5px; font-weight: 500; line-height: 1.3;
  color: var(--primary-text-color, #212121); overflow-wrap: anywhere;
}
.summary-item-sub {
  font-size: 11.5px; line-height: 1.3; color: var(--secondary-text-color, #727272);
  overflow-wrap: anywhere; font-variant-numeric: tabular-nums;
}
.summary-value, .summary-timer {
  flex: none; font-size: 13.5px; font-weight: 600; white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.summary-value { font-size: 13px; color: var(--primary-color, #03a9f4); }
.summary-timer.active { color: var(--primary-color, #03a9f4); }
.summary-timer.paused { color: var(--warning-color, #ffa600); }
.summary-empty { padding: 3px 2px; font-size: 12.5px; color: var(--secondary-text-color, #727272); }

/* Textos auxiliares */
.hint {
  display: flex; align-items: flex-start; gap: 8px; padding: 0 4px;
  font-size: 12px; line-height: 1.4; color: var(--secondary-text-color, #727272);
}
.hint ha-icon { flex: none; margin-top: 1px; --mdc-icon-size: 16px; }
.empty {
  display: flex; flex-direction: column; align-items: center; gap: 8px;
  padding: 20px 8px 12px; text-align: center;
  font-size: 13px; line-height: 1.45; color: var(--secondary-text-color, #727272);
}
.empty ha-icon { --mdc-icon-size: 32px; opacity: 0.7; }
.empty strong { color: var(--primary-text-color, #212121); font-size: 14px; }

@keyframes pool-pulse {
  0% { transform: scale(.96); opacity: .8; }
  70%, 100% { transform: scale(1.18); opacity: 0; }
}
@keyframes pool-blink {
  50% { opacity: .35; }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
}
`;

export const EDITOR_CSS = `
:host { display: block; }
.editor {
  display: flex; flex-direction: column; gap: 20px; padding: 4px 0 8px;
  color: var(--primary-text-color, #212121);
}
.section-title {
  margin: 0 0 8px 4px; font-size: 12px; font-weight: 600; letter-spacing: 0.06em;
  text-transform: uppercase; color: var(--secondary-text-color, #727272);
}
.section-desc {
  margin: -2px 4px 10px; font-size: 12px; line-height: 1.45;
  color: var(--secondary-text-color, #727272);
}
.field { display: flex; flex-direction: column; gap: 5px; margin: 0 0 14px; }
.field:last-child { margin-bottom: 0; }
.field-label { font-size: 13px; font-weight: 500; color: var(--primary-text-color, #212121); }
.field-help { font-size: 11.5px; line-height: 1.4; color: var(--secondary-text-color, #727272); }
.text-input {
  width: 100%; box-sizing: border-box; padding: 10px 12px;
  border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.35)); border-radius: 8px;
  background: rgba(127, 127, 127, 0.07); color: var(--primary-text-color, #212121);
  font: inherit; font-size: 14px; outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
}
.text-input::placeholder { color: var(--secondary-text-color, #727272); opacity: 0.7; }
select.text-input { cursor: pointer; }
select.text-input option { background: var(--card-background-color, #ffffff); color: var(--primary-text-color, #212121); }
.text-input:focus {
  border-color: var(--primary-color, #03a9f4); background: transparent;
  box-shadow: 0 0 0 1px var(--primary-color, #03a9f4);
}
.field-meta { display: flex; flex-direction: column; gap: 2px; font-size: 11.5px; line-height: 1.35; }
.field-status { color: var(--secondary-text-color, #727272); overflow-wrap: anywhere; }
.field-status.muted { opacity: 0.8; }
.field-status.warn { color: var(--warning-color, #ff9800); }
.field-status.error { color: var(--error-color, #f44336); }
.field-default { color: var(--secondary-text-color, #727272); opacity: 0.85; overflow-wrap: anywhere; }
.field-default[hidden] { display: none; }

/* Modos visibles */
.modes {
  display: flex; flex-direction: column; gap: 2px; padding: 6px;
  border-radius: 14px; background: rgba(127, 127, 127, 0.07);
}
.mode-row {
  position: relative; display: flex; align-items: center; gap: 12px;
  padding: 8px; border-radius: 10px; cursor: pointer;
}
.mode-row:hover { background: rgba(127, 127, 127, 0.09); }
.mode-row input {
  position: absolute; width: 1px; height: 1px; margin: 0; padding: 0;
  opacity: 0; pointer-events: none;
}
.mode-icon {
  width: 34px; height: 34px; border-radius: 50%; flex: none;
  display: flex; align-items: center; justify-content: center;
  background: rgba(127, 127, 127, 0.13); color: var(--secondary-text-color, #727272);
  --mdc-icon-size: 19px; transition: background 0.2s ease, color 0.2s ease;
}
.mode-row:has(input:checked) .mode-icon {
  background: var(--primary-color, #03a9f4); color: var(--text-primary-color, #fff);
}
.mode-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.mode-name { font-size: 14px; font-weight: 500; color: var(--primary-text-color, #212121); }
.mode-desc { font-size: 11.5px; line-height: 1.3; color: var(--secondary-text-color, #727272); }
.switch {
  position: relative; flex: none; width: 40px; height: 24px; border-radius: 999px;
  background: rgba(127, 127, 127, 0.45); transition: background 0.2s ease;
}
.switch::after {
  content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px;
  border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
  transition: transform 0.2s ease;
}
.mode-row input:checked + .switch { background: var(--primary-color, #03a9f4); }
.mode-row input:checked + .switch::after { transform: translateX(16px); }
.mode-row input:focus-visible + .switch { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: 2px; }
.warning {
  display: flex; align-items: center; gap: 8px; margin-top: 8px; padding: 9px 11px;
  border-radius: 10px; font-size: 12px; line-height: 1.35;
  color: var(--warning-color, #ff9800); background: rgba(255, 152, 0, 0.12);
}
.warning[hidden] { display: none; }
.warning ha-icon { flex: none; --mdc-icon-size: 18px; }

/* Grupos de entidades */
.groups { display: flex; flex-direction: column; gap: 8px; }
.group { border-radius: 12px; background: rgba(127, 127, 127, 0.07); overflow: hidden; }
.group-summary, .subgroup-summary {
  list-style: none; display: flex; align-items: center; justify-content: space-between;
  gap: 10px; cursor: pointer; user-select: none;
}
.group-summary::-webkit-details-marker, .subgroup-summary::-webkit-details-marker { display: none; }
.group-summary { padding: 11px 12px; transition: background 0.15s ease; }
.group-summary:hover { background: rgba(127, 127, 127, 0.07); }
.group-summary:focus-visible, .subgroup-summary:focus-visible {
  outline: 2px solid var(--primary-color, #03a9f4); outline-offset: -2px; border-radius: 10px;
}
.group-title {
  display: flex; align-items: center; gap: 10px; min-width: 0;
  font-size: 14px; font-weight: 500; color: var(--primary-text-color, #212121);
}
.group-icon {
  width: 28px; height: 28px; border-radius: 50%; flex: none;
  display: flex; align-items: center; justify-content: center;
  background: rgba(127, 127, 127, 0.14); color: var(--secondary-text-color, #727272);
  --mdc-icon-size: 17px;
}
.group-tail { display: flex; align-items: center; gap: 6px; flex: none; }
.badge {
  padding: 2px 7px; border-radius: 999px; font-size: 10.5px; font-weight: 600;
  color: var(--warning-color, #ff9800); background: rgba(255, 152, 0, 0.16);
}
.badge[hidden] { display: none; }
.chevron {
  display: flex; color: var(--secondary-text-color, #727272);
  transition: transform 0.2s ease; --mdc-icon-size: 20px;
}
details[open] > summary .chevron { transform: rotate(90deg); }
.group-content { display: flex; flex-direction: column; gap: 10px; padding: 2px 12px 14px; }
.subgroup { border-radius: 10px; background: rgba(127, 127, 127, 0.06); overflow: hidden; }
.subgroup-summary { padding: 9px 10px; }
.subgroup-title {
  display: flex; align-items: center; gap: 8px; min-width: 0;
  font-size: 13px; font-weight: 500; color: var(--primary-text-color, #212121);
}
.subgroup-title ha-icon { flex: none; color: var(--secondary-text-color, #727272); --mdc-icon-size: 17px; }
.subgroup-content { padding: 4px 10px 12px; }

.editor-footer { display: flex; justify-content: flex-end; }
.reset-button {
  padding: 8px 12px; border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.35));
  border-radius: 999px; background: transparent;
  color: var(--secondary-text-color, #727272);
  font: inherit; font-size: 12.5px; font-weight: 500; cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}
.reset-button:hover { background: rgba(127, 127, 127, 0.1); color: var(--primary-text-color, #212121); }
.reset-button:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: 2px; }
`;
