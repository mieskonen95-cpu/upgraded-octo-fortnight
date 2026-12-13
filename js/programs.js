// Fixed-length specialization programs that pause 5/3/1 while they run.
// Pure logic: no DOM, no storage — unit tested in tests/programs.test.js.
import { makeSet, liftWeight, roundTo, uid, WARMUP_SETS } from './core.js';

/** `n` straight sets of `reps` at `pct` of the program's 1RM. */
const work = (n, reps, pct, note) => ({ n, reps, pct, ...(note ? { note } : {}) });

/**
 * Programs are data. Percentages are of the 1RM entered when the program starts.
 * A day has `work` (straight sets, preceded by the usual warm-ups) or `test` (a full
 * max-test ladder: `bar` means the empty bar, `warmup` sets are excluded from e1RM/PRs).
 */
export const PROGRAMS = {
  'russian-bench-4wk': {
    id: 'russian-bench-4wk',
    name: 'Russian Bench (4 weeks)',
    short: 'Russian Bench',
    liftName: 'Bench Press',
    defaultOneRm: { kg: 117.5, lb: 260 },
    description: 'A shortened adaptation of the traditional six-week Russian bench program: 3 bench sessions a week (Mon · Wed · Fri) for 4 weeks, ending with a 1RM test. Percentages are of your current 1RM.',
    guidelines: [
      'Rest 3–5 minutes between demanding work sets.',
      'Keep working sets at RPE 8–9 or lower; avoid failure and grinders.',
      'If a session is too demanding, take 2.5–5 kg off or drop one or two sets rather than forcing the volume.',
      'Not used to high bench volume? Cut week 1 to 4–5 sets per session.',
      'Use consistent technique and your intended test-day pause.',
      'Reduce other chest, shoulder and triceps pressing, especially in weeks 3–4.',
      "Don't make up missed sessions by benching on consecutive days.",
    ],
    weeks: [
      { label: 'Volume accumulation', days: [
        { name: 'Monday', work: [work(6, 4, 0.80)] },
        { name: 'Wednesday', work: [work(6, 2, 0.75)] },
        { name: 'Friday', work: [work(6, 5, 0.80)] },
      ] },
      { label: 'Volume and intensity', days: [
        { name: 'Monday', work: [work(5, 5, 0.825)] },
        { name: 'Wednesday', work: [work(6, 2, 0.75)] },
        { name: 'Friday', work: [work(4, 4, 0.85)] },
      ] },
      { label: 'Intensification', days: [
        { name: 'Monday', work: [work(4, 2, 0.80)] },
        { name: 'Wednesday', work: [work(3, 3, 0.90)] },
        { name: 'Friday', work: [work(3, 2, 0.75)] },
      ] },
      { label: 'Taper and max test', days: [
        { name: 'Monday', work: [work(2, 1, 0.925, 'Up to 95% ({w95}) by readiness — no grinding')] },
        { name: 'Wednesday', work: [work(3, 2, 0.65)] },
        { name: 'Friday', test: true, note: 'Rest 3–5 min between heavy singles. Stop if technique breaks down or anything hurts. Use a spotter or safety arms. A PR is a target, not a requirement.', test_sets: [
          { bar: true, reps: 10, kind: 'warmup' },
          { pct: 0.51, reps: 5, kind: 'warmup' },
          { pct: 0.68, reps: 3, kind: 'warmup' },
          { pct: 0.81, reps: 1 },
          { pct: 0.895, reps: 1 },
          { pct: 0.955, reps: 1 },
          { pct: 1.0, reps: 1, note: 'Optional — assess readiness' },
          { pct: 1.02, reps: 1, note: 'First PR attempt, if ready' },
          { pct: 1.045, reps: 1, note: 'Only if the previous single moved well' },
        ] },
      ] },
    ],
  },
};

export const dayKey = (week, day) => `w${week}d${day}`;

/** Every day of a program in order, as { week, day, key, weekLabel, ...dayDef } (1-based week/day). */
export function programDays(def) {
  return def.weeks.flatMap((wk, wi) => wk.days.map((d, di) => ({ ...d, week: wi + 1, day: di + 1, key: dayKey(wi + 1, di + 1), weekLabel: wk.label })));
}

export function getProgram(id) {
  return PROGRAMS[id] || null;
}

/** A new program run. `pausedCycle` is a copy of the 5/3/1 cycle so it can be restored exactly. */
export function startProgram(id, { liftId, oneRm, cycle, startedAt = new Date().toISOString() }) {
  if (!PROGRAMS[id]) throw new Error(`Unknown program ${id}`);
  return { runId: uid(), id, liftId, oneRm, startedAt, pausedCycle: cycle ? JSON.parse(JSON.stringify(cycle)) : null };
}

/** Keys of the days completed in a run, from finished workouts. */
export function doneKeys(run, workouts) {
  return new Set((workouts || []).filter((w) => w.program?.runId === run.runId).map((w) => w.program.key));
}

/**
 * Where a run stands: the next day to do (first not done, in order), the current week,
 * and whether every day is done.
 */
export function programProgress(run, workouts) {
  const def = getProgram(run.id);
  const days = programDays(def);
  const done = doneKeys(run, workouts);
  const next = days.find((d) => !done.has(d.key)) || null;
  return { days, done, next, week: next ? next.week : def.weeks.length, complete: !next, total: days.length, completed: days.filter((d) => done.has(d.key)).length };
}

const fill = (text, vars) => text.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');

/** Sets for one program day. `settings` supplies warm-ups, rounding and bar weight. */
export function programDaySets(day, lift, oneRm, settings = {}) {
  const base = { ...(lift || {}), tm: oneRm };
  const w = (p) => liftWeight(base, p, settings);
  const sets = [];
  if (day.test) {
    for (const s of day.test_sets) {
      const weight = s.bar ? (settings.barWeight ?? null) : w(s.pct);
      sets.push(makeSet({ kind: s.kind || 'main', pct: s.bar ? null : s.pct, weight, targetReps: s.reps, ...(s.note ? { note: s.note } : {}) }));
    }
    return sets;
  }
  if (settings.warmups !== false) {
    WARMUP_SETS.forEach((s) => sets.push(makeSet({ kind: 'warmup', pct: s.pct, weight: w(s.pct), targetReps: s.reps })));
  }
  for (const g of day.work) {
    const note = g.note ? fill(g.note, { w95: `${w(0.95)}` }) : null;
    for (let i = 0; i < g.n; i++) sets.push(makeSet({ kind: 'main', pct: g.pct, weight: w(g.pct), targetReps: g.reps, ...(note && i === 0 ? { note } : {}) }));
  }
  return sets;
}

/** Short prescription, e.g. "6×4 @ 95" or "1RM test". */
export function daySummary(day, oneRm, lift, settings = {}) {
  if (day.test) return '1RM test';
  const base = { ...(lift || {}), tm: oneRm };
  return day.work.map((g) => `${g.n}×${g.reps} @ ${oneRm > 0 ? liftWeight(base, g.pct, settings) : `${+(g.pct * 100).toFixed(1)}%`}`).join(' + ');
}

/** Heaviest completed single-or-more on the run's test day (null if not tested yet). */
export function testResult(run, workouts) {
  let best = null;
  for (const w of workouts || []) {
    if (w.program?.runId !== run.runId || !w.program.test) continue;
    for (const e of w.entries || []) {
      if (e.exerciseId !== run.liftId) continue;
      for (const s of e.sets) if (s.done && s.kind !== 'warmup' && s.weight > 0 && s.reps >= 1 && (!best || s.weight > best)) best = s.weight;
    }
  }
  return best;
}

/** Suggested training max after the program: 90% of the tested max, rounded. */
export function suggestedTm(result, rounding = 2.5) {
  return result > 0 ? roundTo(result * 0.9, rounding) : null;
}
