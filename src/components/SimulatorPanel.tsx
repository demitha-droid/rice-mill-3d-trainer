import { AlertTriangle, CheckCircle2, OctagonAlert, Play, Square } from 'lucide-react';
import { t, UI } from '../data/i18n';
import { MOTOR_META, MOTOR_ORDER_STARTUP } from '../data/machineSpec';
import { PADDY_PRESETS } from '../simulation/millingModel';
import { useTrainerStore } from '../store/useTrainerStore';
import type { SimParams } from '../types';

export function SimulatorPanel({ embedded = false }: { embedded?: boolean }) {
  const locale = useTrainerStore((s) => s.locale);
  const motors = useTrainerStore((s) => s.motors);
  const emergencyStop = useTrainerStore((s) => s.emergencyStop);
  const params = useTrainerStore((s) => s.params);
  const telemetry = useTrainerStore((s) => s.telemetry);
  const toggleMotor = useTrainerStore((s) => s.toggleMotor);
  const startAllMotors = useTrainerStore((s) => s.startAllMotors);
  const stopAllMotors = useTrainerStore((s) => s.stopAllMotors);
  const toggleEmergencyStop = useTrainerStore((s) => s.toggleEmergencyStop);
  const updateParams = useTrainerStore((s) => s.updateParams);

  const sliderConfigs: Array<{
    key: keyof SimParams;
    label: string;
    min: number;
    max: number;
    step: number;
    unit: string;
  }> = [
    {
      key: 'feedGatePct',
      label: t(UI.sim.labels.feedGate, locale),
      min: 0,
      max: 100,
      step: 5,
      unit: '%',
    },
    {
      key: 'rollerGapMm',
      label: t(UI.sim.labels.rollerGap, locale),
      min: 0.5,
      max: 1.5,
      step: 0.05,
      unit: ' mm',
    },
    {
      key: 'whitenerPressurePct',
      label: t(UI.sim.labels.pressure, locale),
      min: 0,
      max: 100,
      step: 2,
      unit: '%',
    },
    {
      key: 'airSuctionPct',
      label: t(UI.sim.labels.airSuction, locale),
      min: 10,
      max: 100,
      step: 2,
      unit: '%',
    },
    {
      key: 'paddyMoisturePct',
      label: t(UI.sim.labels.moisture, locale),
      min: 10,
      max: 20,
      step: 0.5,
      unit: '%',
    },
  ];

  const gaugeTone = (val: number, warn: number, err: number, invert = false) => {
    if (!telemetry.isRunning) return '';
    if (invert) {
      if (val < err) return 'error';
      if (val < warn) return 'warn';
      return 'ok';
    }
    if (val >= err) return 'error';
    if (val >= warn) return 'warn';
    return 'ok';
  };

  return (
    <>
      {/* Digital red LED console ammeters */}
      <div className="led-strip" aria-label="Digital meters">
        <div className="led-box">
          <span
            className={`led-val ${telemetry.whitenerAmps > 29 ? '' : telemetry.whitenerAmps > 24 ? 'warn' : ''}`}
          >
            {telemetry.whitenerAmps.toFixed(1)}A
          </span>
          <span className="led-lbl">{t(UI.sim.led.whitener, locale)}</span>
        </div>
        <div className="led-box">
          <span className="led-val">{telemetry.huskerAmps.toFixed(1)}A</span>
          <span className="led-lbl">{t(UI.sim.led.husker, locale)}</span>
        </div>
        <div className="led-box">
          <span className={`led-val ${telemetry.isRunning && !telemetry.overloaded ? 'ok' : ''}`}>
            {telemetry.totalKw.toFixed(1)}
          </span>
          <span className="led-lbl">{t(UI.sim.led.power, locale)}</span>
        </div>
      </div>

      {/* Diagnostic Alert Banners */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {telemetry.alerts.slice(0, embedded ? 1 : 3).map((alert) => (
          <div key={alert.id} className={`alert-item ${alert.severity}`}>
            {alert.severity === 'ok' ? (
              <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 1 }} />
            ) : (
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
            )}
            <span>{t(alert.text, locale)}</span>
          </div>
        ))}
      </div>

      {/* Master Actions & Emergency Stop */}
      <div className="row-actions">
        <button
          type="button"
          id="sim-start-all"
          className="btn btn-primary btn-grow"
          onClick={startAllMotors}
          disabled={emergencyStop}
        >
          <Play size={15} />
          {t(UI.sim.startAll, locale)}
        </button>
        <button
          type="button"
          id="sim-stop-all"
          className="btn btn-secondary"
          onClick={stopAllMotors}
        >
          <Square size={14} />
          {t(UI.sim.stopAll, locale)}
        </button>
        <button
          type="button"
          id="sim-estop"
          className={`btn btn-danger ${emergencyStop ? 'latched' : ''}`}
          onClick={toggleEmergencyStop}
        >
          <OctagonAlert size={15} />
          {emergencyStop ? t(UI.sim.eStopReset, locale) : t(UI.sim.eStop, locale)}
        </button>
      </div>

      {/* Live Output Telemetry Gauges */}
      <div className="gauge-grid">
        <div className="gauge-card">
          <div className="gauge-head">
            <span>{t(UI.sim.gauges.output, locale)}</span>
            <span className="gauge-num">{telemetry.throughputKgH} kg/h</span>
          </div>
          <div className="gauge-track">
            <div
              className={`gauge-fill ${telemetry.isRunning ? 'ok' : ''}`}
              style={{ width: `${Math.min(100, telemetry.throughputKgH / 10)}%` }}
            />
          </div>
        </div>
        <div className="gauge-card">
          <div className="gauge-head">
            <span>{t(UI.sim.gauges.yield, locale)}</span>
            <span className="gauge-num">{telemetry.headRiceYieldPct.toFixed(1)}%</span>
          </div>
          <div className="gauge-track">
            <div
              className={`gauge-fill ${gaugeTone(telemetry.headRiceYieldPct, 66, 58, true)}`}
              style={{ width: `${Math.min(100, (telemetry.headRiceYieldPct / 75) * 100)}%` }}
            />
          </div>
        </div>
        <div className="gauge-card">
          <div className="gauge-head">
            <span>{t(UI.sim.gauges.broken, locale)}</span>
            <span className="gauge-num">{telemetry.brokenRicePct.toFixed(1)}%</span>
          </div>
          <div className="gauge-track">
            <div
              className={`gauge-fill ${gaugeTone(telemetry.brokenRicePct, 2.5, 4.5)}`}
              style={{ width: `${Math.min(100, (telemetry.brokenRicePct / 15) * 100)}%` }}
            />
          </div>
        </div>
        <div className="gauge-card">
          <div className="gauge-head">
            <span>{t(UI.sim.gauges.husking, locale)}</span>
            <span className="gauge-num">{telemetry.huskingRatePct.toFixed(0)}%</span>
          </div>
          <div className="gauge-track">
            <div
              className={`gauge-fill ${gaugeTone(telemetry.huskingRatePct, 82, 72, true)}`}
              style={{ width: `${telemetry.huskingRatePct}%` }}
            />
          </div>
        </div>
        <div className="gauge-card">
          <div className="gauge-head">
            <span>{t(UI.sim.gauges.whitening, locale)}</span>
            <span className="gauge-num">{telemetry.whiteningDegreePct.toFixed(0)}%</span>
          </div>
          <div className="gauge-track">
            <div
              className="gauge-fill"
              style={{ width: `${telemetry.whiteningDegreePct}%` }}
            />
          </div>
        </div>
        <div className="gauge-card">
          <div className="gauge-head">
            <span>{t(UI.sim.gauges.temp, locale)}</span>
            <span className="gauge-num">{telemetry.grainTempC.toFixed(0)}°C</span>
          </div>
          <div className="gauge-track">
            <div
              className={`gauge-fill ${gaugeTone(telemetry.grainTempC, 48, 56)}`}
              style={{ width: `${Math.min(100, ((telemetry.grainTempC - 25) / 50) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Sliders */}
      <div className="info-block">
        <div className="info-heading">{t(UI.sim.tuningTitle, locale)}</div>
        <div className="slider-list">
          {sliderConfigs.map((cfg) => (
            <label key={cfg.key} className="slider-row">
              <div className="slider-head">
                <span>{cfg.label}</span>
                <span className="slider-val">
                  {cfg.step < 1 ? params[cfg.key].toFixed(2) : params[cfg.key]}
                  {cfg.unit}
                </span>
              </div>
              <input
                type="range"
                id={`slider-${cfg.key}`}
                className="slider-input"
                min={cfg.min}
                max={cfg.max}
                step={cfg.step}
                value={params[cfg.key]}
                onChange={(e) => updateParams({ [cfg.key]: Number(e.target.value) })}
              />
            </label>
          ))}
        </div>
      </div>

      {/* Paddy Condition Presets (hidden when embedded compactly) */}
      {!embedded && (
        <div className="info-block">
          <div className="info-heading">{t(UI.sim.presetsTitle, locale)}</div>
          <div className="preset-row">
            {PADDY_PRESETS.map((p) => {
              const label =
                p.id === 'ideal'
                  ? t(UI.sim.presetIdeal, locale)
                  : p.id === 'wet'
                  ? t(UI.sim.presetWet, locale)
                  : t(UI.sim.presetOverDry, locale);
              return (
                <button
                  key={p.id}
                  type="button"
                  id={`preset-${p.id}`}
                  className="preset-chip"
                  onClick={() => updateParams(p.params)}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Individual 3-Phase Motors */}
      <div className="info-block">
        <div className="info-heading">{t(UI.sim.motorsTitle, locale)}</div>
        <div className="motor-grid">
          {MOTOR_ORDER_STARTUP.map((k) => {
            const on = !emergencyStop && motors[k];
            return (
              <button
                key={k}
                type="button"
                id={`motor-${k}`}
                className={`motor-btn ${on ? 'on' : ''}`}
                onClick={() => toggleMotor(k)}
                disabled={emergencyStop}
              >
                <span>
                  {t(MOTOR_META[k].label, locale)}
                  <small style={{ display: 'block', opacity: 0.7, fontFamily: 'var(--font-mono)', fontSize: 10 }}>
                    {MOTOR_META[k].kw} kW
                  </small>
                </span>
                <span className="motor-dot" />
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
