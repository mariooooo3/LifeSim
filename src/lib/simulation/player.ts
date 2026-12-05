import type { ProfessionArchetypeId } from "./professions";

/** What the player is doing this phase. Location alone is ambiguous: a bartender at the Bar is working. */
export type PlayerActivity = "work" | "social" | "rest" | "errand";

export interface PlayerState {
  energy: number;   // 0-100
  mood:   number;   // 0-100
  money:  number;   // 0-100 gauge, not cash
  social: number;   // 0-100
  location: string; // district: Home | Office | Café | Park | Bar
  activity: PlayerActivity;
}

/** The parts of the world the player reacts to. WorldSeed satisfies this. */
export interface PlayerWorld {
  seed: number;
  economicPressure: number; // 0-1: cost of living
  socialIntensity: number;  // 0-1: how much a night out gives back
  workCulture: number;      // 0-1: overtime and how draining work feels
}

/** The day's city event, applied at Early Morning (same shape as the residents' WorldEffects). */
export interface PlayerWorldEffects {
  stressDelta?: number;
  energyDelta?: number;
  socialBoost?: number;
}

export interface PlayerTickContext {
  phase: string;
  day: number;
  worldPressure: number;
  world: PlayerWorld;
  archetype: ProfessionArchetypeId;
  worldEffects?: PlayerWorldEffects;
}

// ── archetype routines ──────────────────────────────────────────────────────

/**
 * One entry per phase, Early Morning to Late Night. "work+" is overtime: it
 * happens only in cities with a strong work culture, otherwise the player rests.
 */
type PlanStep = readonly ["work" | "work+" | "social" | "rest" | "errand", string];

interface ArchetypeModel {
  plan: readonly PlanStep[];
  pay: number;        // money per work phase
  payJitter: number;  // ± per work phase (tips, gigs, sales)
  workEnergy: number; // energy per work phase
  workMood: number;   // mood per work phase, before work culture
  benefit: number;    // money received every morning (allowance, benefits)
  start: { energy: number; mood: number; money: number; social: number };
}

const H = "Home", O = "Office", C = "Café", P = "Park", B = "Bar";

const MODELS: Record<ProfessionArchetypeId, ArchetypeModel> = {
  student: {
    plan: [["rest", H], ["work", O], ["social", C], ["work", O], ["rest", H], ["social", B], ["social", B], ["rest", H]],
    pay: 1, payJitter: 1, workEnergy: 5, workMood: -1, benefit: 4,
    start: { energy: 75, mood: 70, money: 30, social: 60 },
  },
  junior_dev: {
    plan: [["rest", H], ["work", O], ["social", C], ["work", O], ["work+", O], ["social", B], ["rest", H], ["rest", H]],
    pay: 5, payJitter: 0, workEnergy: 7, workMood: -1, benefit: 0,
    start: { energy: 80, mood: 70, money: 55, social: 45 },
  },
  designer: {
    plan: [["rest", H], ["work", O], ["social", C], ["work", O], ["social", P], ["social", B], ["rest", H], ["rest", H]],
    pay: 5, payJitter: 1, workEnergy: 6, workMood: 0, benefit: 0,
    start: { energy: 80, mood: 70, money: 50, social: 55 },
  },
  artist: {
    plan: [["rest", H], ["rest", H], ["work", H], ["work", H], ["social", C], ["social", B], ["work", H], ["rest", H]],
    pay: 2, payJitter: 4, workEnergy: 5, workMood: 2, benefit: 0,
    start: { energy: 70, mood: 65, money: 30, social: 50 },
  },
  freelancer: {
    plan: [["rest", H], ["work", C], ["work", C], ["social", P], ["work+", H], ["social", B], ["rest", H], ["rest", H]],
    pay: 4, payJitter: 3, workEnergy: 6, workMood: 0, benefit: 0,
    start: { energy: 75, mood: 65, money: 45, social: 45 },
  },
  office_worker: {
    plan: [["rest", H], ["work", O], ["social", C], ["work", O], ["work+", O], ["social", B], ["rest", H], ["rest", H]],
    pay: 4, payJitter: 0, workEnergy: 6, workMood: -2, benefit: 0,
    start: { energy: 80, mood: 70, money: 60, social: 50 },
  },
  service_worker: {
    plan: [["work", C], ["work", C], ["work", C], ["social", P], ["rest", H], ["social", B], ["rest", H], ["rest", H]],
    pay: 3, payJitter: 1, workEnergy: 7, workMood: -2, benefit: 0,
    start: { energy: 75, mood: 65, money: 35, social: 55 },
  },
  healthcare: {
    plan: [["work", O], ["work", O], ["work", O], ["work+", O], ["rest", H], ["social", B], ["rest", H], ["rest", H]],
    pay: 3, payJitter: 0, workEnergy: 9, workMood: 0, benefit: 0,
    start: { energy: 75, mood: 65, money: 55, social: 40 },
  },
  education: {
    plan: [["rest", H], ["work", O], ["work", O], ["social", C], ["work+", H], ["rest", H], ["rest", H], ["rest", H]],
    pay: 4, payJitter: 0, workEnergy: 7, workMood: 1, benefit: 0,
    start: { energy: 75, mood: 70, money: 45, social: 50 },
  },
  hospitality: {
    plan: [["rest", H], ["rest", H], ["social", P], ["work", B], ["work", B], ["work", B], ["work", B], ["rest", H]],
    pay: 2, payJitter: 3, workEnergy: 6, workMood: -1, benefit: 0,
    start: { energy: 70, mood: 65, money: 35, social: 60 },
  },
  blue_collar: {
    plan: [["work", O], ["work", O], ["social", C], ["work", O], ["rest", H], ["social", B], ["rest", H], ["rest", H]],
    pay: 4, payJitter: 0, workEnergy: 9, workMood: -1, benefit: 0,
    start: { energy: 85, mood: 65, money: 45, social: 50 },
  },
  unemployed: {
    plan: [["rest", H], ["errand", C], ["rest", H], ["errand", H], ["social", P], ["rest", H], ["rest", H], ["rest", H]],
    pay: 0, payJitter: 0, workEnergy: 0, workMood: 0, benefit: 2,
    start: { energy: 75, mood: 55, money: 35, social: 45 },
  },
};

const PHASE_INDEX: Record<string, number> = {
  earlyMorning: 0, lateMorning: 1, earlyNoon: 2, lateNoon: 3,
  earlyEvening: 4, lateEvening: 5, night: 6, lateNight: 7,
};

const SLEEP_PHASES = new Set(["earlyMorning", "night", "lateNight"]);
const EVENING_PHASES = new Set(["earlyEvening", "lateEvening"]);

function modelFor(archetype: ProfessionArchetypeId): ArchetypeModel {
  return MODELS[archetype] ?? MODELS.office_worker;
}

export function initialPlayerState(archetype: ProfessionArchetypeId): PlayerState {
  return { ...modelFor(archetype).start, location: "Home", activity: "rest" };
}

/** Starting state of an office worker. Prefer initialPlayerState(archetype). */
export const INITIAL_PLAYER_STATE: PlayerState = initialPlayerState("office_worker");

/** Deterministic integer in [-span, span] for this run, day, phase and purpose. */
function jitter(seed: number, day: number, phaseIdx: number, salt: number, span: number): number {
  if (span <= 0) return 0;
  let h = 0x811c9dc5 ^ (seed >>> 0);
  for (const v of [day, phaseIdx, salt]) {
    h = Math.imul(h ^ v, 0x01000193) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 0x5bd1e995) >>> 0;
  }
  return (h % (2 * span + 1)) - span;
}

/**
 * Advance the player by one phase. The routine comes from the archetype; the
 * city sets what things cost and give back; the player bends the routine when
 * exhausted, broke or lonely, so different people end the week differently.
 */
export function tickPlayerState(prev: PlayerState, ctx: PlayerTickContext): PlayerState {
  const m = modelFor(ctx.archetype);
  const phaseIdx = PHASE_INDEX[ctx.phase] ?? 0;
  const w = ctx.world;
  const [planned, plannedLoc] = m.plan[phaseIdx];

  let energy = prev.energy;
  let mood = prev.mood;
  let money = prev.money;
  let social = prev.social;

  // Start of day: rent and food, any allowance, and the city's event of the day.
  if (phaseIdx === 0) {
    money += m.benefit - (2 + Math.round(w.economicPressure * 4));
    const fx = ctx.worldEffects;
    if (fx) {
      mood -= Math.round((fx.stressDelta ?? 0) / 2);
      energy += Math.round((fx.energyDelta ?? 0) / 2);
      social += Math.round((fx.socialBoost ?? 0) / 2);
    }
  }

  // Bend the routine to the player's state.
  let activity: PlayerActivity;
  let location = plannedLoc;
  if (planned === "work+") {
    activity = w.workCulture >= 0.55 ? "work" : "rest";
    if (activity === "rest") location = H;
  } else {
    activity = planned;
  }
  if (activity === "work" && energy < 8) {
    activity = "rest"; location = H; mood -= 3;                  // too drained to show up
  } else if ((activity === "social" || activity === "errand") && energy < 15) {
    activity = "rest"; location = H;                             // stays in
  } else if (activity === "social" && location !== P && money < 8) {
    location = P; mood -= 2;                                     // can't afford it: a free walk instead
  } else if (activity === "rest" && EVENING_PHASES.has(ctx.phase) && social < 25 && energy >= 30) {
    activity = "social"; location = money >= 8 ? B : P;          // goes out to see people
  }
  if (activity === "rest") location = H;

  switch (activity) {
    case "work":
      energy -= m.workEnergy;
      money += Math.max(0, m.pay + jitter(w.seed, ctx.day, phaseIdx, 1, m.payJitter));
      mood += m.workMood - Math.round(w.workCulture * 3);
      social += 1;
      break;
    case "social":
      energy -= 4;
      // A walk in the park is free; cafés and bars cost more in expensive cities.
      if (location === C) money -= 1 + Math.round(w.economicPressure * 2);
      else if (location === B) money -= 2 + Math.round(w.economicPressure * 3);
      // Diminishing returns: company helps most when lonely; lively cities give more.
      social += Math.max(1, Math.round((100 - social) * (0.12 + w.socialIntensity * 0.12)));
      mood += 4;
      break;
    case "errand":
      energy -= 3;
      money -= 1;
      mood += -2 + jitter(w.seed, ctx.day, phaseIdx, 2, 2);
      break;
    case "rest":
      // Diminishing returns: rest restores most when drained.
      energy += Math.max(1, Math.round((100 - energy) * (SLEEP_PHASES.has(ctx.phase) ? 0.22 : 0.08)));
      social -= SLEEP_PHASES.has(ctx.phase) ? 1 : 3;              // asleep is not lonely
      mood += 1;
      break;
  }

  // The player's own state weighs on mood...
  if (energy < 20) mood -= 2;
  if (money < 15) mood -= 2;
  if (social < 20) mood -= 2;
  // ...and mood drifts back toward a baseline the city sets: lower where life is harder.
  const baseline = 65 - Math.round(ctx.worldPressure * 25);
  mood += Math.round((baseline - mood) * 0.15);
  mood += jitter(w.seed, ctx.day, phaseIdx, 3, 1);

  const clamp = (v: number) => Math.max(0, Math.min(100, v));
  return {
    energy: clamp(energy),
    mood: clamp(mood),
    money: clamp(money),
    social: clamp(social),
    location,
    activity,
  };
}
