import test from "node:test";
import assert from "node:assert/strict";

import { DEFAULT_ENTITIES, MODES } from "../src/constants.js";
import { EDITOR_FIELDS, EDITOR_GROUPS } from "../src/editor-schema.js";

test("editor schema exposes exactly one field per default entity", () => {
  const entityKeys = Object.values(EDITOR_FIELDS)
    .filter((field) => !field.prop)
    .map((field) => field.key)
    .sort();
  assert.deepEqual(entityKeys, Object.keys(DEFAULT_ENTITIES).sort());
});

test("editor groups cover every visible mode", () => {
  const modeGroups = EDITOR_GROUPS.filter((group) => group.mode).map((group) => group.mode);
  assert.deepEqual(modeGroups, MODES);
});

test("next_attribute is a top-level property field", () => {
  assert.equal(EDITOR_FIELDS.next_attribute.prop, true);
  const group = EDITOR_GROUPS.find((entry) => (entry.fields || []).some((f) => f.key === "next_attribute"));
  assert.equal(group.id, "mejores");
});

test("editor fields declare a domain for entity pickers", () => {
  const allowed = new Set(["switch", "input_boolean", "input_datetime", "input_number", "sensor", "timer"]);
  for (const field of Object.values(EDITOR_FIELDS)) {
    if (field.prop) continue;
    assert.ok(allowed.has(field.domain), `${field.key} has unexpected domain ${field.domain}`);
  }
});

test("summary group exposes the four summary entities as optional", () => {
  const group = EDITOR_GROUPS.find((entry) => entry.id === "resumen");
  assert.ok(group);
  assert.deepEqual(
    group.fields.map((field) => field.key),
    ["pool_state", "next_start", "next_stop", "total_timer"]
  );
  assert.ok(group.fields.every((field) => field.optional === true));
});
