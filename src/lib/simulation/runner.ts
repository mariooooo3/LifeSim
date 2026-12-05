/**
 * Pure, framework-free week runner. Mirrors the semantics of
 * `useLifeSimStore.initWorld` + `useLifeSimStore.tick` (no timers, no React,
 * no storage), so the same engine can run headless (CLI / agent skill).
 */
import type { NPC } from "./types";
import type { SimEvent } from "./eventBuilder";
import type { WorldEffects } from "./tick";
import type { WorldEvent } from "./storyteller";
import { DAY_PHASES, DAYS_PER_WEEK, PHASES_PER_DAY, type DayPhase } from "./constants";
import { buildWorldSeed, type WorldSeed } from "./worldSeed";
import { generateNPCs } from "./npcFactory";
import { simulateTick } from "./tick";
import { buildWorldEventSchedule, eventForDay, clampPressure, midDayWorldHint } from "./storyteller";
import { computeWorldPressureProfile } from "./world/worldProfiles";
import { tickPlayerState, type PlayerState } from "./player";
import type { ProfessionArchetypeId } from "./professions";

export interface ActiveWave {
  stressDelta: number;
  energyDelta: number;
  socialBoost: number;
  waveTail: number;
}

export interface RunState {
  world: WorldSeed;
  schedule: WorldEvent[];
  npcs: NPC[];
  /** Day of the NEXT phase to simulate (1..7). */
  day: number;
  /** Index into DAY_PHASES of the NEXT phase to simulate. */
  phaseIndex: number;
  tickCount: number;
  worldPressure: number;
  worldEvent: string;
  activeWave: ActiveWave | null;
  playerState: PlayerState | null;
  /** Drives the player's routine, pay and costs. Null when there is no player. */
  playerArchetype: ProfessionArchetypeId | null;
  ended: boolean;
}

export interface StepResult {
  state: RunState;
  /** The phase that was just simulated. */
  simulated: { day: number; phase: DayPhase };
  events: SimEvent[];
}

/** Same as initWorld: build the world, then run the warm-up tick (day 1, earlyMorning). */
export function createRun(
  regionId: string,
  lat: number,
  lng: number,
  runSeed: number,
  playerState: PlayerState | null = null,
  playerArchetype: ProfessionArchetypeId | null = null,
): { state: RunState; initialNpcs: NPC[]; events: SimEvent[] } {
  const world = buildWorldSeed(regionId, lat, lng, runSeed);
  const worldPressure = computeWorldPressureProfile(world).pressure;
  const schedule = buildWorldEventSchedule(world, DAYS_PER_WEEK);
  const initialNpcs = generateNPCs(world);

  const { npcs, events } = simulateTick({
    npcs: initialNpcs,
    day: 1,
    phase: "earlyMorning",
    worldPressure,
    world,
    tickCount: 0,
  });

  return {
    initialNpcs,
    events,
    state: {
      world,
      schedule,
      npcs,
      day: 1,
      phaseIndex: 1,
      tickCount: 1,
      worldPressure,
      worldEvent: "",
      activeWave: null,
      playerState,
      playerArchetype: playerState ? (playerArchetype ?? "office_worker") : null,
      ended: false,
    },
  };
}

/** Same as store.tick: simulate one phase and advance the clock. */
export function stepRun(prev: RunState): StepResult {
  const { npcs, day, phaseIndex, worldPressure, world, schedule, tickCount, playerState, activeWave } = prev;
  const phase = DAY_PHASES[phaseIndex] as DayPhase;

  let worldEffects: WorldEffects | undefined = undefined;
  let newActiveWave = activeWave;
  if (phaseIndex === 0) {
    const storyEvent = eventForDay(schedule, day);
    if (storyEvent?.npcEffects) {
      worldEffects = storyEvent.npcEffects;
      newActiveWave = {
        stressDelta: storyEvent.npcEffects.stressDelta ?? 0,
        energyDelta: storyEvent.npcEffects.energyDelta ?? 0,
        socialBoost: storyEvent.npcEffects.socialBoost ?? 0,
        waveTail: storyEvent.waveTail ?? 0,
      };
    } else if (activeWave && activeWave.waveTail > 0) {
      const decStress = Math.round(activeWave.stressDelta * activeWave.waveTail);
      const decEnergy = Math.round(activeWave.energyDelta * activeWave.waveTail);
      const decSocial = Math.round(activeWave.socialBoost * activeWave.waveTail);
      if (decStress !== 0 || decEnergy !== 0 || decSocial !== 0) {
        worldEffects = { stressDelta: decStress, energyDelta: decEnergy, socialBoost: decSocial };
        newActiveWave = { stressDelta: decStress, energyDelta: decEnergy, socialBoost: decSocial, waveTail: activeWave.waveTail };
      } else {
        newActiveWave = null;
      }
    }
  }

  const { npcs: updatedNpcs, events } = simulateTick({
    npcs,
    day,
    phase,
    worldPressure,
    world,
    tickCount,
    worldEffects,
  });

  const nextPhaseIndex = (phaseIndex + 1) % PHASES_PER_DAY;
  const nextDay = nextPhaseIndex === 0 ? day + 1 : day;

  let newPressure = worldPressure;
  let newWorldEvent = prev.worldEvent;

  if (nextPhaseIndex === 0) {
    const storyEvent = eventForDay(schedule, nextDay);
    if (storyEvent) {
      newPressure = clampPressure(worldPressure + storyEvent.pressureDelta);
      newWorldEvent = storyEvent.feedText;
      events.push({ id: `world-day${nextDay}`, kind: "world", text: storyEvent.feedText, day: nextDay, phase: "earlyMorning" });
    }
  }

  const hint = midDayWorldHint(day, phase, world);
  if (hint) {
    events.push({ id: `hint-${day}-${tickCount}`, kind: "world", text: hint, day, phase });
  }

  const nextPlayerState = playerState
    ? tickPlayerState(playerState, {
        phase,
        day,
        worldPressure,
        world,
        archetype: prev.playerArchetype ?? "office_worker",
        worldEffects,
      })
    : null;
  const ended = nextDay > DAYS_PER_WEEK && nextPhaseIndex === 0;

  return {
    simulated: { day, phase },
    events,
    state: {
      ...prev,
      npcs: updatedNpcs,
      day: ended ? DAYS_PER_WEEK : nextDay,
      phaseIndex: ended ? PHASES_PER_DAY - 1 : nextPhaseIndex,
      tickCount: tickCount + 1,
      worldPressure: newPressure,
      worldEvent: ended ? "The week is over." : newWorldEvent,
      activeWave: newActiveWave,
      playerState: nextPlayerState,
      ended,
    },
  };
}
