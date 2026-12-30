import { ChevronLeft, ChevronRight } from 'lucide-react';
import { t, UI } from '../data/i18n';
import { MACHINE_META, STAGES } from '../data/machineSpec';
import { useTrainerStore } from '../store/useTrainerStore';

export function ExplorePanel() {
  const locale = useTrainerStore((s) => s.locale);
  const selectedStage = useTrainerStore((s) => s.selectedStage);
  const selectStage = useTrainerStore((s) => s.selectStage);

  const stageIdx = selectedStage ? STAGES.findIndex((s) => s.id === selectedStage) : -1;
  const stage = stageIdx >= 0 ? STAGES[stageIdx] : null;

  const goPrev = () => {
    const nextIdx = stageIdx <= 0 ? STAGES.length - 1 : stageIdx - 1;
    selectStage(STAGES[nextIdx].id);
  };

  const goNext = () => {
    const nextIdx = stageIdx < 0 || stageIdx >= STAGES.length - 1 ? 0 : stageIdx + 1;
    selectStage(STAGES[nextIdx].id);
  };

  return (
    <>
      <div className="stage-chips" role="tablist" aria-label="Mill stages">
        {STAGES.map((st) => (
          <button
            key={st.id}
            type="button"
            id={`stage-chip-${st.id}`}
            className={`stage-chip ${selectedStage === st.id ? 'active' : ''}`}
            onClick={() => selectStage(st.id)}
          >
            <span className="stage-badge">{st.number}</span>
            <span>{t(st.shortName, locale)}</span>
          </button>
        ))}
      </div>

      {!stage ? (
        <>
          <div className="info-block">
            <h3 className="info-heading">{t(UI.explore.overviewTitle, locale)}</h3>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
              {t(UI.explore.overviewDesc, locale)}
            </p>
          </div>
          <div className="spec-grid">
            <div className="spec-cell">
              <div className="spec-label">{t(UI.explore.specLabels.capacity, locale)}</div>
              <div className="spec-value">{MACHINE_META.capacityKgH} kg/h</div>
            </div>
            <div className="spec-cell">
              <div className="spec-label">{t(UI.explore.specLabels.totalPower, locale)}</div>
              <div className="spec-value">
                {MACHINE_META.powerKw} kW / {MACHINE_META.powerHp} hp
              </div>
            </div>
            <div className="spec-cell">
              <div className="spec-label">{t(UI.explore.specLabels.powerSupply, locale)}</div>
              <div className="spec-value">{MACHINE_META.voltage}</div>
            </div>
            <div className="spec-cell">
              <div className="spec-label">{t(UI.explore.specLabels.weight, locale)}</div>
              <div className="spec-value">{MACHINE_META.weightKg} kg</div>
            </div>
            <div className="spec-cell">
              <div className="spec-label">{t(UI.explore.specLabels.yield, locale)}</div>
              <div className="spec-value">{MACHINE_META.typicalYield}</div>
            </div>
            <div className="spec-cell">
              <div className="spec-label">{t(UI.explore.specLabels.moisture, locale)}</div>
              <div className="spec-value">{MACHINE_META.optimalMoisture}</div>
            </div>
          </div>
        </>
      ) : (
        <>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--brand-teal-dark)', fontFamily: 'var(--font-mono)' }}>
              STAGE {stage.number} · {stage.subModel}
            </div>
            <h3 style={{ margin: '2px 0 4px', fontSize: 16, fontWeight: 750 }}>
              {t(stage.name, locale)}
            </h3>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
              {t(stage.role, locale)}
            </p>
          </div>

          <div className="spec-grid">
            <div className="spec-cell">
              <div className="spec-label">{t(UI.explore.power, locale)}</div>
              <div className="spec-value">{stage.powerKw} kW</div>
            </div>
            <div className="spec-cell">
              <div className="spec-label">{t(UI.explore.speed, locale)}</div>
              <div className="spec-value">{stage.rpmLabel}</div>
            </div>
          </div>

          <div className="info-block">
            <div className="info-heading">{t(UI.explore.howItWorks, locale)}</div>
            <ul className="info-list">
              {stage.howItWorks.map((item, i) => (
                <li key={i}>{t(item, locale)}</li>
              ))}
            </ul>
          </div>

          <div className="info-block">
            <div className="info-heading">{t(UI.explore.maintenance, locale)}</div>
            <ul className="info-list">
              {stage.wearAndMaintenance.map((item, i) => (
                <li key={i}>{t(item, locale)}</li>
              ))}
            </ul>
          </div>

          <div className="row-actions">
            <button type="button" className="btn btn-secondary btn-grow" onClick={goPrev}>
              <ChevronLeft size={16} />
              {t(UI.explore.prev, locale)}
            </button>
            <button type="button" className="btn btn-primary btn-grow" onClick={goNext}>
              {t(UI.explore.next, locale)}
              <ChevronRight size={16} />
            </button>
          </div>
        </>
      )}
    </>
  );
}
