import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PROGRAMS, programDays, programDaySets, programProgress, startProgram, testResult, suggestedTm, daySummary } from '../js/programs.js';
import { defaultState, normalize } from '../js/store.js';

const def = PROGRAMS['russian-bench-4wk'];
const settings = { rounding: 2.5, barWeight: 20, warmups: false };
const lift = { id: 'bench', name: 'Bench Press' };
const work = (d) => programDaySets(d, lift, 117.5, settings);
const days = programDays(def);

test('Russian bench weights match the written program for a 117.5 kg 1RM', () => {
  const expected = [
    ['w1d1', 6, 4, 95], ['w1d2', 6, 2, 87.5], ['w1d3', 6, 5, 95],
    ['w2d1', 5, 5, 97.5], ['w2d2', 6, 2, 87.5], ['w2d3', 4, 4, 100],
    ['w3d1', 4, 2, 95], ['w3d2', 3, 3, 105], ['w3d3', 3, 2, 87.5],
    ['w4d1', 2, 1, 107.5], ['w4d2', 3, 2, 77.5],
  ];
  assert.equal(days.length, 12);
  for (const [key, n, reps, weight] of expected) {
    const sets = work(days.find((d) => d.key === key));
    assert.equal(sets.length, n, key);
    for (const s of sets) assert.deepEqual([s.kind, s.targetReps, s.weight, s.amrap], ['main', reps, weight, false], key);
  }
  assert.match(work(days.find((d) => d.key === 'w4d1'))[0].note, /112\.5/);
  assert.equal(daySummary(days[0], 117.5, lift, settings), '6×4 @ 95');
});

test('test day follows the suggested warm-up and attempt ladder', () => {
  const sets = work(days.at(-1));
  assert.deepEqual(sets.map((s) => [s.weight, s.targetReps]), [[20, 10], [60, 5], [80, 3], [95, 1], [105, 1], [112.5, 1], [117.5, 1], [120, 1], [122.5, 1]]);
  assert.deepEqual(sets.map((s) => s.kind), ['warmup', 'warmup', 'warmup', 'main', 'main', 'main', 'main', 'main', 'main']);
});

test('regular days get warm-ups when enabled', () => {
  const sets = programDaySets(days[0], lift, 117.5, { ...settings, warmups: true });
  assert.equal(sets.filter((s) => s.kind === 'warmup').length, 3);
  assert.equal(sets.length, 9);
});

test('progress, completion and test result come from logged workouts', () => {
  const cycle = { number: 3, week: 2, done: [], complete: false };
  const run = startProgram(def.id, { liftId: 'bench', oneRm: 117.5, cycle });
  cycle.week = 4;
  assert.equal(run.pausedCycle.week, 2, 'paused cycle is a copy');

  let p = programProgress(run, []);
  assert.deepEqual([p.week, p.next.key, p.complete], [1, 'w1d1', false]);

  const log = (d, extra = {}) => ({ id: d.key, program: { runId: run.runId, key: d.key, ...(d.test ? { test: true } : {}) }, entries: [], ...extra });
  const workouts = days.slice(0, 4).map((d) => log(d));
  workouts.push({ id: 'other', program: { runId: 'old', key: 'w2d2' }, entries: [] });
  p = programProgress(run, workouts);
  assert.deepEqual([p.week, p.next.key, p.completed], [2, 'w2d2', 4]);

  const testSets = work(days.at(-1));
  testSets.forEach((s, i) => { if (i <= 7) { s.done = true; s.reps = 1; } });
  const all = [...days.slice(0, 11).map((d) => log(d)), log(days.at(-1), { entries: [{ exerciseId: 'bench', sets: testSets }] })];
  p = programProgress(run, all);
  assert.equal(p.complete, true);
  assert.equal(testResult(run, all), 120);
  assert.equal(suggestedTm(120, 2.5), 107.5);
});

test('store keeps a valid running program and drops an unknown one', () => {
  const s = defaultState();
  assert.equal(s.program, null);
  assert.deepEqual(s.programHistory, []);
  s.program = startProgram(def.id, { liftId: 'x', oneRm: 100, cycle: s.cycle });
  assert.equal(normalize(JSON.parse(JSON.stringify(s))).program.id, def.id);
  assert.equal(normalize({ ...s, program: { id: 'nope', runId: 'r' } }).program, null);
  assert.deepEqual(normalize({ exercises: [] }).programHistory, []);
});
