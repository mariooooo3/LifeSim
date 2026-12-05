#!/usr/bin/env node
/**
 * End-to-end checks for the `lifesim` skill. Run `npm run skill:build` first.
 *
 *  1. Parity: the headless runner (used by the skill) reproduces the web app's
 *     store (initWorld + tick) exactly, phase by phase, including the player.
 *  2. CLI: every city runs a full week; every day/phase stop, every player
 *     archetype, determinism, and argument errors.
 *  3. Package: SKILL.md frontmatter and the folder layout Agensi expects.
 */
import { build } from "esbuild";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const skillDir = join(root, "skill", "lifesim");
const cli = join(skillDir, "scripts", "lifesim.mjs");

let failures = 0;
const fail = (msg) => {
  failures++;
  console.error(`  FAIL ${msg}`);
};
const check = (cond, msg) => {
  if (!cond) fail(msg);
};

// ── 1. Parity: runner vs. store ─────────────────────────────────────────────
const harness = `
import { useLifeSimStore } from "@/store/useLifeSimStore";
import { createRun, stepRun } from "@/lib/simulation/runner";
import { initialPlayerState } from "@/lib/simulation/player";
import type { ProfessionArchetypeId } from "@/lib/simulation/professions";
import { CITIES } from "@/lib/cities";

const ARCHETYPES: ProfessionArchetypeId[] = [
  "student", "junior_dev", "designer", "artist", "freelancer", "office_worker",
  "service_worker", "healthcare", "education", "hospitality", "blue_collar", "unemployed",
];

export const cityIds = (): string[] => CITIES.map((c) => c.id);

// Opportunity ids come from a process-wide counter; they are labels, not simulation state.
const norm = (k: string, v: unknown) => (k === "id" && typeof v === "string" && v.startsWith("opp-") ? "opp" : v);

export function parity(seeds: number[], cityStride: number): string[] {
  const errors: string[] = [];
  const store = useLifeSimStore;
  for (let ci = 0; ci < CITIES.length; ci += cityStride) {
    const city = CITIES[ci];
    for (const [si, seed] of seeds.entries()) {
      const before = errors.length;
      // Rotate archetypes so every player routine is compared against the store.
      const archetype = ARCHETYPES[(ci + si) % ARCHETYPES.length];
      const realNow = Date.now, realRandom = Math.random;
      // initWorld derives runSeed = (Date.now() ^ (Math.random()*2^32|0)) >>> 0
      Date.now = () => seed;
      Math.random = () => 0;
      try {
        store.getState().setPlayer({
          name: "P", age: 30, gender: "", archetype: "x", professionTitle: "x",
          professionArchetype: archetype, professionDomain: "other",
        });
        store.getState().initWorld(city.id, city.lat, city.lng, city.name);
      } finally {
        Date.now = realNow;
        Math.random = realRandom;
      }
      let run = createRun(city.id, city.lat, city.lng, seed >>> 0, initialPlayerState(archetype), archetype).state;
      for (let step = 0; step <= 56; step++) {
        const s = store.getState();
        const a = JSON.stringify([s.npcs, s.day, s.phaseIndex, s.tickCount, s.worldPressure, s.playerState, s.activeWave, s.runEnded], norm);
        const b = JSON.stringify([run.npcs, run.day, run.phaseIndex, run.tickCount, run.worldPressure, run.playerState, run.activeWave, run.ended], norm);
        if (a !== b) {
          const names = ["npcs", "day", "phaseIndex", "tickCount", "worldPressure", "playerState", "activeWave", "ended"];
          const pa = JSON.parse(a), pb = JSON.parse(b);
          const which = names.filter((_, i) => JSON.stringify(pa[i]) !== JSON.stringify(pb[i]));
          let detail = "";
          if (which.includes("npcs")) {
            const i = pa[0].findIndex((n: unknown, k: number) => JSON.stringify(n) !== JSON.stringify(pb[0][k]));
            const keys = Object.keys(pa[0][i]).filter((k) => JSON.stringify(pa[0][i][k]) !== JSON.stringify(pb[0][i][k]));
            detail = " npc " + i + " fields " + keys.join(",") + " store=" + JSON.stringify(keys.map((k) => pa[0][i][k])) + " runner=" + JSON.stringify(keys.map((k) => pb[0][i][k]));
          }
          errors.push(city.id + " seed " + seed + " diverges at step " + step + " in " + which.join(",") + detail);
          break;
        }
        if (run.ended) break;
        s.tick();
        run = stepRun(run).state;
      }
      if (!run.ended && errors.length === before) errors.push(city.id + " seed " + seed + " did not finish the week");
    }
  }
  return errors;
}
`;

console.log("1. Parity: runner vs. store");
const tmp = mkdtempSync(join(tmpdir(), "lifesim-verify-"));
let allCityIds = [];
try {
  const outfile = join(tmp, "harness.mjs");
  await build({
    stdin: { contents: harness, loader: "ts", resolveDir: root, sourcefile: "harness.ts" },
    outfile,
    bundle: true,
    platform: "node",
    format: "esm",
    tsconfig: join(root, "tsconfig.json"),
    logLevel: "warning",
    plugins: [
      {
        // The store's network-backed LLM modules are irrelevant to the simulation.
        name: "stub-llm",
        setup(b) {
          b.onResolve({ filter: /(endSummary\.functions|narrateNPCs)$/ }, (args) => ({ path: args.path, namespace: "stub" }));
          b.onLoad({ filter: /.*/, namespace: "stub" }, () => ({
            contents: "export const generateEndSummary = async () => ({}); export const fetchNarrationVariants = async () => null;",
            loader: "js",
          }));
        },
      },
    ],
  });
  const { parity, cityIds } = await import(pathToFileURL(outfile).href);
  allCityIds = cityIds();
  const errors = parity([0, 42, 2024, 4294967295], 7);
  errors.forEach(fail);
  console.log(`  ${errors.length === 0 ? "ok" : "FAILED"} (every 7th city x 4 seeds, 56 phases each)`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

// ── 2. CLI end to end ───────────────────────────────────────────────────────
if (process.argv.includes("--parity-only")) {
  console.log(failures === 0 ? "\nParity passed." : `\n${failures} check(s) failed.`);
  process.exit(failures === 0 ? 0 : 1);
}
const runCli = (args) => spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });
const runJson = (args) => {
  const r = runCli(args);
  if (r.status !== 0) throw new Error(`lifesim ${args.join(" ")} -> exit ${r.status}: ${r.stderr}`);
  return { json: JSON.parse(r.stdout), raw: r.stdout };
};
const PHASES = ["earlyMorning", "lateMorning", "earlyNoon", "lateNoon", "earlyEvening", "lateEvening", "night", "lateNight"];

console.log("2. CLI");
const { json: all } = runJson(["cities", "a", "--limit", "50"]);
check(all.total >= 500, `expected >= 500 cities, got ${all.total}`);

// Every city, full week.
const uniqueIds = [...new Set(allCityIds)];
check(uniqueIds.length === all.total, `${allCityIds.length} cities, ${uniqueIds.length} unique ids, CLI reports ${all.total}`);
let weekRuns = 0;
for (const id of uniqueIds) {
  try {
    const { json: j } = runJson(["run", "--city", id, "--seed", "7", "--compact"]);
    weekRuns++;
    check(j.world.cityId === id, `${id}: resolved to ${j.world.cityId}`);
    check(j.clock.day === 7 && j.clock.phase === "lateNight" && j.clock.weekComplete && j.clock.tick === 56, `${id}: bad final clock`);
    check(j.cast.length === 10, `${id}: cast ${j.cast.length}`);
    check(j.worldEvents.length === 7, `${id}: ${j.worldEvents.length} world events`);
    check(j.narrationPlan.reduce((s, g) => s + g.count, 0) === 10, `${id}: narration plan does not cover the cast`);
    for (const c of j.cast) {
      const nums = [c.stress, c.needs.energy, c.needs.social, c.needs.fun, c.needs.money, c.finances.money, c.finances.debt];
      check(nums.every(Number.isFinite), `${id}/${c.id}: non-finite stat`);
      check(c.stress >= 0 && c.stress <= 100, `${id}/${c.id}: stress ${c.stress}`);
      check(typeof c.ruleBasedLine === "string" && c.ruleBasedLine.length > 20 && !/still still/i.test(c.ruleBasedLine), `${id}/${c.id}: bad ruleBasedLine`);
      check(c.name && c.role && c.traitPhrase, `${id}/${c.id}: missing identity`);
    }
  } catch (e) {
    fail(e.message);
  }
}
console.log(`  full week ran for ${weekRuns}/${uniqueIds.length} cities`);

// Every stop point.
for (let d = 1; d <= 7; d++) {
  PHASES.forEach((p, i) => {
    const { json: j } = runJson(["run", "--city", "c-tokyo", "--seed", "42", "--day", String(d), "--phase", p, "--compact"]);
    check(j.clock.day === d && j.clock.phase === p, `stop ${d}/${p}: clock ${j.clock.day}/${j.clock.phase}`);
    check(j.clock.tick === (d - 1) * 8 + i + 1, `stop ${d}/${p}: tick ${j.clock.tick}`);
    check(j.worldEvents.length === d, `stop ${d}/${p}: ${j.worldEvents.length} events`);
  });
}
console.log("  56 day/phase stops checked");

// Snapshots taken mid-week agree with the full run's timeline.
{
  const { json: full } = runJson(["run", "--city", "c-paris", "--seed", "99", "--timeline", "--compact"]);
  check(full.timeline.length === 7, "timeline should have 7 days");
  for (let d = 1; d <= 7; d++) {
    const { json: snap } = runJson(["run", "--city", "c-paris", "--seed", "99", "--day", String(d), "--compact"]);
    const t = full.timeline[d - 1];
    const same = snap.cast.every((c, i) => c.stress === t.npcs[i].stress && c.finances.money === t.npcs[i].money && c.mood === t.npcs[i].mood);
    check(same, `timeline day ${d} differs from a --day ${d} snapshot`);
  }
}

// Player archetypes, focus, determinism, name lookup.
for (const a of ["student", "junior_dev", "designer", "artist", "freelancer", "office_worker", "service_worker", "healthcare", "education", "hospitality", "blue_collar", "unemployed"]) {
  const { json: j } = runJson(["run", "--city", "c-iasi", "--seed", "3", "--day", "2", "--player-name", "Mário Ț", "--player-archetype", a, "--compact"]);
  check(j.player && j.player.archetype === a && j.player.name === "Mário Ț", `player ${a} missing`);
  check(j.narrationPlan.some((g) => g.npcIds.includes("player")), `player ${a} not in narrationPlan`);
  check(["work", "social", "rest", "errand"].includes(j.player.state.activity), `player ${a} has no activity`);
}
// The player's week must depend on archetype, city and seed, and not saturate.
{
  const end = (city, seed, a) =>
    JSON.stringify(runJson(["run", "--city", city, "--seed", String(seed), "--player-name", "P", "--player-archetype", a, "--compact", "--feed", "0"]).json.player.state);
  const byArch = new Set(["student", "junior_dev", "healthcare", "hospitality", "unemployed"].map((a) => end("c-london", 5, a)));
  check(byArch.size === 5, `player end state should differ by archetype (got ${byArch.size}/5 distinct)`);
  const byCity = new Set(["c-london", "c-bucharest", "c-tokyo", "c-nairobi"].map((c) => end(c, 5, "office_worker")));
  check(byCity.size === 4, `player end state should differ by city (got ${byCity.size}/4 distinct)`);
  const bySeed = new Set([1, 2, 3].map((s) => end("c-lisbon", s, "freelancer")));
  check(bySeed.size === 3, `player end state should differ by seed (got ${bySeed.size}/3 distinct)`);
  for (const s of [...byArch, ...byCity, ...bySeed].map((x) => JSON.parse(x))) {
    const pinned = ["energy", "mood", "money", "social"].filter((k) => s[k] === 0 || s[k] === 100);
    check(pinned.length <= 1, `player gauges pinned at the limits: ${pinned.join(", ")}`);
  }
}
{
  const a = runJson(["run", "--city", "Tokyo", "--seed", "123", "--timeline"]).raw;
  const b = runJson(["run", "--city", "c-tokyo", "--seed", "123", "--timeline"]).raw;
  const c = runJson(["run", "--city", "c-tokyo", "--seed", "124", "--timeline"]).raw;
  check(a === b, "same city + seed must give identical output");
  check(a !== c, "different seeds should give different output");
  const { json: f } = runJson(["run", "--city", "c-tokyo", "--seed", "123", "--npc", "npc-4"]);
  check(f.cast.length === 1 && f.cast[0].id === "npc-4" && f.narrationPlan.length === 1, "--npc focus");
  const { json: r } = runJson(["run", "--city", "c-tokyo"]);
  const again = runJson(r.reproduce.replace(/^node scripts\/lifesim\.mjs /, "").split(" ")).json;
  check(JSON.stringify(again) === JSON.stringify(r), "`reproduce` command must recreate the snapshot");
  for (const extra of [["--npc", "Leonor"], ["--feed", "6"], ["--timeline"]]) {
    const { json: v } = runJson(["run", "--city", "c-lisbon", "--seed", "2024", "--day", "3", "--phase", "earlyEvening", ...extra]);
    const w = runJson(v.reproduce.replace(/^node scripts\/lifesim\.mjs /, "").split(" ")).json;
    check(JSON.stringify(w) === JSON.stringify(v), `\`reproduce\` must keep ${extra[0]}`);
  }
}

// Names follow the city's country, not the geographic region it falls into.
{
  const firstNames = (city) =>
    runJson(["run", "--city", city, "--seed", "2024", "--day", "1", "--phase", "earlyMorning", "--compact"]).json.cast.map((c) => c.name.split(" ")[0]);
  const expected = {
    "c-lisbon": ["João", "Beatriz", "Tiago", "Inês", "Rui", "Mariana", "Pedro", "Ana", "Diogo", "Catarina", "Miguel", "Joana", "André", "Rita", "Gonçalo", "Sofia", "Nuno", "Carolina", "Rodrigo", "Leonor"],
    "c-saopaulo": ["João", "Beatriz", "Tiago", "Inês", "Rui", "Mariana", "Pedro", "Ana", "Diogo", "Catarina", "Miguel", "Joana", "André", "Rita", "Gonçalo", "Sofia", "Nuno", "Carolina", "Rodrigo", "Leonor"],
    "c-chisinau": ["Ana", "Andrei", "Maria", "Alexandru", "Elena", "Mihai", "Ioana", "Cristian", "Cristina", "Ionuț", "Roxana", "Bogdan", "Andreea", "Radu", "Alina", "Vlad", "Mădălina", "Florin", "Diana", "Marius"],
  };
  for (const [city, pool] of Object.entries(expected)) {
    const bad = firstNames(city).filter((n) => !pool.includes(n));
    check(bad.length === 0, `${city}: names outside the country's pool: ${bad.join(", ")}`);
  }
}

// Errors.
for (const args of [
  ["run"],
  ["run", "--city", "zzzz-no-city"],
  ["run", "--city", "Paris", "--day", "0"],
  ["run", "--city", "Paris", "--day", "8"],
  ["run", "--city", "Paris", "--phase", "brunch"],
  ["run", "--city", "Paris", "--seed", "-1"],
  ["run", "--city", "Paris", "--seed", "4294967296"],
  ["run", "--city", "Paris", "--player-name", "X", "--player-archetype", "pirate"],
  ["run", "--city", "Paris", "--npc", "nobody"],
  ["run", "--city", "Paris", "--unknown"],
  ["cities"],
  ["explode"],
]) {
  const r = runCli(args);
  let msg = null;
  try {
    msg = JSON.parse(r.stderr).error;
  } catch {
    /* checked below */
  }
  check(r.status === 2 && typeof msg === "string" && r.stdout === "", `expected clean error for: ${args.join(" ")} (exit ${r.status})`);
}
for (const args of [["help"], ["version"], ["featured"]]) check(runCli(args).status === 0, `${args[0]} should succeed`);
console.log("  archetypes, determinism, reproduce, focus, names, errors checked");

// ── 3. Package ──────────────────────────────────────────────────────────────
console.log("3. Package");
const skillMd = readFileSync(join(skillDir, "SKILL.md"), "utf8");
const fm = skillMd.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
check(fm, "SKILL.md must start with YAML frontmatter");
if (fm) {
  const yaml = await import("js-yaml").catch(() => null);
  const meta = yaml ? yaml.load(fm[1]) : Object.fromEntries(fm[1].split(/\r?\n/).map((l) => [l.split(":")[0], l.slice(l.indexOf(":") + 1).trim()]));
  check(meta.name === "lifesim", `frontmatter name must equal folder name, got ${meta.name}`);
  check(/^[a-z0-9-]+$/.test(meta.name), "name must be lowercase letters, digits, hyphens");
  check(typeof meta.description === "string" && meta.description.length > 50 && meta.description.length <= 1024, "description length");
  check(/Use when/.test(meta.description), "description should contain 'Use when' triggers");
}
const forbidden = /^(\.DS_Store|Thumbs\.db|desktop\.ini|\.env.*)$/;
const binaryExt = /\.(exe|dll|so|dylib|bin|node|wasm|zip)$/i;
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    check(!forbidden.test(name) && !binaryExt.test(name), `forbidden file in skill: ${p}`);
    if (statSync(p).isDirectory()) walk(p);
  }
};
walk(skillDir);
const bundle = readFileSync(cli, "utf8");
check(bundle.startsWith("#!/usr/bin/env node"), "script needs a shebang");
for (const re of [/\bfetch\(/, /node:(fs|net|http|https|child_process|dns|tls)/, /\brequire\(/, /process\.env/, /\beval\(/, /new Function/, /\bimport\(/]) {
  check(!re.test(bundle), `bundle must not contain ${re}`);
}
const longest = Math.max(...bundle.split("\n").map((l) => l.length));
const average = bundle.length / bundle.split("\n").length;
check(longest < 1000 && average < 80, `bundle looks minified (longest line ${longest}, average ${average.toFixed(0)})`);
try {
  const list = execFileSync("tar", ["-tf", join(root, "dist-skill", "lifesim.zip")], { encoding: "utf8" }).trim().split(/\r?\n/);
  check(list.includes("SKILL.md"), "zip must have SKILL.md at its root");
  check(!list.some((e) => e.startsWith("lifesim/") || e.startsWith("./")), "zip must not wrap the skill in a folder");
  for (const f of ["README.md", "scripts/lifesim.mjs", "references/output-format.md", "references/simulation-model.md", "references/narration-guide.md"]) {
    check(list.includes(f), `zip must contain ${f}`);
  }
  console.log(`  zip entries: ${list.length}`);
} catch {
  console.log("  (no dist-skill/lifesim.zip yet; run npm run skill:pack)");
}

console.log(failures === 0 ? "\nAll checks passed." : `\n${failures} check(s) failed.`);
process.exitCode = failures === 0 ? 0 : 1;
