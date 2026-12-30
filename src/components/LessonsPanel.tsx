import { ArrowLeft, CheckCircle2, ChevronRight, Lightbulb, Wrench } from 'lucide-react';
import { useEffect, useState } from 'react';
import { t, UI } from '../data/i18n';
import { LESSONS } from '../data/lessons';
import { useTrainerStore } from '../store/useTrainerStore';
import { SimulatorPanel } from './SimulatorPanel';

export function LessonsPanel() {
  const locale = useTrainerStore((s) => s.locale);
  const activeLessonId = useTrainerStore((s) => s.activeLessonId);
  const activeStepIndex = useTrainerStore((s) => s.activeStepIndex);
  const completedLessons = useTrainerStore((s) => s.completedLessons);
  const startLesson = useTrainerStore((s) => s.startLesson);
  const exitLesson = useTrainerStore((s) => s.exitLesson);
  const setActiveStepIndex = useTrainerStore((s) => s.setActiveStepIndex);
  const markLessonComplete = useTrainerStore((s) => s.markLessonComplete);
  const selectStage = useTrainerStore((s) => s.selectStage);
  const setViewStyle = useTrainerStore((s) => s.setViewStyle);

  const motors = useTrainerStore((s) => s.motors);
  const emergencyStop = useTrainerStore((s) => s.emergencyStop);
  const params = useTrainerStore((s) => s.params);
  const telemetry = useTrainerStore((s) => s.telemetry);
  const viewStyle = useTrainerStore((s) => s.viewStyle);
  const selectedStage = useTrainerStore((s) => s.selectedStage);

  const [showHint, setShowHint] = useState(false);

  const activeLesson = LESSONS.find((l) => l.id === activeLessonId) ?? null;
  const activeStep = activeLesson?.steps[activeStepIndex] ?? null;

  useEffect(() => {
    setShowHint(false);
    if (activeStep?.focusStage) {
      selectStage(activeStep.focusStage);
    }
    if (activeStep?.viewStyle) {
      setViewStyle(activeStep.viewStyle);
    }
  }, [activeLessonId, activeStepIndex, activeStep?.focusStage, activeStep?.viewStyle, selectStage, setViewStyle]);

  if (!activeLesson || !activeStep) {
    const sops = LESSONS.filter((l) => l.category === 'sop');
    const faults = LESSONS.filter((l) => l.category === 'fault');

    return (
      <>
        <div className="info-heading">{t(UI.lessons.sopGroup, locale)}</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {sops.map((lesson) => {
            const done = completedLessons.includes(lesson.id);
            return (
              <button
                key={lesson.id}
                type="button"
                id={`lesson-${lesson.id}`}
                className={`lesson-card ${done ? 'done' : ''}`}
                onClick={() => startLesson(lesson.id, lesson.setup)}
              >
                <div className="lesson-meta">
                  <span className="lesson-name">{t(lesson.title, locale)}</span>
                  <span className="lesson-desc">
                    {t(lesson.subtitle, locale)} · {lesson.durationMin} min
                  </span>
                </div>
                {done ? (
                  <CheckCircle2 size={20} color="var(--ok-green)" style={{ flexShrink: 0 }} />
                ) : (
                  <ChevronRight size={18} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                )}
              </button>
            );
          })}
        </div>

        <div className="info-heading" style={{ marginTop: 6 }}>
          <Wrench size={12} style={{ marginRight: 5, verticalAlign: '-1px' }} />
          {t(UI.lessons.faultGroup, locale)}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {faults.map((lesson) => {
            const done = completedLessons.includes(lesson.id);
            return (
              <button
                key={lesson.id}
                type="button"
                id={`lesson-${lesson.id}`}
                className={`lesson-card ${done ? 'done' : ''}`}
                onClick={() => startLesson(lesson.id, lesson.setup)}
              >
                <div className="lesson-meta">
                  <span className="lesson-name">{t(lesson.title, locale)}</span>
                  <span className="lesson-desc">{t(lesson.subtitle, locale)}</span>
                </div>
                {done ? (
                  <CheckCircle2 size={20} color="var(--ok-green)" style={{ flexShrink: 0 }} />
                ) : (
                  <ChevronRight size={18} color="var(--caution-amber)" style={{ flexShrink: 0 }} />
                )}
              </button>
            );
          })}
        </div>
      </>
    );
  }

  const passed = activeStep.check({
    motors,
    emergencyStop,
    params,
    telemetry,
    viewStyle,
    selectedStage,
  });
  const isLast = activeStepIndex >= activeLesson.steps.length - 1;

  const handleAdvance = () => {
    if (isLast) {
      markLessonComplete(activeLesson.id);
      exitLesson();
    } else {
      setActiveStepIndex(activeStepIndex + 1);
    }
  };

  return (
    <>
      <div className="row-actions" style={{ justifyContent: 'space-between' }}>
        <button type="button" className="btn btn-secondary btn-sm" onClick={exitLesson}>
          <ArrowLeft size={14} />
          {t(UI.lessons.backToList, locale)}
        </button>
        <span style={{ fontSize: 11.5, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
          {t(UI.lessons.stepOf, locale)} {activeStepIndex + 1}/{activeLesson.steps.length}
        </span>
      </div>

      <div className="step-box">
        <div className="step-progress">
          {activeLesson.steps.map((st, idx) => (
            <div
              key={st.id}
              className={`step-pip ${
                idx < activeStepIndex ? 'done' : idx === activeStepIndex ? 'current' : ''
              }`}
            />
          ))}
        </div>

        <strong style={{ fontSize: 14.5 }}>{t(activeStep.title, locale)}</strong>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
          {t(activeStep.instruction, locale)}
        </p>

        {passed ? (
          <div className="alert-item ok">
            <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
            <span>{isLast ? t(UI.lessons.completed, locale) : 'Step verified!'}</span>
          </div>
        ) : (
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t(UI.lessons.tryAgain, locale)}</div>
        )}

        {showHint && (
          <div className="alert-item warn">
            <Lightbulb size={16} style={{ flexShrink: 0 }} />
            <span>{t(activeStep.hint, locale)}</span>
          </div>
        )}

        <div className="row-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setShowHint((v) => !v)}
          >
            <Lightbulb size={14} />
            {t(UI.lessons.showHint, locale)}
          </button>
          <button
            type="button"
            id="lesson-next-btn"
            className="btn btn-primary btn-sm btn-grow"
            disabled={!passed}
            onClick={handleAdvance}
          >
            {isLast ? t(UI.lessons.finish, locale) : t(UI.lessons.nextStep, locale)}
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* Embedded live operator controls directly under lesson step for Android ergonomics */}
      <SimulatorPanel embedded />
    </>
  );
}
