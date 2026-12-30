import {
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Compass,
  Gauge,
  GraduationCap,
} from 'lucide-react';
import { ExplorePanel } from './components/ExplorePanel';
import { LessonsPanel } from './components/LessonsPanel';
import { QuizPanel } from './components/QuizPanel';
import { SimulatorPanel } from './components/SimulatorPanel';
import { TopBar } from './components/TopBar';
import { ViewToolbar } from './components/ViewToolbar';
import { t, UI } from './data/i18n';
import { RiceMillScene } from './scene/RiceMillScene';
import { useTrainerStore } from './store/useTrainerStore';
import type { AppMode } from './types';

export default function App() {
  const locale = useTrainerStore((s) => s.locale);
  const mode = useTrainerStore((s) => s.mode);
  const setMode = useTrainerStore((s) => s.setMode);
  const sheetState = useTrainerStore((s) => s.sheetState);
  const setSheetState = useTrainerStore((s) => s.setSheetState);
  const showFlow = useTrainerStore((s) => s.showFlow);
  const viewStyle = useTrainerStore((s) => s.viewStyle);
  const quizWaitingForPick = useTrainerStore((s) => s.quizWaitingForPick);

  const cycleSheet = () => {
    setSheetState(sheetState === 'collapsed' ? 'half' : sheetState === 'half' ? 'expanded' : 'collapsed');
  };

  const panelMeta = {
    explore: { title: t(UI.explore.title, locale), sub: t(UI.explore.tapPart, locale) },
    simulate: { title: t(UI.sim.title, locale), sub: t(UI.sim.subtitle, locale) },
    lessons: { title: t(UI.lessons.title, locale), sub: t(UI.lessons.subtitle, locale) },
    quiz: { title: t(UI.quiz.title, locale), sub: t(UI.quiz.tabQuiz, locale) },
  }[mode];

  const navItems: Array<{ id: AppMode; label: string; icon: React.ReactNode }> = [
    { id: 'explore', label: t(UI.modes.explore, locale), icon: <Compass size={19} /> },
    { id: 'simulate', label: t(UI.modes.simulate, locale), icon: <Gauge size={19} /> },
    { id: 'lessons', label: t(UI.modes.lessons, locale), icon: <GraduationCap size={19} /> },
    { id: 'quiz', label: t(UI.modes.quiz, locale), icon: <ClipboardCheck size={19} /> },
  ];

  return (
    <div className="app-shell">
      <TopBar />

      <RiceMillScene />

      <ViewToolbar />

      {mode === 'quiz' && quizWaitingForPick && (
        <div className="quiz-3d-banner">{t(UI.quiz.pickPromptHint, locale)}</div>
      )}

      {showFlow && viewStyle !== 'exploded' && (
        <div className="legend-strip" aria-label="Grain flow color legend">
          <span className="legend-item">
            <span className="legend-dot" style={{ background: '#d9a53d' }} />
            {t(UI.legend.paddy, locale)}
          </span>
          <span className="legend-item">
            <span className="legend-dot" style={{ background: '#4a5358' }} />
            {t(UI.legend.stone, locale)}
          </span>
          <span className="legend-item">
            <span className="legend-dot" style={{ background: '#cbb27e' }} />
            {t(UI.legend.husk, locale)}
          </span>
          <span className="legend-item">
            <span className="legend-dot" style={{ background: '#a4713c' }} />
            {t(UI.legend.brown, locale)}
          </span>
          <span className="legend-item">
            <span
              className="legend-dot"
              style={{ background: '#f7f8f6', border: '1px solid #9aa5aa' }}
            />
            {t(UI.legend.white, locale)}
          </span>
          <span className="legend-item">
            <span className="legend-dot" style={{ background: '#dfd0af' }} />
            {t(UI.legend.bran, locale)}
          </span>
        </div>
      )}

      {/* Mobile bottom sheet / Desktop side drawer */}
      <aside className={`panel-sheet ${sheetState}`} aria-label={panelMeta.title}>
        <div className="sheet-handle-bar" onClick={cycleSheet}>
          <div className="sheet-header-main">
            <div className="sheet-grip" />
            <div className="sheet-title-row">
              <span className="sheet-title">{panelMeta.title}</span>
            </div>
            <span className="sheet-subtitle">{panelMeta.sub}</span>
          </div>
          <button
            type="button"
            className="sheet-toggle-btn"
            onClick={(e) => {
              e.stopPropagation();
              setSheetState(sheetState === 'collapsed' ? 'half' : 'collapsed');
            }}
            aria-label={sheetState === 'collapsed' ? 'Expand panel' : 'Collapse panel'}
          >
            {sheetState === 'collapsed' ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>
        </div>

        <div className="sheet-body">
          {mode === 'explore' && <ExplorePanel />}
          {mode === 'simulate' && <SimulatorPanel />}
          {mode === 'lessons' && <LessonsPanel />}
          {mode === 'quiz' && <QuizPanel />}
        </div>
      </aside>

      {/* Bottom Tab Navigation */}
      <nav className="bottom-nav" aria-label="Training modes">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            id={`nav-${item.id}`}
            className={`nav-tab ${mode === item.id ? 'active' : ''}`}
            onClick={() => setMode(item.id)}
          >
            <span className="nav-icon-wrap">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
