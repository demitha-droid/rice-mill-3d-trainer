import { Check, CheckCircle2, Printer, RotateCcw, Trophy } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { t, UI } from '../data/i18n';
import { CHECKLIST_ITEMS } from '../data/machineSpec';
import { QUIZ_QUESTIONS } from '../data/quizData';
import { useTrainerStore } from '../store/useTrainerStore';
import type { StageId } from '../types';

export function QuizPanel() {
  const locale = useTrainerStore((s) => s.locale);
  const bestQuizScore = useTrainerStore((s) => s.bestQuizScore);
  const recordQuizScore = useTrainerStore((s) => s.recordQuizScore);
  const setQuizPickHandler = useTrainerStore((s) => s.setQuizPickHandler);
  const checkedItems = useTrainerStore((s) => s.checkedItems);
  const toggleChecklistItem = useTrainerStore((s) => s.toggleChecklistItem);
  const resetChecklist = useTrainerStore((s) => s.resetChecklist);

  const [subTab, setSubTab] = useState<'quiz' | 'checklist'>('quiz');
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean>(false);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  const currentQ = QUIZ_QUESTIONS[qIdx];

  const handle3DPick = useCallback(
    (stage: StageId) => {
      if (answered || finished || currentQ.kind !== '3d-pick') return;
      const ok = stage === currentQ.targetStage;
      setAnswered(true);
      setIsCorrect(ok);
      if (ok) setScore((s) => s + 1);
    },
    [answered, finished, currentQ]
  );

  useEffect(() => {
    if (subTab === 'quiz' && !finished && !answered && currentQ.kind === '3d-pick') {
      setQuizPickHandler(true, handle3DPick);
    } else {
      setQuizPickHandler(false, null);
    }
    return () => setQuizPickHandler(false, null);
  }, [subTab, finished, answered, currentQ, handle3DPick, setQuizPickHandler]);

  const handleMcq = (idx: number) => {
    if (answered) return;
    const ok = idx === currentQ.correctIndex;
    setSelectedIdx(idx);
    setAnswered(true);
    setIsCorrect(ok);
    if (ok) setScore((s) => s + 1);
  };

  const handleNext = () => {
    if (qIdx + 1 >= QUIZ_QUESTIONS.length) {
      recordQuizScore(score);
      setFinished(true);
    } else {
      setQIdx((i) => i + 1);
      setAnswered(false);
      setSelectedIdx(null);
    }
  };

  const handleRetake = () => {
    setQIdx(0);
    setScore(0);
    setAnswered(false);
    setIsCorrect(false);
    setSelectedIdx(null);
    setFinished(false);
  };

  const prestartItems = CHECKLIST_ITEMS.filter((i) => i.group === 'prestart');
  const weeklyItems = CHECKLIST_ITEMS.filter((i) => i.group === 'weekly');

  return (
    <>
      <div className="seg-group" style={{ alignSelf: 'stretch' }}>
        <button
          type="button"
          className={`seg-btn ${subTab === 'quiz' ? 'active' : ''}`}
          style={{ flex: 1, justifyContent: 'center' }}
          onClick={() => setSubTab('quiz')}
        >
          {t(UI.quiz.tabQuiz, locale)}
        </button>
        <button
          type="button"
          className={`seg-btn ${subTab === 'checklist' ? 'active' : ''}`}
          style={{ flex: 1, justifyContent: 'center' }}
          onClick={() => setSubTab('checklist')}
        >
          {t(UI.quiz.tabChecklist, locale)}
        </button>
      </div>

      {subTab === 'quiz' ? (
        finished ? (
          <div className="step-box" style={{ alignItems: 'center', textAlign: 'center', padding: 20 }}>
            <Trophy size={38} color="var(--accent-brass)" />
            <div style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              {t(UI.quiz.scoreTitle, locale)}
            </div>
            <div style={{ fontSize: 30, fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
              {score} / {QUIZ_QUESTIONS.length}
            </div>
            {bestQuizScore !== null && (
              <div style={{ fontSize: 12, color: 'var(--ok-green)', fontWeight: 600 }}>
                Best: {bestQuizScore} / {QUIZ_QUESTIONS.length}
              </div>
            )}
            <button type="button" className="btn btn-primary" onClick={handleRetake}>
              <RotateCcw size={15} />
              {t(UI.quiz.retake, locale)}
            </button>
          </div>
        ) : (
          <div className="step-box">
            <div className="step-progress">
              {QUIZ_QUESTIONS.map((q, idx) => (
                <div
                  key={q.id}
                  className={`step-pip ${idx < qIdx ? 'done' : idx === qIdx ? 'current' : ''}`}
                />
              ))}
            </div>

            <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
              {qIdx + 1} / {QUIZ_QUESTIONS.length} · Score {score}
            </div>

            <strong style={{ fontSize: 14.5 }}>{t(currentQ.prompt, locale)}</strong>

            {currentQ.kind === '3d-pick' ? (
              <div className="alert-item warn" style={{ justifyContent: 'center' }}>
                <span>{t(UI.quiz.pickPromptHint, locale)}</span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {currentQ.options?.map((opt, idx) => {
                  let cls = 'quiz-option';
                  if (answered) {
                    if (idx === currentQ.correctIndex) cls += ' correct';
                    else if (idx === selectedIdx) cls += ' wrong';
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={cls}
                      onClick={() => handleMcq(idx)}
                      disabled={answered}
                    >
                      {t(opt, locale)}
                    </button>
                  );
                })}
              </div>
            )}

            {answered && (
              <>
                <div className={`alert-item ${isCorrect ? 'ok' : 'error'}`}>
                  <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
                  <span>
                    <strong>{isCorrect ? t(UI.quiz.correct, locale) : t(UI.quiz.incorrect, locale)}</strong>{' '}
                    {t(currentQ.explanation, locale)}
                  </span>
                </div>
                <button type="button" className="btn btn-primary" onClick={handleNext}>
                  {qIdx + 1 >= QUIZ_QUESTIONS.length ? t(UI.lessons.finish, locale) : t(UI.lessons.nextStep, locale)}
                </button>
              </>
            )}
          </div>
        )
      ) : (
        <>
          <div className="info-heading">{t(UI.quiz.prestart, locale)}</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {prestartItems.map((item) => {
              const checked = !!checkedItems[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`check-row ${checked ? 'checked' : ''}`}
                  onClick={() => toggleChecklistItem(item.id)}
                >
                  <span className="check-box">{checked && <Check size={13} />}</span>
                  <span>{t(item.text, locale)}</span>
                </button>
              );
            })}
          </div>

          <div className="info-heading" style={{ marginTop: 6 }}>
            {t(UI.quiz.weekly, locale)}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {weeklyItems.map((item) => {
              const checked = !!checkedItems[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`check-row ${checked ? 'checked' : ''}`}
                  onClick={() => toggleChecklistItem(item.id)}
                >
                  <span className="check-box">{checked && <Check size={13} />}</span>
                  <span>{t(item.text, locale)}</span>
                </button>
              );
            })}
          </div>

          <div className="row-actions">
            <button type="button" className="btn btn-secondary btn-grow" onClick={resetChecklist}>
              <RotateCcw size={14} />
              {t(UI.quiz.clearChecks, locale)}
            </button>
            <button type="button" className="btn btn-primary" onClick={() => window.print()}>
              <Printer size={14} />
              {t(UI.quiz.print, locale)}
            </button>
          </div>
        </>
      )}
    </>
  );
}
