import test from "node:test";
import assert from "node:assert/strict";
import { errorsFor } from "./validate-data.mjs";

const emptySet = {
  sources: [], zones: [], habitats: [], taxons: [],
  occurrences: [], "encounter-weights": [], collectibles: [],
};

test("real data must not carry estDemo", () => {
  const set = { ...emptySet, sources: [{ id: "s1", url: "x", licence: "x", dateConsultation: "2026-01-01", estDemo: true }] };
  const errors = errorsFor("real", set);
  assert.ok(errors.some((e) => e.includes("estDemo interdit")));
});

test("fixtures must carry estDemo and raisonDemo", () => {
  const set = { ...emptySet, taxons: [{ id: "t1" }] };
  const errors = errorsFor("fixtures", set);
  assert.ok(errors.some((e) => e.includes("estDemo doit être true")));
  assert.ok(errors.some((e) => e.includes("raisonDemo manquant")));
});

test("duplicate ids are rejected", () => {
  const set = { ...emptySet, taxons: [{ id: "t1", estDemo: true, raisonDemo: "x" }, { id: "t1", estDemo: true, raisonDemo: "x" }] };
  const errors = errorsFor("fixtures", set);
  assert.ok(errors.some((e) => e.includes("id dupliqué")));
});

test("dangling reference is rejected", () => {
  const set = { ...emptySet, habitats: [{ id: "h1", zoneId: "missing-zone", estDemo: true, raisonDemo: "x" }] };
  const errors = errorsFor("fixtures", set);
  assert.ok(errors.some((e) => e.includes("introuvable")));
});

test("occurrence estime without frequenceObservee is rejected", () => {
  const set = { ...emptySet, occurrences: [{ id: "o1", statut: "estime", estDemo: true, raisonDemo: "x" }] };
  const errors = errorsFor("fixtures", set);
  assert.ok(errors.some((e) => e.includes('statut "estime" exige')));
});

test("occurrence non_estime with frequenceObservee is rejected", () => {
  const set = { ...emptySet, occurrences: [{ id: "o1", statut: "non_estime", frequenceObservee: 0.5, estDemo: true, raisonDemo: "x" }] };
  const errors = errorsFor("fixtures", set);
  assert.ok(errors.some((e) => e.includes('ne doit pas porter')));
});

test("valid fixture set has no errors", () => {
  const set = {
    ...emptySet,
    sources: [{ id: "s1", estDemo: true, raisonDemo: "x" }],
    zones: [{ id: "z1", sourceId: "s1", estDemo: true, raisonDemo: "x" }],
  };
  assert.deepEqual(errorsFor("fixtures", set), []);
});
