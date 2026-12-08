import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CRATE_FLOOR,
  CRATE_START,
  TARGET_BONUS_CRATES,
  applyCrateChange,
  getFlightRisk,
} from './crates.ts';

test('crate math starts empty', () => {
  assert.equal(CRATE_START, 0);
  assert.equal(CRATE_FLOOR, 0);
  assert.equal(TARGET_BONUS_CRATES, 1);
});

test('a correct layover adds one crate', () => {
  assert.deepEqual(applyCrateChange(0, true, false), {
    nextCargo: 1,
    delta: 1,
    targetBonus: 0,
  });
});

test('a miss loses one crate but never goes below the floor', () => {
  assert.deepEqual(applyCrateChange(2, false, false), {
    nextCargo: 1,
    delta: -1,
    targetBonus: 0,
  });
  assert.deepEqual(applyCrateChange(0, false, false), {
    nextCargo: 0,
    delta: 0,
    targetBonus: 0,
  });
});

test('the target country adds a bonus crate', () => {
  assert.deepEqual(applyCrateChange(3, true, true), {
    nextCargo: 5,
    delta: 2,
    targetBonus: 1,
  });
  assert.deepEqual(applyCrateChange(3, false, true), {
    nextCargo: 2,
    delta: -1,
    targetBonus: 0,
  });
});

test('flying on doubles the next delivery swing', () => {
  assert.deepEqual(applyCrateChange(2, true, false, 2), {
    nextCargo: 4,
    delta: 2,
    targetBonus: 0,
  });
  assert.deepEqual(applyCrateChange(3, false, false, 2), {
    nextCargo: 1,
    delta: -2,
    targetBonus: 0,
  });
});

test('a perfect flight pays one crate', () => {
  assert.deepEqual(getFlightRisk(true, true, 2), {
    perfectFlightBonus: 1,
    bankedLost: 0,
  });
});

test('a missed flight risks one banked crate', () => {
  assert.deepEqual(getFlightRisk(true, false, 2), {
    perfectFlightBonus: 0,
    bankedLost: 1,
  });
  assert.deepEqual(getFlightRisk(true, false, 0), {
    perfectFlightBonus: 0,
    bankedLost: 0,
  });
});

test('no risk applies when the player delivers', () => {
  assert.deepEqual(getFlightRisk(false, true, 4), {
    perfectFlightBonus: 0,
    bankedLost: 0,
  });
  assert.deepEqual(getFlightRisk(false, false, 4), {
    perfectFlightBonus: 0,
    bankedLost: 0,
  });
});
