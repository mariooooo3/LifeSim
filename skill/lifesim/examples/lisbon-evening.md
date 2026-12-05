# Example: one evening in Lisbon

## User request

> Show me what people in Lisbon are doing on Wednesday evening.

## Agent steps

1. Resolve the city:
   ```bash
   node scripts/lifesim.mjs cities "Lisbon"
   ```
   The returned id is `c-lisbon`.
2. Choose a seed (the user gave none), here `2024`. Wednesday is day 3 and evening is `earlyEvening`:
   ```bash
   node scripts/lifesim.mjs run --city c-lisbon --seed 2024 --day 3 --phase earlyEvening --feed 6
   ```

## Engine output (excerpt: 1 of 10 residents)

```json
{
  "lifesim": "1.0.0",
  "reproduce": "node scripts/lifesim.mjs run --city c-lisbon --seed 2024 --day 3 --phase earlyEvening --feed 6",
  "world": {
    "cityId": "c-lisbon",
    "city": "Lisbon",
    "country": "Portugal",
    "seed": 2024,
    "texture": { "climate": "Warm temperate", "economy": "Expensive, fragmented", "culture": "Communal, vibrant", "density": "Sparse", "seed": "0xD199-LIS" },
    "pressure": { "start": 0.6, "startLabel": "moderate", "now": 0.78 },
    "mood": "The city is stretched thin",
    "currentEvent": "A rolling power outage disrupts routines across the district."
  },
  "clock": { "day": 3, "phase": "earlyEvening", "phaseLabel": "Early Evening", "weekComplete": false, "tick": 21 },
  "worldEvents": [
    { "day": 1, "title": "Local festival", "category": "social", "pressureDelta": -0.1 },
    { "day": 2, "title": "Cost of living spike", "category": "economic", "pressureDelta": 0.11 },
    { "day": 3, "title": "Power outage", "category": "civic", "pressureDelta": 0.07 }
  ],
  "cast": [
    {
      "id": "npc-0",
      "name": "Rodrigo Silva",
      "age": 40,
      "role": "Designer",
      "doing": "socialize",
      "location": "Bar",
      "mood": "content",
      "stress": 5,
      "needs": { "energy": 52, "social": 100, "fun": 96, "money": 52 },
      "finances": { "money": 343, "salary": 27, "rent": 33, "debt": 53 },
      "traitPhrase": "still waiting to feel it's enough",
      "missedOpportunities": 5,
      "opportunity": { "title": "Party Invite", "type": "partyInvite", "deadlineDay": 4, "accepted": false },
      "memories": [{ "day": 1, "type": "missedOpportunity", "text": "Missed an important deadline.", "impact": 7 }],
      "relationships": [{ "withName": "Catarina Pereira", "affinity": 54, "trust": 30 }],
      "arc": { "stressStart": 61, "stressNow": 5, "moneyStart": 247, "moneyNow": 343, "moodStart": "stressed", "moodNow": "content" },
      "ruleBasedLine": "The designer is being social this evening — trading energy for company. A missed chance still nagging. Something could change here, if they reach for it."
    }
  ],
  "feed": [
    { "day": 3, "phase": "earlyEvening", "kind": "social", "text": "João Martins and Rodrigo Silva spent time together" },
    { "day": 3, "phase": "earlyEvening", "kind": "work", "text": "Leonor Sousa — revising the third draft" },
    { "day": 3, "phase": "earlyEvening", "kind": "mood", "text": "Nuno Oliveira fell sick — the body forced a stop" }
  ]
}
```

The other nine residents at this moment:

| Resident | Doing | Mood, stress, energy | Hook |
|---|---|---|---|
| Rui Gonçalves, Founder | sleeping at home | calm, 19, 51 | a Job Offer is open; top memory: burnout |
| Catarina Pereira, Journalist | sleeping at home | content, 3, 62 | a Party Invite is open |
| Gonçalo Costa, Actor | socialising at the Bar | calm, 5, 45 | just accepted a job ($67) |
| Inês Ferreira, Trader | sleeping at home | calm, 20, 51 | let an opportunity slip today |
| Ana Gomes, Photographer | sleeping at home | stressed, 56, 26 | money 0; top memory: burnout |
| Nuno Oliveira, Bartender | at the Bar | stressed, 20, 0 | fell sick; a Chance Encounter is open |
| Leonor Sousa, Writer | working at the Office | calm, 22, 21 | a Risky Investment is open; revising the third draft |
| André Almeida, DJ | sleeping at home | focused, 13, 81 | — |
| João Martins, Developer | socialising at the Bar | content, 4, 36 | accepted a job today ($41); spent the evening with Rodrigo |

## Narrated reply

### Lisbon, Portugal · Day 3, Early Evening
*The city is stretched thin.* The power has been cutting in and out all afternoon. Half the bars on the hill are lit by phone torches, and nobody trusts the fridge.

**Rodrigo Silva**, Designer: He laughs at something João says a half-second later than everyone else, checking whether the joke landed for *him*. Somewhere in his pocket a party invitation for tomorrow sits unanswered, next to the memory of a deadline he let pass on Monday.

**Rui Gonçalves**, Founder: Asleep before the streetlights decide whether to come back on. The job offer is still open on his laptop, and he has already quietly compared it to what everyone else from his year is earning.

**Catarina Pereira**, Journalist: She went to bed early with the window open, listening to the neighbourhood argue about the outage. There is a party she could still go to. She is letting the evening decide for her.

**Gonçalo Costa**, Actor: He took the job this week, and tonight he is buying the round with a care that looks like generosity. Under the table, his heel will not stop tapping.

**Inês Ferreira**, Trader: She closed the screens and slept rather than watch another chance expire. The decision she didn't make today is already arranging itself into tomorrow's first thought.

**Ana Gomes**, Photographer: The account says zero. She is in bed by early evening, camera bag still by the door, scrolling through other people's exhibitions until the battery dies with the power.

**Nuno Oliveira**, Bartender: He is on the right side of the bar for once, too sick to pour. A stranger keeps trying to start a conversation that might be a door. He nods, and doesn't open it.

**Leonor Sousa**, Writer: The office generator hums over the third draft of the same chapter. There's a friend's "can't-lose" investment in her inbox, and she reads it again to avoid the paragraph she can't fix.

**André Almeida**, DJ: Fully rested and wide awake inside a sleep he chose on purpose. Tonight he is saving himself for a set nobody has booked yet.

**João Martins**, Developer: A new job, a cold beer, a friend beside him. For the first time this week he isn't rereading his own decision.

> Seed 2024 · `reproduce` command available on request

Next: "continue to Thursday night", "follow Leonor", "recap the week", or put yourself in the city.

## Follow-up commands the agent would use

- Continue: `node scripts/lifesim.mjs run --city c-lisbon --seed 2024 --day 4 --phase night`
- Follow one person: `node scripts/lifesim.mjs run --city c-lisbon --seed 2024 --day 3 --phase earlyEvening --npc "Leonor"`
- Week recap: `node scripts/lifesim.mjs run --city c-lisbon --seed 2024 --timeline`
- Add the user: `... --player-name "Sam" --player-job "Barista" --player-archetype hospitality`
