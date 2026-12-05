---
name: lifesim
description: Simulates a week of life for 10 AI-driven residents of any of ~500 real cities with a deterministic engine (needs, stress, money, relationships, opportunities, city-wide events) and turns the results into short literary vignettes. Use when the user asks to "simulate a city", "run LifeSim", "show me a day in <city>", "generate NPC life stories", or "narrate a living world" for a game, a story or worldbuilding.
when_to_use: The user wants believable, reproducible slice-of-life characters or a living city for fiction, game design, tabletop RPGs, writing prompts or just curiosity, optionally with themselves dropped into the world as a character.
argument-hint: "[city] [day 1-7] [phase] [your name and job]"
---

# LifeSim: narrate a living city

LifeSim is a small deterministic world engine. Each run creates 10 residents for a real city, gives every resident needs, a hidden trait, a job, money, rent, debt and relationships, then simulates 7 days × 8 phases with utility-AI decisions and one city-wide event per day. **The engine decides what happens. You narrate it.**

The same city and seed always produce the same week, so a story can be resumed, branched or replayed exactly by rerunning the command. No state files are written.

## Modes

- **Engine mode (preferred).** Use this when you can run shell commands and `node --version` reports 18 or higher. Run `scripts/lifesim.mjs` from this skill folder. Every number you report comes from its JSON.
- **Approximate mode.** Use this when you have no shell, no Node 18+, or the script is not on disk because the skill was loaded remotely. Simulate by hand using `references/simulation-model.md`. Start the reply with: *"Approximate mode: hand-simulated, not engine-exact."* Never present approximate results as engine output.

## Workflow

1. **Clarify the minimum, then go.** You need:
   - A **city**. Ask only if none is given. If the user says "surprise me", pick one from `featured`.
   - An optional **moment** (day 1–7 and a phase). By default, show the end of the requested day, or the whole week. Monday is day 1 and Sunday is day 7. Map everyday words to phases: morning → `lateMorning`, noon or lunch → `earlyNoon`, afternoon → `lateNoon`, evening → `earlyEvening`, late evening → `lateEvening`, night → `night`.
   - An optional **focus resident**.
   - An optional **player**: the user's name, job and archetype.
   - The **language** for the narration (default: the user's language).
2. **Resolve the city** (engine mode):
   ```bash
   node scripts/lifesim.mjs cities "<query>"
   ```
   Use the returned `id` (for example `c-tokyo`). City names are stored in English, so translate first ("Lisabona" → `Lisbon`); if `matches` is empty, retry once with the English name. If several cities plausibly match, pick the most likely one and mention the others in one line.
3. **Run the engine.** Always pass a seed. If the user gave none, choose any integer from 0 to 4294967295 and tell them which one you chose.
   ```bash
   node scripts/lifesim.mjs run --city <id> --seed <n> [--day <1-7>] [--phase <phase>] [--npc <id|name>] [--player-name "<name>" --player-job "<job>" --player-archetype <archetype>] [--timeline] [--feed <n>]
   ```
   - Phases in order: `earlyMorning lateMorning earlyNoon lateNoon earlyEvening lateEvening night lateNight`.
   - Player archetypes: `student junior_dev designer artist freelancer office_worker service_worker healthcare education hospitality blue_collar unemployed`. Pick the one closest to the user's job: it sets the player's daily routine, pay and starting state. `--player-job` is only the label shown.
   - Add `--timeline` for whole-week recaps. It adds end-of-day snapshots.
   - `--feed <n>` limits the event feed (default 20).
   - A full-week `--timeline` run prints about 50 KB of JSON (about 28 KB with `--compact --feed 0`). If your tool truncates long output, use `--compact --feed 0`, or redirect it to a temporary file and read it in parts. Fetch one resident's full details separately with `--npc`.
   - Run `node scripts/lifesim.mjs help` for every option. Errors arrive on stderr as `{"error": "..."}` with exit code 2. Fix the argument and retry once.
4. **Read the JSON.** `references/output-format.md` describes every field. The parts that matter most:
   - `world`: city, tendencies, pressure and mood, plus `currentEvent`.
   - `clock`: the moment that just happened.
   - `narrationPlan`: the distinct situations at that moment. Residents in the same situation share one `key`.
   - `cast`: each resident's state, `traitPhrase`, `memories`, `opportunity`, `relationships`, `arc` (start vs now) and `ruleBasedLine`.
   - `feed`: the most recent engine events, newest first.
   - `player`: present when a player was added.
5. **Narrate** following `references/narration-guide.md` and the output format below. Ground every claim in the JSON. The `cast` entry is authoritative for where a resident is and what they are doing now; if a `feed` line contradicts it, skip that feed line. You may invent sensory detail (light, weather consistent with the event, sounds of the city), but you must not invent outcomes: no new jobs, breakups, deaths or numbers that the engine did not produce.
6. **Offer next moves** in one short line:
   - Advance time: the same seed with a later `--day`/`--phase` (skip this once the week is complete).
   - Follow a resident: `--npc`.
   - Jump to the week's end recap: `--timeline` with no `--day`.
   - Drop the user in as a player.
   - Voice it (see below).
7. **Continuity.** To continue the same world, reuse the exact `reproduce` command from the JSON and change only `--day`/`--phase`. Never change the seed mid-story unless the user asks for a new world.

## Output format

Default (one moment):

```
### <City>, <Country> · Day <d>, <Phase label>
*<world.mood>.* <one sentence on world.currentEvent>

**<Name>**, <role>: <2–3 sentence vignette, ~40–60 words>
... (one paragraph per resident in the cast)

**You**, <profession>: <vignette>   ← only if a player exists

> Seed <seed> · `reproduce` command available on request
```

- Vignettes are present tense and third person (the player is "you"). Use one sentence each when the user wants brevity.
- Write in the user's language, including the phase label, `world.mood` and the event line. Keep resident and city names exactly as the engine gave them.
- For the week recap (`clock.weekComplete: true`), use `references/narration-guide.md` → *End-of-week recap*. It covers a title, a 3–4 sentence city arc, and one line per resident built from `arc`, the top memory and `missedOpportunities`.
- If the user wants raw data, show the relevant JSON fields instead of prose.
- If no LLM-style prose is wanted, or you must be brief, use the `ruleBasedLine` values verbatim. They are the engine's own offline narration.

## Optional: voice narration (paid Agensi tools)

Do this **only if the user asks** for audio, a voice-over or a podcast-style reading, and only when Agensi tools are available in this session.

1. Prepare the exact text to be spoken and count its characters.
2. State the tool and an estimated cost **before** calling anything. Example:
   > ElevenLabs Text to Speech: about 1,840 characters ≈ $0.10 (at $0.052 per 1,000 characters). Proceed?

   Use the price the tool listing shows at call time. Reference rates when this skill was written:
   - `ElevenLabs Text to Speech`: $0.052 per 1,000 characters.
   - `MiniMax Speech 2.8 HD`: $0.13 per 1,000 characters.
3. Call the tool only after an explicit "yes". Never batch several paid calls behind one approval. Never retry a paid call silently.
4. Without approval, or without the tool, deliver the text only.

## Boundaries

- The engine script only reads its arguments and prints JSON. It uses no network, writes no files, reads no environment variables and spawns no processes. Do not modify it, and run no commands for this skill other than `node --version` and `node scripts/lifesim.mjs ...` (changing into the skill folder first is fine).
- Residents are fictional. If the user asks to put a real public figure into the world, use them only as the *player* with the user's framing, and keep it respectful.
- Themes such as burnout, debt and stress appear. Treat them with care, keep the tone humane and PG-13, and do not give medical or financial advice through the characters.
- Do not claim real-world facts about the city beyond widely known general character. The simulation is not a forecast.
- Never fabricate engine output. In approximate mode, say so.

## Files

- `scripts/lifesim.mjs`: the engine (Node ≥ 18, no dependencies, readable source).
- `references/output-format.md`: the JSON fields.
- `references/narration-guide.md`: voice, style, vignette patterns, week recap and translation notes.
- `references/simulation-model.md`: how the engine works, and the rules for approximate mode.
- `examples/`: a complete example from request to command to JSON to narration.
