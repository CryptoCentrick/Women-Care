import { addDays, startOfDay, subDays, toISODate } from "../lib/dates";
import type { AppData, CycleRecord, SymptomLog } from "../types";

const today = startOfDay(new Date());
const anchorStart = subDays(today, 12);
const cycleLengths = [30, 29, 31, 28, 30, 29];
const periodLengths = [5, 5, 6, 5, 5, 4];
const intensity = [7, 6, 8, 5, 6, 7];

function buildHistory(): CycleRecord[] {
  const starts: Date[] = [];
  let cursor = anchorStart;

  for (let index = cycleLengths.length - 1; index >= 0; index -= 1) {
    cursor = subDays(cursor, cycleLengths[index]);
    starts.unshift(cursor);
  }

  starts.push(anchorStart);

  return starts.slice(0, cycleLengths.length).map((start, index) => ({
    id: `cycle-${index + 1}`,
    startDate: toISODate(start),
    endDate: toISODate(addDays(start, cycleLengths[index] - 1)),
    cycleLength: cycleLengths[index],
    periodLength: periodLengths[index],
    intensity: intensity[index],
    symptoms:
      index % 2 === 0 ? ["cramps", "fatigue", "bloating"] : ["headache", "mood-swings", "cravings"],
    notes:
      index % 2 === 0
        ? "Needed more heat and sleep than usual."
        : "Energy recovered quickly after day six."
  }));
}

function buildLogs(): SymptomLog[] {
  return [
    {
      date: toISODate(subDays(today, 2)),
      symptoms: ["fatigue", "bloating"],
      flow: "none",
      mood: "steady",
      energy: 6,
      painLevel: 2,
      sleepHours: 7.5,
      hydrationGlasses: 6,
      libido: 6,
      temperature: 36.7,
      discharge: "creamy",
      notes: "Felt focused but wanted an earlier night.",
      tags: ["workout", "hydration"]
    },
    {
      date: toISODate(subDays(today, 1)),
      symptoms: ["fatigue", "cravings"],
      flow: "none",
      mood: "steady",
      energy: 7,
      painLevel: 1,
      sleepHours: 7.8,
      hydrationGlasses: 7,
      libido: 7,
      temperature: 36.8,
      discharge: "watery",
      notes: "Energy climbed in the afternoon.",
      tags: ["protein", "walk"]
    },
    {
      date: toISODate(today),
      symptoms: ["bloating"],
      flow: "none",
      mood: "high",
      energy: 8,
      painLevel: 1,
      sleepHours: 8,
      hydrationGlasses: 8,
      libido: 8,
      temperature: 36.7,
      discharge: "eggwhite",
      notes: "Clear, alert, and socially open.",
      tags: ["ovulation-signs"]
    }
  ];
}

export const defaultData: AppData = {
  profileName: "Amina",
  partnerName: "Noah",
  mode: "cycle",
  cycleSettings: {
    lastPeriodStart: toISODate(anchorStart),
    cycleLength: 29,
    periodLength: 5,
    lutealLength: 13,
    goal: "understand"
  },
  cycleHistory: buildHistory(),
  symptomLogs: buildLogs(),
  pregnancyProfile: {
    dueDate: toISODate(addDays(today, 211)),
    conceptionDate: toISODate(subDays(today, 55)),
    babyNickname: "Little Orbit",
    appointments: [
      {
        date: toISODate(addDays(today, 6)),
        title: "Prenatal checkup",
        type: "checkup",
        status: "upcoming"
      },
      {
        date: toISODate(addDays(today, 20)),
        title: "Anatomy scan consult",
        type: "scan",
        status: "upcoming"
      },
      {
        date: toISODate(subDays(today, 12)),
        title: "Baseline labs",
        type: "lab",
        status: "completed"
      }
    ],
    vitamins: ["Prenatal vitamin", "Iron", "Omega-3"],
    movementFocus: "Walking, mobility, and breath-led strength work"
  },
  postpartumProfile: {
    birthDate: toISODate(subDays(today, 34)),
    feedingMode: "combo",
    recoveryFocus: ["Pelvic floor care", "Hydration", "Sleep protection"],
    moodCheck: "Support feels good, but nights are still fractured."
  },
  reminders: [
    {
      id: "period-soon",
      label: "Period forecast",
      type: "period",
      enabled: true,
      time: "07:00",
      offsetDays: -2,
      cadence: "cycle"
    },
    {
      id: "ovulation-window",
      label: "Fertility window",
      type: "ovulation",
      enabled: true,
      time: "09:00",
      offsetDays: -1,
      cadence: "cycle"
    },
    {
      id: "hydration",
      label: "Hydration reset",
      type: "hydration",
      enabled: true,
      time: "14:00",
      offsetDays: 0,
      cadence: "daily"
    },
    {
      id: "prenatal",
      label: "Supplements",
      type: "supplement",
      enabled: true,
      time: "20:30",
      offsetDays: 0,
      cadence: "daily"
    }
  ],
  privacy: {
    locked: false,
    biometric: true,
    discreetNotifications: true
  },
  wearableIntegrations: [
    {
      id: "sleep",
      name: "Sleep Band",
      metric: "Sleep + resting heart rate",
      status: "connected",
      lastSync: "12 min ago"
    },
    {
      id: "temp",
      name: "Temp Patch",
      metric: "Night temperature trend",
      status: "ready",
      lastSync: "Not connected"
    },
    {
      id: "moves",
      name: "Move Track",
      metric: "Activity + recovery",
      status: "needs-permission",
      lastSync: "Permission needed"
    }
  ],
  language: "English"
};
