import { MOTOR_META } from '../data/machineSpec';
import type { MotorKey, MotorStates, SimAlert, SimParams, SimTelemetry } from '../types';

export const DEFAULT_MOTORS: MotorStates = {
  fan: true,
  destoner: true,
  elevators: true,
  husker: true,
  separator: true,
  whitener: true,
  grader: true,
};

export const ALL_OFF_MOTORS: MotorStates = {
  fan: false,
  destoner: false,
  elevators: false,
  husker: false,
  separator: false,
  whitener: false,
  grader: false,
};

export const DEFAULT_PARAMS: SimParams = {
  paddyMoisturePct: 13.5,
  rollerGapMm: 0.8,
  feedGatePct: 75,
  airSuctionPct: 78,
  whitenerPressurePct: 52,
};

export const PADDY_PRESETS: Array<{
  id: 'ideal' | 'wet' | 'overdry';
  params: Partial<SimParams>;
}> = [
  {
    id: 'ideal',
    params: {
      paddyMoisturePct: 13.5,
      rollerGapMm: 0.8,
      feedGatePct: 75,
      airSuctionPct: 78,
      whitenerPressurePct: 52,
    },
  },
  {
    id: 'wet',
    params: {
      paddyMoisturePct: 18.0,
      feedGatePct: 90,
      airSuctionPct: 45,
      whitenerPressurePct: 78,
    },
  },
  {
    id: 'overdry',
    params: {
      paddyMoisturePct: 10.5,
      rollerGapMm: 0.65,
      whitenerPressurePct: 68,
    },
  },
];

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export function evaluateMillState(
  params: SimParams,
  motors: MotorStates,
  emergencyStop: boolean
): SimTelemetry {
  const alerts: SimAlert[] = [];

  if (emergencyStop) {
    alerts.push({
      id: 'estop',
      severity: 'error',
      text: {
        en: 'Emergency Stop latched — all 380V power cut off. Reset E-Stop to restart.',
        si: 'හදිසි නැවතුම (E-Stop) ක්‍රියාත්මකයි — සියලු විදුලිය කපා ඇත.',
        ta: 'அவசர நிறுத்தம் (E-Stop) இயக்கத்தில் உள்ளது — மின்சாரம் துண்டிக்கப்பட்டுள்ளது.',
      },
    });
    return {
      isRunning: false,
      anyMotorOn: false,
      allCoreMotorsOn: false,
      throughputKgH: 0,
      headRiceYieldPct: 0,
      brokenRicePct: 0,
      huskingRatePct: 0,
      recircLoadPct: 0,
      whiteningDegreePct: 0,
      grainTempC: 28,
      huskerAmps: 0,
      whitenerAmps: 0,
      totalAmps: 0,
      totalKw: 0,
      overloaded: false,
      clogged: false,
      startupViolation: false,
      alerts,
    };
  }

  const keys = Object.keys(motors) as MotorKey[];
  const anyMotorOn = keys.some((k) => motors[k]);
  const allCoreMotorsOn = keys.every((k) => motors[k]);

  // Check startup sequence violations
  const feedOpenWithStoppedDownstream =
    params.feedGatePct > 10 && (!motors.whitener || !motors.fan || !motors.separator || !motors.husker);
  const huskerBeforeFan = motors.husker && !motors.fan;
  const startupViolation = feedOpenWithStoppedDownstream || huskerBeforeFan;

  if (feedOpenWithStoppedDownstream) {
    alerts.push({
      id: 'seq-feed',
      severity: 'error',
      text: {
        en: 'Startup sequence fault: close Intake Feed Gate until Fan, Husker, Separator & Whitener are ON.',
        si: 'ආරම්භක දෝෂය: පංකාව, හල්ලරය, වී වෙන්කරනය සහ වයිටනරය ON වන තෙක් ආදාන ගේට්ටුව වසන්න.',
        ta: 'தொடக்கப் பிழை: விசிறி, உமிநீக்கி, பிரிப்பான், பாலிஷர் ON ஆகும் வரை உள்ளீட்டை மூடவும்.',
      },
    });
  } else if (huskerBeforeFan) {
    alerts.push({
      id: 'seq-fan',
      severity: 'warn',
      text: {
        en: 'Turn ON the Suction Fan before running the Husker to prevent husk dust buildup.',
        si: 'දහයියා දූවිලි පිරීම වැළැක්වීමට හල්ලරයට පෙර වායු පංකාව ON කරන්න.',
        ta: 'உமி தூசி சேராமல் தடுக்க உமிநீக்கிக்கு முன் காற்று விசிறியை ON செய்யவும்.',
      },
    });
  }

  if (!anyMotorOn) {
    alerts.push({
      id: 'stopped',
      severity: 'ok',
      text: {
        en: 'Mill stopped safely. Start downstream motors unloaded before opening feed.',
        si: 'මෝල ආරක්ෂිතව නවතා ඇත. ආරම්භයේදී ආදාන ගේට්ටුව වසා තබන්න.',
        ta: 'ஆலை பாதுகாப்பாக நிறுத்தப்பட்டுள்ளது.',
      },
    });
    return {
      isRunning: false,
      anyMotorOn: false,
      allCoreMotorsOn: false,
      throughputKgH: 0,
      headRiceYieldPct: 0,
      brokenRicePct: 0,
      huskingRatePct: 0,
      recircLoadPct: 0,
      whiteningDegreePct: 0,
      grainTempC: 28,
      huskerAmps: 0,
      whitenerAmps: 0,
      totalAmps: 0,
      totalKw: 0,
      overloaded: false,
      clogged: false,
      startupViolation,
      alerts,
    };
  }

  // Base unloaded electrical draw for active motors (3-phase 380V, PF ≈ 0.85)
  const ampsPerKw = 1000 / (Math.sqrt(3) * 380 * 0.85);
  const idleFactor = 0.28;
  const activeRatedKw = keys.reduce((sum, k) => sum + (motors[k] ? MOTOR_META[k].kw : 0), 0);

  const isRunning = allCoreMotorsOn && params.feedGatePct > 0;
  const feedFrac = isRunning ? params.feedGatePct / 100 : 0;

  // Moisture effects: 12-15% ideal
  const dryPenalty = Math.max(0, 12.5 - params.paddyMoisturePct); // brittle grain
  const wetPenalty = Math.max(0, params.paddyMoisturePct - 15.0); // sticky bran / clog risk

  // Husking rate vs gap (ideal ~0.75-0.85 mm)
  const gapDelta = params.rollerGapMm - 0.8;
  const huskingRateRaw = 91 - Math.max(0, gapDelta) * 58 + Math.min(0, gapDelta) * -10 - wetPenalty * 2.2;
  const huskingRatePct = isRunning ? clamp(huskingRateRaw, 42, 97) : 0;
  const recircLoadPct = isRunning ? clamp(100 - huskingRatePct, 3, 58) : 0;

  // Broken rice calculation
  const tightGapBreak = Math.max(0, 0.72 - params.rollerGapMm) * 19; // sharp rise below 0.72mm
  const pressureBreak = Math.max(0, params.whitenerPressurePct - 58) * 0.14;
  const lowAirBreak = Math.max(0, 62 - params.airSuctionPct) * 0.05;
  const dryBreak = dryPenalty * 1.45;
  const brokenRaw = 1.05 + tightGapBreak + pressureBreak + lowAirBreak + dryBreak;
  const brokenRicePct = isRunning ? clamp(brokenRaw, 0.8, 18.5) : 0;

  // Clog / Overload risk from damp paddy + high pressure + low jet-air
  const clogScore =
    wetPenalty * 16 +
    Math.max(0, params.whitenerPressurePct - 65) * 1.1 +
    Math.max(0, 60 - params.airSuctionPct) * 1.3 +
    Math.max(0, params.feedGatePct - 65) * 0.9;
  const clogged = isRunning && wetPenalty >= 1.5 && clogScore > 72;

  // Whitening degree
  const airCleanBonus = (params.airSuctionPct - 50) * 0.18;
  const whiteningRaw =
    50 + (params.whitenerPressurePct - 35) * 0.85 + airCleanBonus - wetPenalty * 3.0;
  const whiteningDegreePct = isRunning ? clamp(whiteningRaw, 22, 100) : 0;

  // Throughput (kg/h) — reduced if clogged or heavy recirculation loop
  const recircPenalty = Math.max(0, recircLoadPct - 15) * 0.008;
  const clogThroughputFactor = clogged ? 0.45 : 1;
  const throughputKgH = isRunning
    ? Math.round(clamp(1020 * feedFrac * (1 - recircPenalty) * clogThroughputFactor, 0, 1050))
    : 0;

  // Head rice yield (target 68–72%)
  const overMillLoss = Math.max(0, params.whitenerPressurePct - 62) * 0.1;
  const yieldRaw = 71.8 - brokenRicePct * 0.55 - overMillLoss - Math.max(0, wetPenalty - 1) * 0.6;
  const headRiceYieldPct = isRunning ? clamp(yieldRaw, 48, 72.5) : 0;

  // Grain temperature (°C)
  const tempRise =
    feedFrac *
    (9 + params.whitenerPressurePct * 0.24 + Math.max(0, 72 - params.airSuctionPct) * 0.32 + wetPenalty * 2.2);
  const grainTempC = isRunning ? clamp(28 + tempRise, 28, 76) : 28;

  // Motor load & currents (380V 3-phase)
  const huskerLoadFactor = motors.husker
    ? idleFactor + feedFrac * (0.48 + Math.max(0, 0.85 - params.rollerGapMm) * 0.72 + wetPenalty * 0.06)
    : 0;
  const whitenerLoadFactor = motors.whitener
    ? idleFactor +
      feedFrac *
        (0.36 +
          params.whitenerPressurePct * 0.0052 +
          wetPenalty * 0.11 +
          Math.max(0, 55 - params.airSuctionPct) * 0.005) +
      (clogged ? 0.32 : 0)
    : 0;

  const huskerKw = MOTOR_META.husker.kw * huskerLoadFactor;
  const whitenerKw = MOTOR_META.whitener.kw * whitenerLoadFactor;
  const otherRatedKw = activeRatedKw - (motors.husker ? MOTOR_META.husker.kw : 0) - (motors.whitener ? MOTOR_META.whitener.kw : 0);
  const otherKw = otherRatedKw * (idleFactor + feedFrac * 0.58);

  const huskerAmps = huskerKw * ampsPerKw;
  const whitenerAmps = whitenerKw * ampsPerKw;
  const totalKw = huskerKw + whitenerKw + otherKw;
  const totalAmps = totalKw * ampsPerKw;

  const overloaded = whitenerAmps > 29.5 || huskerAmps > 8.6 || clogged;

  // Diagnostic alerts
  if (clogged || overloaded) {
    alerts.push({
      id: 'overload',
      severity: 'error',
      text: {
        en: 'Whitener overload! Wet bran / high pressure is spiking motor amps. Lower feed & pressure and raise air suction.',
        si: 'වයිටනර් අධිබර! තෙත් කුඩු හෝ වැඩි පීඩනය නිසා ඇම්පියර් ඉහළ යයි. ආදානය/පීඩනය අඩු කර වායු ඇදීම වැඩි කරන්න.',
        ta: 'பாலிஷர் ஓவர்லோட்! உள்ளீடு மற்றும் அழுத்தத்தைக் குறைத்து காற்று இழுப்பை அதிகரிக்கவும்.',
      },
    });
  }

  if (isRunning && brokenRicePct >= 3.5) {
    alerts.push({
      id: 'broken-high',
      severity: 'warn',
      text: {
        en: `High broken rice (${brokenRicePct.toFixed(1)}%). Open husker gap slightly, lower whitener pressure, or check moisture.`,
        si: `සුනු සහල් වැඩියි (${brokenRicePct.toFixed(1)}%). රබර් රෝල පරතරය වැඩි කරන්න හෝ පීඩනය අඩු කරන්න.`,
        ta: `குருணை அதிகம் (${brokenRicePct.toFixed(1)}%). ரோலர் இடைவெளியை திறந்து அழுத்தத்தைக் குறைக்கவும்.`,
      },
    });
  }

  if (isRunning && huskingRatePct < 80) {
    alerts.push({
      id: 'husking-low',
      severity: 'warn',
      text: {
        en: `Low husking rate (${huskingRatePct.toFixed(0)}%). Heavy re-husking loop — narrow husker roller gap toward 0.8 mm.`,
        si: `පොතු ඉවත් වීම අඩුයි (${huskingRatePct.toFixed(0)}%). රෝල පරතරය 0.8 mm දෙසට තද කරන්න.`,
        ta: `உமி நீக்கம் குறைவு (${huskingRatePct.toFixed(0)}%). ரோலர் இடைவெளியை 0.8 mm ஆகக் குறைக்கவும்.`,
      },
    });
  }

  if (isRunning && grainTempC >= 50) {
    alerts.push({
      id: 'temp-high',
      severity: 'warn',
      text: {
        en: `Hot grain (${grainTempC.toFixed(0)}°C)! Raise Jet-Air Suction or reduce whitener pressure to prevent dull rice & heat cracks.`,
        si: `සහල් රත් වී ඇත (${grainTempC.toFixed(0)}°C)! ජෙට් වායු ඇදීම වැඩි කරන්න.`,
        ta: `அரிசி அதிக வெப்பம் (${grainTempC.toFixed(0)}°C)! காற்று இழுப்பை அதிகரிக்கவும்.`,
      },
    });
  }

  if (alerts.length === 0) {
    if (!isRunning) {
      alerts.push({
        id: 'idle-ready',
        severity: 'ok',
        text: {
          en: allCoreMotorsOn
            ? 'All motors running smoothly unloaded. Ready to open Intake Feed Gate.'
            : 'Motors warming up — finish starting all 7 motors before feeding paddy.',
          si: allCoreMotorsOn
            ? 'සියලු මෝටර් හිස්ව හොඳින් ක්‍රියාත්මකයි. දැන් වී ආදාන ගේට්ටුව විවෘත කළ හැක.'
            : 'සියලු මෝටර් 7 ON කිරීමෙන් පසු වී ආදානය කරන්න.',
          ta: allCoreMotorsOn
            ? 'அனைத்து மோட்டார்களும் சீராக ஓடுகின்றன. இப்போது நெல் இடலாம்.'
            : 'நெல் இடுவதற்கு முன் 7 மோட்டார்களையும் ON செய்யவும்.',
        },
      });
    } else {
      alerts.push({
        id: 'optimal',
        severity: 'ok',
        text: {
          en: 'Optimal milling zone — clean white rice, cool temperature, and low breakage.',
          si: 'ඉතා හොඳ කෙටීමේ මට්ටමක පවතී — සිසිල්, පිරිසිදු සහල් සහ අඩු සුනු ප්‍රමාණයක්.',
          ta: 'சிறந்த அரைக்கும் நிலை — சுத்தமான அரிசி, குறைந்த வெப்பம் மற்றும் குறைந்த குருணை.',
        },
      });
    }
  }

  return {
    isRunning,
    anyMotorOn,
    allCoreMotorsOn,
    throughputKgH,
    headRiceYieldPct,
    brokenRicePct,
    huskingRatePct,
    recircLoadPct,
    whiteningDegreePct,
    grainTempC,
    huskerAmps,
    whitenerAmps,
    totalAmps,
    totalKw,
    overloaded,
    clogged,
    startupViolation,
    alerts,
  };
}
