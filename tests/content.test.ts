// Checks the real content against the real demos.
import { expect, test } from 'vitest';
import { brokenReferences } from '../src/catalog/catalog.ts';
import { loadCatalog } from '../src/catalog/load.ts';
import { pictureId } from '../src/catalog/types.ts';
import { demos } from '../src/demos/registry.ts';
import { DEMO_HEIGHT, DEMO_WIDTH } from '../src/demos/size.ts';
import { targetNames } from '../src/demos/types.ts';
import { exactMipLevels } from '../src/gl/targets.ts';

const catalog = loadCatalog();

test('every link and related term names a real term', () => {
  expect(brokenReferences(catalog)).toEqual([]);
});

test('every category has a cover picture from one of its own terms', () => {
  const bad = catalog.categories.filter((category) => catalog.byId.get(category.cover)?.category !== category.id);
  expect(bad.map((category) => category.id)).toEqual([]);
});

test('every term has its own demo', () => {
  expect(catalog.terms.filter((term) => !demos[pictureId(term)]).map((term) => term.id)).toEqual([]);
});

test('every demo belongs to a term', () => {
  const owned = new Set(catalog.terms.map(pictureId));
  expect(Object.keys(demos).filter((id) => !owned.has(id))).toEqual([]);
});

test('every term states its cost and its failure case', () => {
  expect(catalog.terms.filter((term) => !term.cost || !term.fails).map((term) => term.id)).toEqual([]);
});

test('every divider compares a real control at a value in its range', () => {
  const bad = Object.entries(demos).filter(([, spec]) => {
    if (!spec.compare) return false;
    const control = spec.controls.find((c) => c.id === spec.compare!.control);
    const off = spec.compare.off;
    if (!control) return true;
    if (control.kind === 'slider') return off < control.min || off > control.max;
    if (control.kind === 'choice') return !Number.isInteger(off) || off < 0 || off >= control.options.length;
    return off !== 0 && off !== 1;
  });
  expect(bad.map(([id]) => id)).toEqual([]);
});

test('every divider starts with two different sides', () => {
  const same = Object.entries(demos).filter(([, spec]) => {
    const control = spec.controls.find((c) => c.id === spec.compare?.control);
    return control && Number(control.value) === spec.compare!.off;
  });
  expect(same.map(([id]) => id)).toEqual([]);
});

test('every camera starts inside its own limits', () => {
  const bad = Object.entries(demos).filter(([, { camera }]) => {
    if (!camera) return false;
    const inside = (value: number, [min, max]: [number, number]) => value >= min && value <= max;
    return !inside(camera.yaw, camera.yawRange) || !inside(camera.pitch, camera.pitchRange);
  });
  expect(bad.map(([id]) => id)).toEqual([]);
});

test('every pass reads only targets that some pass writes', () => {
  const bad = Object.entries(demos).flatMap(([id, spec]) => {
    const written = new Set(spec.passes.flatMap(targetNames));
    return spec.passes.flatMap((pass) => pass.inputs ?? []).filter((name) => !written.has(name)).map((name) => `${id}: ${name}`);
  });
  expect(bad).toEqual([]);
});

test('the demo size gives the six exact mip halvings that Hi-Z uses', () => {
  expect(exactMipLevels(DEMO_WIDTH, DEMO_HEIGHT)).toBe(7);
});
