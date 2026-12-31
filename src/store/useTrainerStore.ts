import { create } from 'zustand';
import {
  ALL_OFF_MOTORS,
  DEFAULT_MOTORS,
  DEFAULT_PARAMS,
  evaluateMillState,
} from '../simulation/millingModel';
import type {
  AppMode,
  Locale,
  MotorKey,
  MotorStates,
  SimParams,
  SimTelemetry,
  StageId,
  ViewStyle,
} from '../types';

const STORAGE_KEY = 'super1000-trainer-state-v1';

interface PersistedData {
  locale: Locale;
  completedLessons: string[];
  bestQuizScore: number | null;
  checkedItems: Record<string, boolean>;
}

function loadPersisted(): PersistedData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedData>;
      return {
        locale: parsed.locale === 'si' || parsed.locale === 'ta' ? parsed.locale : 'en',
        completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
        bestQuizScore: typeof parsed.bestQuizScore === 'number' ? parsed.bestQuizScore : null,
        checkedItems: parsed.checkedItems && typeof parsed.checkedItems === 'object' ? parsed.checkedItems : {},
      };
    }
  } catch {
    // ignore storage errors in restricted environments
  }
  return { locale: 'en', completedLessons: [], bestQuizScore: null, checkedItems: {} };
}

function savePersisted(data: PersistedData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
}

interface TrainerState extends PersistedData {
  mode: AppMode;
  viewStyle: ViewStyle;
  showFlow: boolean;
  showPins: boolean;
  autoRotate: boolean;
  sheetState: 'collapsed' | 'half' | 'expanded';
  selectedStage: StageId | null;
  cameraResetSeq: number;

  // Simulation
  motors: MotorStates;
  emergencyStop: boolean;
  params: SimParams;
  telemetry: SimTelemetry;

  // Guided Lessons
  activeLessonId: string | null;
  activeStepIndex: number;

  // 3D Quiz Hook
  quizActivePickStage: StageId | null;
  quizWaitingForPick: boolean;
  onQuizPick: ((stage: StageId) => void) | null;

  // Actions
  setLocale: (locale: Locale) => void;
  setMode: (mode: AppMode) => void;
  setViewStyle: (style: ViewStyle) => void;
  toggleFlow: () => void;
  togglePins: () => void;
  toggleAutoRotate: () => void;
  setSheetState: (state: 'collapsed' | 'half' | 'expanded') => void;
  selectStage: (stage: StageId | null) => void;
  triggerCameraReset: () => void;

  toggleMotor: (key: MotorKey) => void;
  startAllMotors: () => void;
  stopAllMotors: () => void;
  toggleEmergencyStop: () => void;
  updateParams: (partial: Partial<SimParams>) => void;

  startLesson: (
    id: string,
    setup?: {
      motors?: Partial<MotorStates>;
      emergencyStop?: boolean;
      params?: Partial<SimParams>;
      viewStyle?: ViewStyle;
    }
  ) => void;
  exitLesson: () => void;
  setActiveStepIndex: (idx: number) => void;
  markLessonComplete: (id: string) => void;

  setQuizPickHandler: (waiting: boolean, handler: ((stage: StageId) => void) | null) => void;
  recordQuizScore: (score: number) => void;
  toggleChecklistItem: (id: string) => void;
  resetChecklist: () => void;
}

const initial = loadPersisted();

export const useTrainerStore = create<TrainerState>((set, get) => ({
  ...initial,
  mode: 'explore',
  viewStyle: 'solid',
  showFlow: true,
  showPins: true,
  autoRotate: false,
  sheetState: 'half',
  selectedStage: null,
  cameraResetSeq: 0,

  motors: { ...DEFAULT_MOTORS },
  emergencyStop: false,
  params: { ...DEFAULT_PARAMS },
  telemetry: evaluateMillState(DEFAULT_PARAMS, DEFAULT_MOTORS, false),

  activeLessonId: null,
  activeStepIndex: 0,

  quizActivePickStage: null,
  quizWaitingForPick: false,
  onQuizPick: null,

  setLocale: (locale) => {
    set({ locale });
    const s = get();
    savePersisted({
      locale,
      completedLessons: s.completedLessons,
      bestQuizScore: s.bestQuizScore,
      checkedItems: s.checkedItems,
    });
  },

  setMode: (mode) =>
    set((s) => ({
      mode,
      sheetState: s.sheetState === 'collapsed' ? 'half' : s.sheetState,
      quizWaitingForPick: mode === 'quiz' ? s.quizWaitingForPick : false,
    })),

  setViewStyle: (viewStyle) => set({ viewStyle }),
  toggleFlow: () => set((s) => ({ showFlow: !s.showFlow })),
  togglePins: () => set((s) => ({ showPins: !s.showPins })),
  toggleAutoRotate: () => set((s) => ({ autoRotate: !s.autoRotate })),
  setSheetState: (sheetState) => set({ sheetState }),
  selectStage: (selectedStage) => set({ selectedStage, autoRotate: false }),
  triggerCameraReset: () => set((s) => ({ cameraResetSeq: s.cameraResetSeq + 1, selectedStage: null, autoRotate: false })),

  toggleMotor: (key) =>
    set((s) => {
      if (s.emergencyStop) return s;
      const motors = { ...s.motors, [key]: !s.motors[key] };
      return {
        motors,
        telemetry: evaluateMillState(s.params, motors, s.emergencyStop),
      };
    }),

  startAllMotors: () =>
    set((s) => {
      if (s.emergencyStop) return s;
      const motors = { ...DEFAULT_MOTORS };
      return {
        motors,
        telemetry: evaluateMillState(s.params, motors, false),
      };
    }),

  stopAllMotors: () =>
    set((s) => {
      const motors = { ...ALL_OFF_MOTORS };
      return {
        motors,
        telemetry: evaluateMillState(s.params, motors, s.emergencyStop),
      };
    }),

  toggleEmergencyStop: () =>
    set((s) => {
      const emergencyStop = !s.emergencyStop;
      const motors = emergencyStop ? { ...ALL_OFF_MOTORS } : s.motors;
      return {
        emergencyStop,
        motors,
        telemetry: evaluateMillState(s.params, motors, emergencyStop),
      };
    }),

  updateParams: (partial) =>
    set((s) => {
      const params = { ...s.params, ...partial };
      return {
        params,
        telemetry: evaluateMillState(params, s.motors, s.emergencyStop),
      };
    }),

  startLesson: (id, setup) =>
    set((s) => {
      const motors = setup?.motors ? { ...s.motors, ...setup.motors } : s.motors;
      const emergencyStop = setup?.emergencyStop ?? false;
      const params = setup?.params ? { ...s.params, ...setup.params } : s.params;
      const viewStyle = setup?.viewStyle ?? s.viewStyle;
      return {
        activeLessonId: id,
        activeStepIndex: 0,
        motors,
        emergencyStop,
        params,
        viewStyle,
        showFlow: true,
        sheetState: 'half',
        telemetry: evaluateMillState(params, motors, emergencyStop),
      };
    }),

  exitLesson: () => set({ activeLessonId: null, activeStepIndex: 0 }),
  setActiveStepIndex: (activeStepIndex) => set({ activeStepIndex }),

  markLessonComplete: (id) => {
    const s = get();
    if (s.completedLessons.includes(id)) return;
    const completedLessons = [...s.completedLessons, id];
    set({ completedLessons });
    savePersisted({
      locale: s.locale,
      completedLessons,
      bestQuizScore: s.bestQuizScore,
      checkedItems: s.checkedItems,
    });
  },

  setQuizPickHandler: (quizWaitingForPick, onQuizPick) =>
    set({ quizWaitingForPick, onQuizPick }),

  recordQuizScore: (score) => {
    const s = get();
    const bestQuizScore =
      s.bestQuizScore === null ? score : Math.max(s.bestQuizScore, score);
    set({ bestQuizScore });
    savePersisted({
      locale: s.locale,
      completedLessons: s.completedLessons,
      bestQuizScore,
      checkedItems: s.checkedItems,
    });
  },

  toggleChecklistItem: (id) => {
    const s = get();
    const checkedItems = { ...s.checkedItems, [id]: !s.checkedItems[id] };
    set({ checkedItems });
    savePersisted({
      locale: s.locale,
      completedLessons: s.completedLessons,
      bestQuizScore: s.bestQuizScore,
      checkedItems,
    });
  },

  resetChecklist: () => {
    const s = get();
    set({ checkedItems: {} });
    savePersisted({
      locale: s.locale,
      completedLessons: s.completedLessons,
      bestQuizScore: s.bestQuizScore,
      checkedItems: {},
    });
  },
}));
