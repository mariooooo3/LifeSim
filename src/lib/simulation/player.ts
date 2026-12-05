export interface PlayerState {
  energy: number;   // 0-100
  mood:   number;   // 0-100
  money:  number;   // 0-100
  social: number;   // 0-100
  location: string; // district: Home | Office | Café | Park | Bar
}

export const INITIAL_PLAYER_STATE: PlayerState = { energy: 80, mood: 70, money: 60, social: 50, location: "Home" };

const PLAYER_LOCATION_BY_PHASE: Record<string, string> = {
  earlyMorning: "Home",
  lateMorning:  "Office",
  earlyNoon:    "Café",
  lateNoon:     "Office",
  earlyEvening: "Park",
  lateEvening:  "Bar",
  night:        "Home",
  lateNight:    "Home",
};

export function tickPlayerState(prev: PlayerState, phase: string, worldPressure: number): PlayerState {
  const loc = PLAYER_LOCATION_BY_PHASE[phase] ?? "Home";
  const isWork   = loc === "Office";
  const isSocial = loc === "Bar" || loc === "Café" || loc === "Park";
  const isRest   = loc === "Home";

  const energyBase = isRest ? 12 : isWork ? -8 : -3;
  const moodBase   = isSocial ? 5 : isWork ? -2 : 2 - worldPressure * 8;
  const moneyBase  = isWork ? 4 : isSocial ? -2 : 0;
  const socialBase = isSocial ? 6 : isRest ? -3 : 0;

  const clamp = (v: number) => Math.max(0, Math.min(100, v));
  return {
    energy:   clamp(prev.energy + energyBase),
    mood:     clamp(prev.mood   + moodBase),
    money:    clamp(prev.money  + moneyBase),
    social:   clamp(prev.social + socialBase),
    location: loc,
  };
}
