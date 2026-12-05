# LifeSim: a living city for your AI agent

Drop a living city into your agent. LifeSim simulates a week of life for 10 residents of any of ~500 real cities. A deterministic engine decides what happens: utility-AI decisions, needs, stress, money, rent, relationships, opportunities and one city-wide event per day. Your agent turns the result into short literary vignettes.

- **No API keys and no network.** The engine runs locally with Node.js 18+, and your agent is the narrator.
- **Reproducible.** The same city and seed always produce the same week, so you can resume, branch and replay stories.
- **Play yourself.** Add your name and job, and you live the week alongside the residents.
- **Works without a shell too.** The agent falls back to a clearly labelled approximate mode.
- **Optional voice.** Your agent can read the story aloud through Agensi's paid text-to-speech tools, but only after it tells you the price and you approve.

## Try it

Ask your agent:

- "Simulate a day in Tokyo."
- "What's happening in Lisbon on Wednesday evening?"
- "Put me in Bucharest for a week. I'm Mario, a game developer. Give me the recap."
- "Pick one resident of Mexico City and follow them through the week."
- "Give me 10 NPCs from Nairobi with hooks for my tabletop campaign."

## What's inside

```
lifesim/
├── SKILL.md                       instructions for the agent
├── README.md                      this file
├── scripts/lifesim.mjs            the engine (readable, dependency-free, Node >= 18)
├── references/
│   ├── output-format.md           JSON field reference
│   ├── narration-guide.md         style rules, templates and the week recap
│   └── simulation-model.md        how the engine works, plus approximate mode
└── examples/
    ├── lisbon-evening.md          one moment, full cast
    └── bucharest-week-recap.md    whole week with the user as a player
```

## Run the engine yourself

```bash
node scripts/lifesim.mjs help
node scripts/lifesim.mjs cities "san"
node scripts/lifesim.mjs run --city c-tokyo --seed 42 --day 2 --phase earlyEvening
node scripts/lifesim.mjs run --city "Lisbon" --seed 2024 --timeline --player-name "Ana" --player-archetype hospitality
```

## Safety

`scripts/lifesim.mjs` only reads its command-line arguments and prints JSON to stdout. It makes no network calls, reads or writes no files, reads no environment variables, spawns no processes and needs no elevated permissions. It is bundled unminified from the open LifeSim source, so you can read every line.

## Compatibility

The skill works with Claude Code, Codex, Cursor, OpenClaw and any agent that reads `SKILL.md`. Engine mode needs a shell with Node.js 18 or newer. Without one, the agent uses approximate mode.

## Source

Built from the LifeSim simulation: https://github.com/mariooooo3/LifeSim
