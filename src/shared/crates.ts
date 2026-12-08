export const CRATE_START = 0;
export const CRATE_FLOOR = 0;
export const TARGET_BONUS_CRATES = 1;

export type CrateChange = {
  nextCargo: number;
  delta: number;
  targetBonus: number;
};

export const applyCrateChange = (
  crates: number,
  correct: boolean,
  targetBonus: boolean,
  multiplier = 1
): CrateChange => {
  const swing = (correct ? 1 : -1) * multiplier;
  const bonus = correct && targetBonus ? TARGET_BONUS_CRATES : 0;
  const nextCargo = Math.max(CRATE_FLOOR, crates + swing + bonus);
  return {
    nextCargo,
    delta: nextCargo - crates,
    targetBonus: bonus,
  };
};

export type FlightRisk = {
  perfectFlightBonus: number;
  bankedLost: number;
};

export const getFlightRisk = (
  riskActive: boolean,
  perfect: boolean,
  banked: number
): FlightRisk => ({
  perfectFlightBonus: riskActive && perfect ? 1 : 0,
  bankedLost: riskActive && !perfect && banked > 0 ? 1 : 0,
});
