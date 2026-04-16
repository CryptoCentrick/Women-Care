export type AppSection =
  | "today"
  | "history"
  | "insights"
  | "pregnancy"
  | "companion"
  | "settings";

export type AppMode = "cycle" | "pregnancy" | "postpartum";
export type CyclePhase = "Menstruation" | "Follicular" | "Ovulation" | "Luteal";
export type CareGoal = "understand" | "conceive" | "avoid" | "pregnancy";
export type FlowLevel = "none" | "light" | "medium" | "heavy";
export type MoodLevel = "low" | "steady" | "high";
export type DischargeType = "dry" | "sticky" | "creamy" | "watery" | "eggwhite";

export type SymptomKey =
  | "cramps"
  | "fatigue"
  | "headache"
  | "bloating"
  | "nausea"
  | "mood-swings"
  | "low-back"
  | "breast-tenderness"
  | "insomnia"
  | "acne"
  | "anxiety"
  | "cravings";

export type FeelingKey =
  | "cramps"
  | "fatigued"
  | "anxious"
  | "bloated"
  | "nauseous"
  | "irritable"
  | "low-energy"
  | "headache";

export type ReminderType =
  | "period"
  | "ovulation"
  | "hydration"
  | "medication"
  | "appointment"
  | "supplement";

export interface CycleRecord {
  id: string;
  startDate: string;
  endDate: string;
  cycleLength: number;
  periodLength: number;
  intensity: number;
  symptoms: SymptomKey[];
  notes: string;
}

export interface SymptomLog {
  date: string;
  symptoms: SymptomKey[];
  flow: FlowLevel;
  mood: MoodLevel;
  energy: number;
  painLevel: number;
  sleepHours: number;
  hydrationGlasses: number;
  libido: number;
  temperature: number;
  discharge: DischargeType;
  notes: string;
  tags: string[];
}

export interface CycleSettings {
  lastPeriodStart: string;
  cycleLength: number;
  periodLength: number;
  lutealLength: number;
  goal: CareGoal;
}

export interface Appointment {
  date: string;
  title: string;
  type: "scan" | "checkup" | "lab";
  status: "upcoming" | "completed";
}

export interface PregnancyProfile {
  dueDate: string;
  conceptionDate: string;
  babyNickname: string;
  appointments: Appointment[];
  vitamins: string[];
  movementFocus: string;
}

export interface PostpartumProfile {
  birthDate: string;
  feedingMode: "breast" | "formula" | "combo";
  recoveryFocus: string[];
  moodCheck: string;
}

export interface Reminder {
  id: string;
  label: string;
  type: ReminderType;
  enabled: boolean;
  time: string;
  offsetDays: number;
  cadence: "daily" | "cycle" | "weekly";
}

export interface WearableIntegration {
  id: string;
  name: string;
  metric: string;
  status: "ready" | "connected" | "needs-permission";
  lastSync: string;
}

export interface PrivacySettings {
  locked: boolean;
  biometric: boolean;
  discreetNotifications: boolean;
}

export interface AppData {
  profileName: string;
  partnerName: string;
  mode: AppMode;
  cycleSettings: CycleSettings;
  cycleHistory: CycleRecord[];
  symptomLogs: SymptomLog[];
  pregnancyProfile: PregnancyProfile;
  postpartumProfile: PostpartumProfile;
  reminders: Reminder[];
  privacy: PrivacySettings;
  wearableIntegrations: WearableIntegration[];
  language: string;
}

export interface RingNode {
  day: number;
  date: string;
  phase: CyclePhase;
  isCurrent: boolean;
  isLogged: boolean;
}

export interface PhaseSegment {
  phase: CyclePhase;
  startDay: number;
  endDay: number;
  color: string;
}

export interface CycleMetrics {
  cycleDay: number;
  estimatedCycleLength: number;
  cycleProgress: number;
  phase: CyclePhase;
  phaseProgress: number;
  cycleStart: Date;
  nextPeriodStart: Date;
  ovulationDate: Date;
  fertileWindowStart: Date;
  fertileWindowEnd: Date;
  daysUntilNextPeriod: number;
  daysUntilOvulation: number;
  isFertileWindow: boolean;
  nodes: RingNode[];
  segments: PhaseSegment[];
  insight: string;
  energyForecast: string;
}

export interface PregnancyMetrics {
  gestationDays: number;
  gestationWeeks: number;
  weekDayRemainder: number;
  trimester: 1 | 2 | 3;
  daysUntilDueDate: number;
  progress: number;
  phaseLabel: string;
  bodyFocus: string;
  babyFocus: string;
}

export interface FeelingResponse {
  label: string;
  description: string;
  forYou: string[];
  forPartner: string[];
}
