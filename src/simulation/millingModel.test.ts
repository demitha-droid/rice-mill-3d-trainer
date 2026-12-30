import { describe, expect, it } from 'vitest';
import {
  ALL_OFF_MOTORS,
  DEFAULT_MOTORS,
  DEFAULT_PARAMS,
  evaluateMillState,
} from './millingModel';

describe('evaluateMillState', () => {
  it('returns healthy optimal metrics at 13.5% moisture and tuned settings', () => {
    const res = evaluateMillState(DEFAULT_PARAMS, DEFAULT_MOTORS, false);
    expect(res.isRunning).toBe(true);
    expect(res.overloaded).toBe(false);
    expect(res.clogged).toBe(false);
    expect(res.startupViolation).toBe(false);
    expect(res.headRiceYieldPct).toBeGreaterThanOrEqual(68);
    expect(res.headRiceYieldPct).toBeLessThanOrEqual(73);
    expect(res.brokenRicePct).toBeLessThan(2);
    expect(res.huskingRatePct).toBeGreaterThanOrEqual(85);
    expect(res.throughputKgH).toBeGreaterThan(650);
  });

  it('zeroes everything immediately when Emergency Stop is pressed', () => {
    const res = evaluateMillState(DEFAULT_PARAMS, DEFAULT_MOTORS, true);
    expect(res.isRunning).toBe(false);
    expect(res.totalAmps).toBe(0);
    expect(res.throughputKgH).toBe(0);
    expect(res.alerts[0]?.id).toBe('estop');
  });

  it('detects startup sequence violation when feed gate opens while downstream motors are off', () => {
    const res = evaluateMillState(
      { ...DEFAULT_PARAMS, feedGatePct: 50 },
      ALL_OFF_MOTORS,
      false
    );
    expect(res.startupViolation).toBe(true);
    expect(res.alerts.some((a) => a.id === 'seq-feed')).toBe(true);
  });

  it('spikes broken rice when husker gap is too tight and pressure is excessive', () => {
    const res = evaluateMillState(
      {
        ...DEFAULT_PARAMS,
        paddyMoisturePct: 11.0,
        rollerGapMm: 0.5,
        whitenerPressurePct: 92,
      },
      DEFAULT_MOTORS,
      false
    );
    expect(res.brokenRicePct).toBeGreaterThan(7);
    expect(res.alerts.some((a) => a.id === 'broken-high')).toBe(true);
  });

  it('triggers overload and clog warning for damp paddy with low jet-air suction', () => {
    const res = evaluateMillState(
      {
        paddyMoisturePct: 18.5,
        rollerGapMm: 0.8,
        feedGatePct: 95,
        airSuctionPct: 25,
        whitenerPressurePct: 88,
      },
      DEFAULT_MOTORS,
      false
    );
    expect(res.clogged).toBe(true);
    expect(res.overloaded).toBe(true);
    expect(res.alerts.some((a) => a.id === 'overload')).toBe(true);
  });

  it('drops husking rate and raises recirculation load when roller gap is wide', () => {
    const res = evaluateMillState(
      { ...DEFAULT_PARAMS, rollerGapMm: 1.45 },
      DEFAULT_MOTORS,
      false
    );
    expect(res.huskingRatePct).toBeLessThan(70);
    expect(res.recircLoadPct).toBeGreaterThan(30);
    expect(res.alerts.some((a) => a.id === 'husking-low')).toBe(true);
  });
});
