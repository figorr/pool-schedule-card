import test from "node:test";
import assert from "node:assert/strict";

import {
  decimalPlaces,
  escapeHtml,
  formatDatetimeState,
  formatHMS,
  formatNumber,
  timerInfo,
  toFinite,
  translateState,
} from "../src/format.js";

test("escapeHtml escapes all special characters", () => {
  assert.equal(escapeHtml(`<a href="x">Tom & 'Jerry'</a>`), "&lt;a href=&quot;x&quot;&gt;Tom &amp; &#39;Jerry&#39;&lt;/a&gt;");
});

test("translateState translates known states and preserves unknown ones", () => {
  assert.equal(translateState("on"), "encendido");
  assert.equal(translateState("off"), "apagado");
  assert.equal(translateState("paused"), "pausado");
  assert.equal(translateState("custom"), "custom");
});

test("formatHMS clamps negative values and pads fields", () => {
  assert.equal(formatHMS(3723), "01:02:03");
  assert.equal(formatHMS(-5), "00:00:00");
  assert.equal(formatHMS(59.9), "00:00:59");
});

test("formatNumber rounds to three decimals", () => {
  assert.equal(formatNumber(2), "2");
  assert.equal(formatNumber(2.0004), "2");
  assert.equal(formatNumber(1.23456), "1.235");
  assert.equal(formatNumber(NaN), "--");
});

test("decimalPlaces handles plain and exponential numbers", () => {
  assert.equal(decimalPlaces(1), 0);
  assert.equal(decimalPlaces(0.25), 2);
  assert.equal(decimalPlaces(1e-5), 5);
  assert.equal(decimalPlaces(NaN), 0);
});

test("formatDatetimeState formats time, date and datetime values", () => {
  assert.equal(
    formatDatetimeState({ state: "08:00:00", attributes: { has_time: true, has_date: false } }),
    "08:00"
  );
  assert.equal(
    formatDatetimeState({ state: "2026-12-28", attributes: { has_date: true, has_time: false } }),
    "28/12/2026"
  );
  assert.equal(
    formatDatetimeState({
      state: "2026-12-28 08:05:00",
      attributes: { has_date: true, has_time: true },
    }),
    "28/12/2026 08:05"
  );
  assert.equal(formatDatetimeState(null), "--:--");
});

test("timerInfo computes active countdown from finishes_at", () => {
  const now = Date.parse("2026-12-28T10:00:00.000Z");
  const info = timerInfo(
    {
      state: "active",
      attributes: {
        finishes_at: "2026-12-28T11:02:03.000Z",
        remaining: "0:00:10",
      },
    },
    now
  );
  assert.deepEqual(info, { text: "01:02:03", active: true, paused: false, idle: false });
});

test("timerInfo reports paused, idle and missing states", () => {
  assert.deepEqual(timerInfo({ state: "paused", attributes: { remaining: "0:12:34" } }), {
    text: "0:12:34",
    active: false,
    paused: true,
    idle: false,
  });
  assert.deepEqual(timerInfo({ state: "idle", attributes: {} }), {
    text: "Inactivo",
    active: false,
    paused: false,
    idle: true,
  });
  assert.equal(timerInfo(null).text, "No disponible");
  assert.equal(timerInfo({ state: "unavailable", attributes: {} }).text, "No disponible");
});

test("toFinite parses numeric strings and keeps zero", () => {
  assert.equal(toFinite("12", 0), 12);
  assert.equal(toFinite("0", 99), 0);
  assert.equal(toFinite("", 7), 0);
  assert.equal(toFinite("abc", 7), 7);
  assert.equal(toFinite(undefined, 7), 7);
});
