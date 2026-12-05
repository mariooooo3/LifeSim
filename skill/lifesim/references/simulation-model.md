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

The player joins after the opening Early Morning of day 1, so the first change is applied at Day 1 Late Morning. Energy, mood, money and social are 0–100 gauges. Each phase the player has an `activity` (work, social, rest or errand) and a location.

**The archetype sets the routine, pay and starting point.** Routines run Early Morning → Late Night (W = work, S = social, R = rest at Home, E = errand, W+ = overtime only where work culture ≥ 0.55, otherwise rest):

| Archetype | Routine | Works at | Pay per work phase | Starts (energy/mood/money/social) |
|---|---|---|---|---|
| student | R W S(Café) W R S(Bar) S(Bar) R | Office (classes) | 1 ± 1, +4 allowance each morning | 75/70/30/60 |
| junior_dev | R W S(Café) W W+ S(Bar) R R | Office | 5 | 80/70/55/45 |
| designer | R W S(Café) W S(Park) S(Bar) R R | Office | 5 ± 1 | 80/70/50/55 |
| artist | R R W W S(Café) S(Bar) W R | Home studio | 2 ± 4 | 70/65/30/50 |
| freelancer | R W W S(Park) W+ S(Bar) R R | Café, then Home | 4 ± 3 | 75/65/45/45 |
| office_worker | R W S(Café) W W+ S(Bar) R R | Office | 4 | 80/70/60/50 |
| service_worker | W W W S(Park) R S(Bar) R R | Café | 3 ± 1 | 75/65/35/55 |
| healthcare | W W W W+ R S(Bar) R R | Office (clinic) | 3, heavy shifts | 75/65/55/40 |
| education | R W W S(Café) W+ R R R | Office, grading at Home | 4 | 75/70/45/50 |
| hospitality | R R S(Park) W W W W R | Bar | 2 ± 3 (tips) | 70/65/35/60 |
| blue_collar | W W S(Café) W R S(Bar) R R | Office (site) | 4, heavy work | 85/65/45/50 |
| unemployed | R E(Café) R E(Home) S(Park) R R R | none (job hunting) | 0, +2 benefits each morning | 75/55/35/45 |

**The city sets costs and rewards.** Every Early Morning costs 2 + 4·economicPressure (rent and food) and applies the day's event: mood − stressDelta/2, energy + energyDelta/2, social + socialBoost/2. Going out costs nothing in the Park, 1 + 2·economicPressure at a Café and 2 + 3·economicPressure at a Bar. Work costs mood (workMood − 3·workCulture).

**The player bends the routine:** too drained (energy < 8) to work means a sick rest with −3 mood; energy < 15 cancels going out or errands; too broke (money < 8) for a Café or Bar means a free walk in the Park instead (−2 mood); lonely (social < 25) with energy ≥ 30 on an evening rest means going out anyway.

**Changes per phase:** work: energy − the archetype's cost (5–9), money + pay, social +1. Social: energy −4, social + (100 − social)·(0.12 + 0.12·socialIntensity), mood +4. Errand: energy −3, money −1, mood −2 ± 2. Rest: energy + (100 − energy)·0.22 while sleeping (Early Morning, Night, Late Night) or ·0.08 by day; social −1 asleep, −3 awake; mood +1. Then energy < 20, money < 15 and social < 20 each cost 2 mood, and mood drifts 15% of the way toward 65 − 25·pressure. Small seeded variations make pay and mood differ from run to run.

## Approximate mode procedure

1. Pick the city. Estimate tendencies from its general character (a big expensive finance hub has high economic pressure, work culture and pace; a calm small city is lower). Compute the starting pressure with the formula above.
2. Invent 10 residents with culturally fitting names, varied roles and ages 22–50. Give each one hidden trait (spread them across the five), 2–3 relationships, and a starting stress between 15 and 60.
3. Choose one city event per day from the lists above, biased by the tendencies (expensive cities draw more economic shocks; social cities draw more festivals). Apply its pressure change from day 2 on.
4. Walk the requested phases. For each resident, pick the action with the strongest pull from the decision table. Apply small, consistent changes: work raises money and stress; sleep restores energy; socialising raises social and affinity; relaxing lowers stress. Hand out at most 1–2 opportunities per day across the whole cast.
5. Narrate as in engine mode, but open with *"Approximate mode: hand-simulated, not engine-exact."* Do not print a seed or a `reproduce` command.
