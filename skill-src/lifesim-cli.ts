/**
 * LifeSim headless CLI — source of the `lifesim` agent skill script.
 *
 * Runs the deterministic LifeSim engine (utility-AI NPCs, world events,
 * needs/stress/money/relationships) for any of ~500 real cities and prints a
 * JSON snapshot that an AI agent can narrate.
 *
 * Guarantees: no network access, no file reads/writes, no environment
 * variables, no child processes. Output goes to stdout only.
 * Same --city + --seed (+ same options) always yields the same output.
 *
 * Built into skill/lifesim/scripts/lifesim.mjs by scripts/build-skill.mjs.
 */
import { parseArgs } from "node:util";
import { CITIES, FEATURED_CITIES, deriveCityTexture, getCityById, searchCities, type City } from "../src/lib/cities";
import { DAY_PHASES, PHASE_LABELS, FEED_MAX, type DayPhase } from "../src/lib/simulation/constants";
import type { NPC } from "../src/lib/simulation/types";
import type { SimEvent } from "../src/lib/simulation/eventBuilder";
import { computeWorldMood } from "../src/lib/simulation/narrator";
import { computeWorldPressureProfile } from "../src/lib/simulation/world/worldProfiles";
import { createRun, stepRun, type RunState } from "../src/lib/simulation/runner";
import { initialPlayerState, type PlayerState } from "../src/lib/simulation/player";
import type { ProfessionArchetypeId } from "../src/lib/simulation/professions";
import {
  fallbackVariants,
  pickVariant,
  situationOf,
  situationOfPlayer,
  type Situation,
} from "../src/lib/llm/situation";
import type { PlayerProfile } from "../src/store/useLifeSimStore";

const VERSION = "1.0.0";
const SCRIPT = "node scripts/lifesim.mjs";

const ARCHETYPES: ProfessionArchetypeId[] = [
  "student", "junior_dev", "designer", "artist", "freelancer", "office_worker",
  "service_worker", "healthcare", "education", "hospitality", "blue_collar", "unemployed",
];

/** Readable title when --player-job is not given ("The nurse...", not "The healthcare..."). */
const DEFAULT_JOB_TITLE: Record<ProfessionArchetypeId, string> = {
  student: "student",
  junior_dev: "junior developer",
  designer: "designer",
  artist: "artist",
  freelancer: "freelancer",
  office_worker: "office worker",
  service_worker: "shop assistant",
  healthcare: "nurse",
  education: "teacher",
  hospitality: "bartender",
  blue_collar: "electrician",
  unemployed: "job seeker",
};

const USAGE = `LifeSim ${VERSION} — deterministic city-life simulation (JSON output)

Usage:
  ${SCRIPT} cities <query> [--limit N]     Find cities by name or country
  ${SCRIPT} featured                       List featured cities
  ${SCRIPT} run --city <id|name> [options] Simulate and print a snapshot
  ${SCRIPT} help | version

Run options:
  --city <id|name>        City id (e.g. c-tokyo) or name (e.g. "Tokyo")   [required]
  --seed <0..4294967295>  Run seed. Omit for a random one (always echoed back)
  --day <1..7>            Stop at this day (default: run the full week)
  --phase <phase>         Stop after this phase of --day (default: lateNight)
                          ${DAY_PHASES.join(" | ")}
  --npc <id|name>         Focus the cast on one NPC (full memories)
  --player-name <name>    Add the user as a player character
  --player-job <title>    Player profession title (free text)
  --player-archetype <a>  ${ARCHETYPES.join(" | ")}
  --timeline              Include end-of-day snapshots for every simulated day
  --feed <N>              Number of feed lines to include (default ${FEED_MAX}, max 200)
  --compact               Print single-line JSON
`;

class CliError extends Error {}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function roundPlayer(ps: PlayerState): PlayerState {
  return {
    energy: Math.round(ps.energy),
    mood: Math.round(ps.mood),
    money: Math.round(ps.money),
    social: Math.round(ps.social),
    location: ps.location,
    activity: ps.activity,
  };
}

function normPhase(s: string): string {
  return s.toLowerCase().replace(/[^a-z]/g, "");
}

function parsePhase(raw: string): DayPhase {
  const hit = DAY_PHASES.find((p) => normPhase(p) === normPhase(raw) || normPhase(PHASE_LABELS[p]) === normPhase(raw));
  if (!hit) throw new CliError(`Unknown phase "${raw}". Use one of: ${DAY_PHASES.join(", ")}`);
  return hit;
}

function parseIntIn(raw: string, name: string, min: number, max: number): number {
  if (!/^\d+$/.test(raw.trim())) throw new CliError(`--${name} must be an integer between ${min} and ${max}`);
  const n = Number(raw);
  if (n < min || n > max) throw new CliError(`--${name} must be between ${min} and ${max}`);
  return n;
}

function cityOut(c: City) {
  return { id: c.id, name: c.name, country: c.country, lat: c.lat, lng: c.lng };
}

function resolveCity(raw: string): { city: City; alternatives: City[] } {
  const q = raw.trim();
  if (!q || q.length > 80) throw new CliError("--city must be a city id or name (max 80 chars)");
  const byId = getCityById(q) ?? getCityById(q.toLowerCase());
  if (byId) return { city: byId, alternatives: [] };
  const matches = searchCities(q, 5);
  if (matches.length === 0) {
    throw new CliError(`No city matches "${q}". Try: ${SCRIPT} cities <query>`);
  }
  return { city: matches[0], alternatives: matches.slice(1) };
}

function resolveNpc(npcs: NPC[], raw: string): NPC {
  const q = raw.trim().toLowerCase();
  const hit =
    npcs.find((n) => n.id.toLowerCase() === q) ??
    npcs.find((n) => n.name.toLowerCase() === q) ??
    npcs.find((n) => n.name.toLowerCase().includes(q));
  if (!hit) {
    throw new CliError(`No NPC matches "${raw}". Cast: ${npcs.map((n) => `${n.id} (${n.name})`).join(", ")}`);
  }
  return hit;
}

function ruleBasedLine(sit: Situation, id: string): string {
  return pickVariant(fallbackVariants(sit, 4), id);
}

function npcOut(npc: NPC, start: NPC | undefined, all: NPC[], phase: DayPhase, full: boolean) {
  const sit = situationOf(npc, phase);
  const nameOf = (id: string) => all.find((n) => n.id === id)?.name ?? id;
  const opp = npc.activeOpportunity && !npc.activeOpportunity.resolved ? npc.activeOpportunity : null;
  const relationships = Object.entries(npc.relationships)
    .map(([id, r]) => ({ withId: id, withName: nameOf(id), affinity: Math.round(r.affinity), trust: Math.round(r.trust) }))
    .sort((a, b) => b.affinity - a.affinity);

  return {
    id: npc.id,
    name: npc.name,
    age: npc.age,
    role: npc.role,
    doing: npc.currentAction,
    previously: npc.lastAction,
    location: npc.location,
    mood: npc.mood,
    stress: Math.round(npc.stress),
    needs: {
      energy: Math.round(npc.needs.energy),
      social: Math.round(npc.needs.social),
      fun: Math.round(npc.needs.fun),
      money: Math.round(npc.needs.money),
    },
    finances: {
      money: Math.round(npc.money),
      salary: npc.salary,
      rent: npc.rent,
      debt: Math.round(npc.debt),
    },
    hiddenTrait: npc.personality.hiddenTrait,
    traitPhrase: sit.traitPhrase,
    lastMajorEvent: npc.lastMajorEvent,
    missedOpportunities: npc.missedOpportunities,
    opportunity: opp
      ? { title: opp.title, type: opp.type, description: opp.description, deadlineDay: opp.deadlineDay, accepted: opp.accepted }
      : null,
    memories: (full ? npc.memories : npc.memories.slice(0, 2)).map((m) => ({
      day: m.day,
      type: m.type,
      text: m.text,
      impact: m.impact,
    })),
    relationships: full ? relationships : relationships.slice(0, 3),
    arc: start
      ? {
          stressStart: Math.round(start.stress),
          stressNow: Math.round(npc.stress),
          moneyStart: Math.round(start.money),
          moneyNow: Math.round(npc.money),
          moodStart: start.mood,
          moodNow: npc.mood,
        }
      : null,
    situationKey: sit.key,
    ruleBasedLine: ruleBasedLine(sit, npc.id),
  };
}

function situationBrief(sit: Situation) {
  return {
    role: sit.role,
    action: sit.action,
    location: sit.location,
    timeOfDay: sit.timeOfDay,
    stressBand: sit.stressBand,
    moneyBand: sit.moneyBand,
    energyBand: sit.energyBand,
    mood: sit.mood,
    traitPhrase: sit.traitPhrase,
    topMemory: sit.topMemory,
    opportunityTitle: sit.opportunityTitle,
  };
}

function cmdCities(query: string | undefined, limitRaw: string | undefined) {
  if (!query) throw new CliError(`Usage: ${SCRIPT} cities <query>`);
  const limit = limitRaw ? parseIntIn(limitRaw, "limit", 1, 50) : 8;
  return { query, total: CITIES.length, matches: searchCities(query.slice(0, 80), limit).map(cityOut) };
}

interface RunOptions {
  city?: string;
  seed?: string;
  day?: string;
  phase?: string;
  npc?: string;
  "player-name"?: string;
  "player-job"?: string;
  "player-archetype"?: string;
  timeline?: boolean;
  feed?: string;
}

function cmdRun(o: RunOptions) {
  if (!o.city) throw new CliError(`--city is required. Example: ${SCRIPT} run --city "Tokyo" --seed 42`);
  const { city, alternatives } = resolveCity(o.city);

  const seed = o.seed !== undefined
    ? parseIntIn(o.seed, "seed", 0, 0xffffffff)
    : (Date.now() ^ ((Math.random() * 0xffffffff) | 0)) >>> 0;

  const targetDay = o.day !== undefined ? parseIntIn(o.day, "day", 1, 7) : 7;
  const targetPhase: DayPhase = o.phase !== undefined ? parsePhase(o.phase) : "lateNight";
  const feedMax = o.feed !== undefined ? parseIntIn(o.feed, "feed", 0, 200) : FEED_MAX;

  let player: PlayerProfile | null = null;
  if (o["player-name"] !== undefined) {
    const name = o["player-name"].trim().slice(0, 40);
    if (!name) throw new CliError("--player-name cannot be empty");
    const archetypeRaw = (o["player-archetype"] ?? "office_worker").trim().toLowerCase();
    if (!ARCHETYPES.includes(archetypeRaw as ProfessionArchetypeId)) {
      throw new CliError(`Unknown --player-archetype "${archetypeRaw}". Use one of: ${ARCHETYPES.join(", ")}`);
    }
    const job = (o["player-job"] ?? DEFAULT_JOB_TITLE[archetypeRaw as ProfessionArchetypeId]).trim().slice(0, 60);
    player = {
      name,
      age: 0,
      gender: "",
      archetype: job,
      professionTitle: job,
      professionArchetype: archetypeRaw as ProfessionArchetypeId,
      professionDomain: "other",
    };
  }

  // ── simulate ────────────────────────────────────────────────
  const created = createRun(
    city.id,
    city.lat,
    city.lng,
    seed,
    player ? initialPlayerState(player.professionArchetype) : null,
    player ? player.professionArchetype : null,
  );
  let state: RunState = created.state;
  const label = `${city.name}, ${city.country}`;
  let feed: SimEvent[] = [
    { id: "init-world", kind: "world", text: `Life begins in ${label}.`, day: 1, phase: "earlyMorning" },
    ...created.events.slice().reverse(),
  ];
  const startPressure = state.worldPressure;
  let clock: { day: number; phase: DayPhase } = { day: 1, phase: "earlyMorning" };
  const timeline: unknown[] = [];

  const targetIndex = (targetDay - 1) * DAY_PHASES.length + DAY_PHASES.indexOf(targetPhase);
  const indexOf = (c: { day: number; phase: DayPhase }) => (c.day - 1) * DAY_PHASES.length + DAY_PHASES.indexOf(c.phase);

  while (!state.ended && indexOf(clock) < targetIndex) {
    const step = stepRun(state);
    state = step.state;
    clock = step.simulated;
    feed = [...step.events.slice().reverse(), ...feed].slice(0, Math.max(feedMax, FEED_MAX));
    if (o.timeline && clock.phase === "lateNight") {
      timeline.push({
        day: clock.day,
        worldEvent: state.schedule[clock.day - 1]?.title ?? null,
        pressureAfter: round2(state.worldPressure),
        npcs: state.npcs.map((n) => ({
          id: n.id,
          name: n.name,
          stress: Math.round(n.stress),
          mood: n.mood,
          money: Math.round(n.money),
          lastMajorEvent: n.lastMajorEvent,
        })),
        player: state.playerState ? roundPlayer(state.playerState) : null,
      });
    }
  }

  // ── build output ────────────────────────────────────────────
  const focus = o.npc ? resolveNpc(state.npcs, o.npc) : null;
  const castNpcs = focus ? [focus] : state.npcs;
  const startById = new Map(created.initialNpcs.map((n) => [n.id, n]));
  const cast = castNpcs.map((n) => npcOut(n, startById.get(n.id), state.npcs, clock.phase, focus !== null));

  const groups = new Map<string, { situation: Situation; npcIds: string[]; names: string[] }>();
  const addToPlan = (sit: Situation, id: string, name: string) => {
    const g = groups.get(sit.key) ?? { situation: sit, npcIds: [], names: [] };
    g.npcIds.push(id);
    g.names.push(name);
    groups.set(sit.key, g);
  };
  for (const n of castNpcs) addToPlan(situationOf(n, clock.phase), n.id, n.name);

  let playerOut: unknown = null;
  if (player && state.playerState) {
    const ps: PlayerState = state.playerState;
    const sit = situationOfPlayer(player, ps, clock.phase);
    if (!focus) addToPlan(sit, "player", player.name);
    playerOut = {
      name: player.name,
      profession: player.professionTitle,
      archetype: player.professionArchetype,
      state: roundPlayer(ps),
      situationKey: sit.key,
      ruleBasedLine: ruleBasedLine(sit, "player"),
    };
  }

  const ws = state.world;
  const reproduceParts = [`${SCRIPT} run --city ${city.id} --seed ${seed}`];
  if (o.day !== undefined || o.phase !== undefined) reproduceParts.push(`--day ${targetDay} --phase ${targetPhase}`);
  if (player) {
    reproduceParts.push(`--player-name ${JSON.stringify(player.name)} --player-job ${JSON.stringify(player.professionTitle)} --player-archetype ${player.professionArchetype}`);
  }
  if (focus) reproduceParts.push(`--npc ${focus.id}`);
  if (o.timeline) reproduceParts.push("--timeline");
  if (o.feed !== undefined) reproduceParts.push(`--feed ${feedMax}`);

  return {
    lifesim: VERSION,
    reproduce: reproduceParts.join(" "),
    world: {
      cityId: city.id,
      city: city.name,
      country: city.country,
      label,
      lat: city.lat,
      lng: city.lng,
      seed,
      otherMatches: alternatives.map((c) => `${c.name}, ${c.country} (${c.id})`),
      texture: deriveCityTexture(city),
      tendencies: {
        economicPressure: round2(ws.economicPressure),
        socialIntensity: round2(ws.socialIntensity),
        workCulture: round2(ws.workCulture),
        opportunityDensity: round2(ws.opportunityDensity),
        stressLevel: round2(ws.stressLevel),
        paceOfLife: round2(ws.paceOfLife),
      },
      pressure: {
        start: round2(startPressure),
        startLabel: computeWorldPressureProfile(ws).label,
        now: round2(state.worldPressure),
      },
      mood: computeWorldMood(state.worldPressure),
      currentEvent: state.ended ? "The week is over." : (state.worldEvent || `Life begins in ${label}.`),
    },
    clock: {
      day: clock.day,
      phase: clock.phase,
      phaseLabel: PHASE_LABELS[clock.phase],
      weekComplete: state.ended,
      tick: state.tickCount,
    },
    worldEvents: state.schedule
      .filter((e) => e.day <= clock.day)
      .map((e) => ({ day: e.day, title: e.title, category: e.category, text: e.feedText, pressureDelta: round2(e.pressureDelta) })),
    narrationPlan: [...groups.entries()].map(([key, g]) => ({
      key,
      count: g.npcIds.length,
      npcIds: g.npcIds,
      names: g.names,
      situation: situationBrief(g.situation),
    })),
    cast,
    player: playerOut,
    feed: feed.slice(0, feedMax).map((e) => ({ day: e.day ?? null, phase: e.phase ?? null, kind: e.kind, text: e.text })),
    ...(o.timeline ? { timeline } : {}),
  };
}

function main(argv: string[]): number {
  const [command, ...rest] = argv;
  try {
    let result: unknown;
    let compact = false;

    switch (command) {
      case undefined:
      case "help":
      case "--help":
      case "-h":
        process.stdout.write(USAGE);
        return 0;
      case "version":
      case "--version":
        process.stdout.write(`${VERSION}\n`);
        return 0;
      case "featured":
        result = { featured: FEATURED_CITIES.map(cityOut) };
        break;
      case "cities": {
        const { values, positionals } = parseArgs({
          args: rest,
          allowPositionals: true,
          options: { limit: { type: "string" }, compact: { type: "boolean" } },
        });
        compact = values.compact ?? false;
        result = cmdCities(positionals.join(" ").trim() || undefined, values.limit);
        break;
      }
      case "run": {
        const { values } = parseArgs({
          args: rest,
          allowPositionals: false,
          options: {
            city: { type: "string" },
            seed: { type: "string" },
            day: { type: "string" },
            phase: { type: "string" },
            npc: { type: "string" },
            "player-name": { type: "string" },
            "player-job": { type: "string" },
            "player-archetype": { type: "string" },
            timeline: { type: "boolean" },
            feed: { type: "string" },
            compact: { type: "boolean" },
          },
        });
        compact = values.compact ?? false;
        result = cmdRun(values);
        break;
      }
      default:
        throw new CliError(`Unknown command "${command}". Run: ${SCRIPT} help`);
    }

    process.stdout.write(JSON.stringify(result, null, compact ? 0 : 2) + "\n");
    return 0;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    process.stderr.write(JSON.stringify({ error: message }) + "\n");
    return err instanceof CliError || (err as { code?: string })?.code?.startsWith("ERR_PARSE_ARGS") ? 2 : 1;
  }
}

process.exitCode = main(process.argv.slice(2));
