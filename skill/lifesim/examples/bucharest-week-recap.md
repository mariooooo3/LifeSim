# Example: end-of-week recap with the user as a player

## User request

> Put me in Bucharest for a week. I'm Mario, a game developer. Tell me how the week went for everyone.

## Agent steps

```bash
node scripts/lifesim.mjs cities "Bucharest"
node scripts/lifesim.mjs run --city c-bucharest --seed 777 --timeline --player-name "Mario" --player-job "Game developer" --player-archetype junior_dev
```

## Key engine facts used (from the JSON)

- `world.pressure`: start 0.45, now 0.63. `world.mood`: "Tension runs just below the surface".
- `worldEvents`, days 1–7: Community gathering, Policy debate, Storm warning, Illness wave, Local business boom, Street fair, Transit strike.
- From `timeline`, pressure after each day: 0.50, 0.59, 0.74 (the peak, around the storm and the illness wave), 0.67, 0.55, 0.63, 0.63.
- From `cast[].arc`, `missedOpportunities` and `lastMajorEvent`:

| Resident | Stress start→now | Money start→now | Missed | Last major event |
|---|---|---|---|---|
| Ana Stoica, Artist | 67→9 | 278→899 | 21 | Letting too many things slip |
| Cristina Dumitru, Engineer | 70→23 | 459→757 | 11 | Hit a wall — burned out |
| Maria Matei, Teacher | 43→3 | 824→1161 | 10 | Letting too many things slip |
| Ioana Rusu, Entrepreneur | 64→22 | 240→577 | 45 | Sitting with regret |
| Radu Ionescu, Developer | 69→3 | 110→397 | 2 | Things are clicking |
| Diana Niculescu, Journalist | 52→3 | 481→742 | 7 | Letting too many things slip |
| Elena Ciobanu, Doctor | 46→3 | 383→648 | 3 | Breathing for once |
| Mădălina Rotaru, Designer | 45→23 | 243→731 | 10 | Hit a wall — burned out |
| Andrei Tudor, Nurse | 65→3 | 253→289 | 2 | Breathing for once |
| Alina Popa, Lawyer | 55→14 | 456→720 | 24 | Sitting with regret |

- `player.state` at the end: energy 76, mood 58, money 92, social 89. Started at 80, 70, 55, 45.
- The junior_dev routine: office, café lunch, office, then a bar in the evening. Bucharest's work culture (0.47) is under the overtime threshold, so early evenings are spent at home. Economic pressure is 0, so the money gauge climbs every day. Mood slid to about 49 on Thursday, after the pressure peak, and recovered to 58.

## Narrated reply

### Bucharest, Romania · The week the storm passed through

The week opened gently with a neighbourhood gathering, then tightened day by day: a policy fight on the radio, a storm warning, and an illness wave that pushed the city's pressure to its peak by Wednesday night. A business boom and a street fair loosened things over the weekend, until a transit strike on Sunday left everyone walking. The city ends the week tense but standing.

- **Ana Stoica**, Artist: Earned more than ever and let more chances slip than anyone but two.
- **Cristina Dumitru**, Engineer: Steadier than she started, but the burnout caught up with her by Sunday.
- **Maria Matei**, Teacher: The calmest bank balance in the city, and ten small things left undone.
- **Ioana Rusu**, Entrepreneur: Forty-five doors left closed. The money more than doubled, the regret came with it.
- **Radu Ionescu**, Developer: Started the week wound tight and the poorest in town; ended it with things finally clicking.
- **Diana Niculescu**, Journalist: Stress all but gone, inbox still full of stories she didn't chase.
- **Elena Ciobanu**, Doctor: Through an illness wave, and somehow breathing for once by the end.
- **Mădălina Rotaru**, Designer: Tripled her savings and burned out doing it.
- **Andrei Tudor**, Nurse: Barely richer, much lighter. Almost nothing missed.
- **Alina Popa**, Lawyer: Comfortable on paper, sitting with twenty-four what-ifs.

**You**, game developer: Office, a café lunch, office again, and the bar most nights. Bucharest is cheap and nobody asked you to stay late, so the savings grew and the friendships with them. The storm-and-illness stretch midweek wore your mood down; by Sunday it is back to fine, not great.

*Sunday night, the trams are still silent, and the whole city is walking home.*

> Seed 777. Ask for "Wednesday night again" or "follow Radu" to zoom in.
