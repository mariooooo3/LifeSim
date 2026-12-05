# How the LifeSim engine works

Use this file in two ways. In engine mode, it helps you understand *why* things happened so you can narrate them well. In approximate mode (no shell or Node), it gives the rules for hand-simulating the week. Approximate results are plausible, not engine-exact. Always label them.

## World

- **Seeded from the city.** A world seed is derived from the city id, its latitude/longitude and the run seed. It sets six tendencies (0–1): economic pressure, social intensity, work culture, opportunity density, stress level and pace of life.
- **World pressure** starts at `0.36·economicPressure + 0.28·stressLevel + 0.21·workCulture + 0.15·paceOfLife` and stays within 0.05–0.90. Below 0.45 is low, 0.45 up to 0.72 is moderate, and 0.72 or above is high.
- **City mood by pressure:**
  - above 0.75: "The city is stretched thin"
  - above 0.58: "Tension runs just below the surface"
  - above 0.40: "A typical day — nothing breaks, nothing gives"
  - above 0.22: "The city has found its rhythm"
  - otherwise: "A rare quiet has settled in"
- **One city event per day,** chosen from a weighted pool that the tendencies bias. Its pressure change applies at the start of that day. Events with resident effects (stress, energy, social) hit at day start, then fade over the following days. Day 1's event is the opening backdrop only: neither its pressure change nor its resident effects are applied.
  - **Raising pressure:**
    - Rent increase +0.12
    - Economic uncertainty +0.10
    - Market crash scare +0.14
    - Cost of living spike +0.11
    - Hiring freeze +0.09
    - Cold snap +0.05
    - Unexpected heatwave +0.06
    - Storm warning +0.09
    - Heavy rain +0.04
    - Transit strike +0.08
    - Illness wave +0.15
    - Power outage +0.07
    - Construction chaos +0.06
    - Policy debate +0.05
  - **Lowering pressure:**
    - Job market surge −0.05
    - Local business boom −0.07
    - Startup funding wave −0.06
    - Clear bright week −0.05
    - First snow −0.03
    - Local festival −0.10
    - Street fair −0.12
    - Community gathering −0.08
    - Concert night −0.07
    - Food festival −0.09
    - Sports final fever −0.04
    - Nightlife surge −0.05
    - Public holiday −0.10
    - Infrastructure upgrade −0.04
  - **Neutral:** Quiet start (0).
- **Mid-week murmurs.** On days 3 and 5 at Late Noon, the feed carries a short line about mid-week tension.

## Time

- The week has 7 days of 8 phases each: Early Morning, Late Morning, Early Noon, Late Noon, Early Evening, Late Evening, Night and Late Night (56 phases).
- Day 1's Early Morning is simulated immediately when the world is created.
- Phases map to times of day: the two Morning phases are morning, the two Noon phases are afternoon, the two Evening phases are evening, and Night and Late Night are night.

## Residents (10 per city)

- **Identity:** a name fitting the city's culture, age 22–50, and a role (job).
- **Needs** (0–100, higher is better): energy, social, fun, money. Needs decay every phase.
- **Personality:** discipline, sociability, ambition and resilience, plus one **hidden trait**:

  | Trait | Phrase |
  |---|---|
  | fearOfFailure | quietly afraid of falling short |
  | jealous | prone to measuring themselves against others |
  | insecure | second-guessing their own decisions |
  | riskSeeking | drawn to the edge of the unknown |
  | approvalSeeking | still waiting to feel it's enough |
- **Money:** cash, salary (earned per `work` phase), expenses (paid per `eat`), rent (paid every Night phase) and debt. Cash can go negative.
- **Stress** runs 0–100. It moves with actions, with structural strain (low needs, little money, missed opportunities) and with world pressure.
- **Mood** is one of calm, focused, stressed, content, restless or hopeful. It is derived from needs and stress.
- **Relationships:** 2–3 per resident, each with affinity and trust. They grow when residents socialise.
- **Memories:** up to 5, with the most impactful kept first. The types are missedOpportunity, conflict, gotHelp, success, financialStress and witnessed.

## Decisions each phase (utility AI)

Each resident scores five actions and picks one, with a little seeded randomness:

| Action | Pulled up by | Pushed down by | Location |
|---|---|---|---|
| sleep | low energy, stress, low resilience, night | — | Home |
| work | low money need, debt, work opportunity, ambition, discipline, daytime | stress | Office |
| eat | low energy, low fun, mealtimes | — | Café (morning), Market (afternoon), Bar (evening and night) |
| socialize | low social, sociability, good relationships, social opportunity, evening | stress | Café (morning), Park (afternoon), Bar (evening and night) |
| relax | stress, low fun, leisure opportunity | ambition | Park or Library by day, Home late |

After acting, needs, stress, money and mood update. Socialising strengthens one relationship and sometimes appears in the feed.

## Opportunities

From time to time a resident gets an offer with a deadline day, a risk, a reward and a stress impact. The types are jobOffer, partyInvite, chanceEncounter, riskyInvestment and helpRequest.

An offer is accepted only while the resident does a fitting action, with about a 20% chance per fitting phase:

- jobOffer: while working
- partyInvite: while socialising in the evening
- chanceEncounter: while socialising
- riskyInvestment: while working, and only for riskSeeking residents
- helpRequest: while socialising

Acceptance adds the reward, shifts stress and adds a *success* memory. An offer that reaches its deadline unaccepted becomes a **missed opportunity**, which raises stress and adds a memory.

## Player (optional)

The player starts at energy 80, mood 70, money 60 and social 50, and joins after the opening Early Morning of day 1, so the first change is applied at Day 1 Late Morning. The player then follows a fixed route:

| Phase | Location |
|---|---|
| Early Morning | Home |
| Late Morning | Office |
| Early Noon | Café |
| Late Noon | Office |
| Early Evening | Park |
| Late Evening | Bar |
| Night | Home |
| Late Night | Home |

Each phase applies these changes, with every value kept within 0–100:

| Where | Energy | Mood | Money | Social |
|---|---|---|---|---|
| Home | +12 | +(2 − 8·pressure) | 0 | −3 |
| Office | −8 | −2 | +4 | 0 |
| Café, Park or Bar | −3 | +5 | −2 | +6 |

## Approximate mode procedure

1. Pick the city. Estimate tendencies from its general character (a big expensive finance hub has high economic pressure, work culture and pace; a calm small city is lower). Compute the starting pressure with the formula above.
2. Invent 10 residents with culturally fitting names, varied roles and ages 22–50. Give each one hidden trait (spread them across the five), 2–3 relationships, and a starting stress between 15 and 60.
3. Choose one city event per day from the lists above, biased by the tendencies (expensive cities draw more economic shocks; social cities draw more festivals). Apply its pressure change from day 2 on.
4. Walk the requested phases. For each resident, pick the action with the strongest pull from the decision table. Apply small, consistent changes: work raises money and stress; sleep restores energy; socialising raises social and affinity; relaxing lowers stress. Hand out at most 1–2 opportunities per day across the whole cast.
5. Narrate as in engine mode, but open with *"Approximate mode: hand-simulated, not engine-exact."* Do not print a seed or a `reproduce` command.
