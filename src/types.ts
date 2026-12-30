export type Locale = 'en' | 'si' | 'ta';

export type LocalizedText = {
  en: string;
  si: string;
  ta: string;
};

export type AppMode = 'explore' | 'simulate' | 'lessons' | 'quiz';

export type ViewStyle = 'solid' | 'cutaway' | 'exploded';

export type StageId =
  | 'intake'
  | 'cleaner'
  | 'husker'
  | 'separator'
  | 'whitener'
  | 'grader';

export type MotorKey =
  | 'fan'
  | 'destoner'
  | 'elevators'
  | 'husker'
  | 'separator'
  | 'whitener'
  | 'grader';

export type MotorStates = Record<MotorKey, boolean>;

export interface SimParams {
  paddyMoisturePct: number; // 10 - 20%
  rollerGapMm: number; // 0.5 - 1.5 mm
  feedGatePct: number; // 0 - 100%
  airSuctionPct: number; // 0 - 100%
  whitenerPressurePct: number; // 0 - 100%
}

export type AlertSeverity = 'ok' | 'warn' | 'error';

export interface SimAlert {
  id: string;
  severity: AlertSeverity;
  text: LocalizedText;
}

export interface SimTelemetry {
  isRunning: boolean;
  anyMotorOn: boolean;
  allCoreMotorsOn: boolean;
  throughputKgH: number;
  headRiceYieldPct: number;
  brokenRicePct: number;
  huskingRatePct: number;
  recircLoadPct: number;
  whiteningDegreePct: number;
  grainTempC: number;
  huskerAmps: number;
  whitenerAmps: number;
  totalAmps: number;
  totalKw: number;
  overloaded: boolean;
  clogged: boolean;
  startupViolation: boolean;
  alerts: SimAlert[];
}

export interface StageSpec {
  id: StageId;
  number: number;
  name: LocalizedText;
  shortName: LocalizedText;
  subModel: string;
  powerKw: number;
  rpmLabel: string;
  keyComponent: LocalizedText;
  role: LocalizedText;
  howItWorks: LocalizedText[];
  wearAndMaintenance: LocalizedText[];
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  pinPos: [number, number, number];
  explodeOffset: [number, number, number];
}

export interface LessonStep {
  id: string;
  title: LocalizedText;
  instruction: LocalizedText;
  hint: LocalizedText;
  focusStage: StageId | null;
  viewStyle?: ViewStyle;
  check: (ctx: {
    motors: MotorStates;
    emergencyStop: boolean;
    params: SimParams;
    telemetry: SimTelemetry;
    viewStyle: ViewStyle;
    selectedStage: StageId | null;
  }) => boolean;
}

export interface Lesson {
  id: string;
  category: 'sop' | 'fault';
  title: LocalizedText;
  subtitle: LocalizedText;
  durationMin: number;
  setup?: {
    motors?: Partial<MotorStates>;
    emergencyStop?: boolean;
    params?: Partial<SimParams>;
    viewStyle?: ViewStyle;
  };
  steps: LessonStep[];
}

export interface QuizQuestion {
  id: string;
  kind: '3d-pick' | 'mcq';
  prompt: LocalizedText;
  targetStage?: StageId;
  options?: LocalizedText[];
  correctIndex?: number;
  explanation: LocalizedText;
}

export interface ChecklistItem {
  id: string;
  group: 'prestart' | 'weekly';
  text: LocalizedText;
}
