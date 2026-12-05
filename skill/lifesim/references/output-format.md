# LifeSim JSON output reference

`node scripts/lifesim.mjs run ...` prints a single JSON object. All numbers are engine output. Report them as given.

## Top level

| Field | Meaning |
|---|---|
| `lifesim` | Engine version. |
| `reproduce` | The exact command that recreates this output (all options except `--compact`). Change only `--day`/`--phase` to move in time. |
| `world` | The city and its character (below). |
| `clock` | The moment that **just happened**: `day` (1–7), `phase`, `phaseLabel`, `weekComplete`, `tick` (phases simulated). |
| `worldEvents` | One city-wide event per day, up to `clock.day`: `title`, `category` (economic, weather, social or civic), `text`, `pressureDelta` (+ is more pressure). Day 1's event is the opening backdrop: its delta is not applied, because `pressure.start` already describes the city. From day 2 on, each delta shifts pressure as the day begins. |
| `narrationPlan` | Distinct situations at this moment. `key` groups residents (and the player) who are in the same state. `count`, `npcIds`, `names`, `situation` (bands, explained below). |
| `cast` | Residents (all 10, or 1 with `--npc`). |
| `player` | `null`, or the user's character when `--player-name` was passed. |
| `feed` | The latest engine events, newest first: `day`, `phase`, `kind` (social, work, world or mood), `text`. |
| `timeline` | Only with `--timeline`: one end-of-day snapshot per simulated day. |

## `world`

- `cityId`, `city`, `country`, `label`, `lat`, `lng`, `seed`.
- `otherMatches`: other cities that matched a name query. Mention them if the match looks ambiguous.
- `texture`: flavour words for climate, economy, culture and density.
- `tendencies` (0–1): `economicPressure`, `socialIntensity`, `workCulture`, `opportunityDensity`, `stressLevel`, `paceOfLife`.
- `pressure.start`, `pressure.startLabel` (low, moderate or high) and `pressure.now`. World pressure stays in the range 0.05–0.90.
- `mood`: a one-line description of the city's mood, derived from the current pressure.
- `currentEvent`: the headline of the day, or "The week is over."

## `cast[]`

| Field | Meaning |
|---|---|
| `id`, `name`, `age`, `role` | Identity. Keep names exactly. |
| `doing` / `previously` | Current and previous action: `sleep`, `work`, `eat`, `socialize` or `relax`. |
| `location` | `Home`, `Office`, `Café`, `Park`, `Bar`, `Market`, `Gym` or `Library`. |
| `mood` | `calm`, `focused`, `stressed`, `content`, `restless` or `hopeful`. |
| `stress` | 0–100. Below 38 is calm, 38–57 warm, 58–77 stressed, 78 and above crisis. |
| `needs` | 0–100 each. High means satisfied: `energy`, `social`, `fun`, `money`. |
| `finances` | `money` (cash; it can go negative), `salary` (earned each `work` phase), `rent` (paid every `night` phase), `debt`. |
| `hiddenTrait` / `traitPhrase` | The inner flaw that colours their choices. Show it, never name it. |
| `lastMajorEvent` | Short label of the latest notable thing. |
| `missedOpportunities` | Count for the week so far. |
| `opportunity` | `null`, or an open offer: `title`, `type` (jobOffer, partyInvite, chanceEncounter, riskyInvestment or helpRequest), `description`, `deadlineDay`, `accepted`. A `deadlineDay` above 7 means the offer outlives the simulated week. |
| `memories` | Most impactful first (2, or all with `--npc`; at most 5 are kept). Each has `day`, `type` (missedOpportunity, conflict, gotHelp, success, financialStress or witnessed), `text` and `impact`. The first one is the resident's "top memory". |
| `relationships` | Sorted by affinity (top 3, or all with `--npc`): `withId`, `withName`, `affinity`, `trust`. One-directional: A can list B without B listing A. |
| `arc` | `stressStart`→`stressNow`, `moneyStart`→`moneyNow`, `moodStart`→`moodNow` (start means when the resident was created). |
| `situationKey` | Same as the `narrationPlan` key. |
| `ruleBasedLine` | The engine's own offline one-liner for this moment. |

## `narrationPlan[].situation`

`role`, `action`, `location`, `timeOfDay` (morning, afternoon, evening or night) and the bands:

- `stressBand`: calm, warm, stressed or crisis.
- `moneyBand`: broke (below 0), tight (below 150), stable (below 500) or comfortable.
- `energyBand`: drained (below 20), low (below 45), ok (below 72) or fresh.

Bands are computed from unrounded values, so a displayed number that sits exactly on a threshold (energy 45) can belong to the band below it. Trust the band.

The situation also carries `mood`, `traitPhrase`, `topMemory` and `opportunityTitle`.

## `player`

`name`, `profession`, `archetype`, `state` {`energy`, `mood`, `money`, `social`: 0–100, `location`, `activity`}, `situationKey` and `ruleBasedLine`. `activity` is `work`, `social`, `rest` or `errand`; read it together with `location` (a bartender at the Bar is working, not out). The daily routine, pay and starting state come from the archetype, and the city sets costs and overtime. The player skips plans when drained, broke or lonely. See "Player" in `simulation-model.md`.

The player is simpler than a resident and is scored differently in `narrationPlan`:

- `money` is a 0–100 gauge, not cash. Its `moneyBand` uses money × 5 against the thresholds above (68 → 340 → stable).
- There is no stress value. `stressBand` is derived from 100 − `mood`.
- The trait is always `approvalSeeking`, an engine default rather than something the user chose. Let it colour the player's line lightly, and never present it as the user's real flaw.

## `timeline[]` (with `--timeline`)

`day`, `worldEvent` (title of that day's event), `pressureAfter` (pressure after the day closes; it already includes the next day's event shift), and `npcs[]` {`id`, `name`, `stress`, `mood`, `money`, `lastMajorEvent`}, plus `player`. Use it to tell each resident's week as a curve, for example "started calm, cracked on day 4, recovered by Sunday".

## Errors

On error the script prints `{"error": "..."}` to stderr and exits with code 2 for bad arguments or 1 for an unexpected failure. Typical causes: an unknown city (run `cities <query>`), `--day` outside 1–7, or an unknown phase or archetype.
