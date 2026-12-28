import test from "node:test";
import assert from "node:assert/strict";

import { resolveConfig } from "../src/config.js";
import {
  DEFAULT_ENTITIES,
  DEFAULT_ICON,
  DEFAULT_NEXT_ATTRIBUTE,
  DEFAULT_SUMMARY,
  DEFAULT_TITLE,
  MODES,
} from "../src/constants.js";

test("default config uses every default entity and shows all modes", () => {
  const resolved = resolveConfig({});
  assert.equal(resolved.title, DEFAULT_TITLE);
  assert.equal(resolved.icon, DEFAULT_ICON);
  assert.equal(resolved.nextAttribute, DEFAULT_NEXT_ATTRIBUTE);
  assert.equal(resolved.summary, DEFAULT_SUMMARY);
  assert.deepEqual(resolved.modes, MODES);
  assert.deepEqual(resolved.entities, DEFAULT_ENTITIES);
});

test("every default entity is a valid entity id with a known domain", () => {
  for (const id of Object.values(DEFAULT_ENTITIES)) {
    assert.match(id, /^[a-z_]+\.[a-z0-9_]+$/);
  }
  assert.equal(Object.keys(DEFAULT_ENTITIES).length, 48);
});

test("summary option accepts auto, always, off and booleans", () => {
  assert.equal(resolveConfig({ summary: "auto" }).summary, "auto");
  assert.equal(resolveConfig({ summary: " ALWAYS " }).summary, "always");
  assert.equal(resolveConfig({ summary: "off" }).summary, "off");
  assert.equal(resolveConfig({ summary: true }).summary, "always");
  assert.equal(resolveConfig({ summary: false }).summary, "off");
  assert.equal(resolveConfig({ summary: "otro" }).summary, DEFAULT_SUMMARY);
  assert.equal(resolveConfig({ summary: 42 }).summary, DEFAULT_SUMMARY);
});

test("top-level options can be overridden and trimmed", () => {
  const resolved = resolveConfig({
    title: "  Mi piscina  ",
    icon: " mdi:swim ",
    next_attribute: " hora ",
  });
  assert.equal(resolved.title, "Mi piscina");
  assert.equal(resolved.icon, "mdi:swim");
  assert.equal(resolved.nextAttribute, "hora");
});

test("blank top-level options fall back to defaults", () => {
  const resolved = resolveConfig({ title: "  ", icon: "", next_attribute: "" });
  assert.equal(resolved.title, DEFAULT_TITLE);
  assert.equal(resolved.icon, DEFAULT_ICON);
  assert.equal(resolved.nextAttribute, DEFAULT_NEXT_ATTRIBUTE);
});

test("modes are filtered in canonical order and deduplicated", () => {
  assert.deepEqual(resolveConfig({ modes: ["tiempo", "manual", "tiempo", "otro"] }).modes, [
    "manual",
    "tiempo",
  ]);
  assert.deepEqual(resolveConfig({ modes: [] }).modes, []);
  assert.deepEqual(resolveConfig({ modes: "manual" }).modes, MODES);
});

test("entity overrides keep defaults for omitted keys", () => {
  const resolved = resolveConfig({
    entities: { manual_switch: "input_boolean.otra_manual" },
  });
  assert.equal(resolved.entities.manual_switch, "input_boolean.otra_manual");
  assert.equal(resolved.entities.horario_auto, DEFAULT_ENTITIES.horario_auto);
});

test("empty string and null disable an entity", () => {
  const resolved = resolveConfig({ entities: { pump: "", manual_switch: null } });
  assert.equal(resolved.entities.pump, "");
  assert.equal(resolved.entities.manual_switch, "");
});

test("invalid or unknown entities are ignored safely", () => {
  const resolved = resolveConfig({
    entities: { desconocida: "input_boolean.x", pump: "  switch.otra_bomba  " },
  });
  assert.equal(resolved.entities.pump, "switch.otra_bomba");
  assert.equal(resolved.entities.desconocida, undefined);
  assert.deepEqual(resolveConfig({ entities: [] }).entities, DEFAULT_ENTITIES);
  assert.deepEqual(resolveConfig(null).entities, DEFAULT_ENTITIES);
});
