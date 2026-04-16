import { PHASE_COLORS, phaseGuides, pregnancyBands } from "../data/content";
import type {
  AppData,
  CycleMetrics,
  CyclePhase,
  CycleRecord,
  PregnancyMetrics,
  RingNode
} from "../types";
import {
  addDays,
  average,
  clamp,
  diffInDays,
  parseISODate,
  standardDeviation,
  startOfDay,
  toISODate
} from "./dates";

function sortCycles(cycles: CycleRecord[]): CycleRecord[] {
  return [...cycles].sort(
    (left, right) => parseISODate(left.startDate).getTime() - parseISODate(right.startDate).getTime()
  );
}

export function getAverageCycleLength(data: AppData): number {
  const values = data.cycleHistory.map((cycle) => cycle.cycleLength);
  return Math.round(average(values) || data.cycleSettings.cycleLength);
}

export function getCycleVariance(data: AppData): number {
  const values = data.cycleHistory.map((cycle) => cycle.cycleLength);
  return Number(standardDeviation(values).toFixed(1));
}

function getCycleStartDate(data: AppData, target: Date, estimatedCycleLength: number): Date {
  const cycles = sortCycles(data.cycleHistory);
  const knownStarts = cycles.map((cycle) => parseISODate(cycle.startDate));
  knownStarts.push(parseISODate(data.cycleSettings.lastPeriodStart));
  knownStarts.sort((left, right) => left.getTime() - right.getTime());

  let cycleStart = knownStarts[0];
  for (const start of knownStarts) {
    if (start.getTime() <= target.getTime()) {
      cycleStart = start;
    }
  }

  while (addDays(cycleStart, estimatedCycleLength).getTime() <= target.getTime()) {
    cycleStart = addDays(cycleStart, estimatedCycleLength);
  }

  while (cycleStart.getTime() > target.getTime()) {
    cycleStart = addDays(cycleStart, -estimatedCycleLength);
  }

  return cycleStart;
}

function resolvePhase(
  day: number,
  cycleLength: number,
  periodLength: number,
  lutealLength: number
): {
  phase: CyclePhase;
  menstruationEnd: number;
  ovulationStart: number;
  ovulationEnd: number;
  ovulationDay: number;
} {
  const menstruationEnd = clamp(periodLength, 3, Math.max(periodLength, cycleLength - 16));
  const ovulationDay = clamp(
    cycleLength - lutealLength,
    menstruationEnd + 2,
    Math.max(menstruationEnd + 2, cycleLength - 10)
  );
  const ovulationStart = clamp(ovulationDay - 1, menstruationEnd + 1, cycleLength);
  const ovulationEnd = clamp(ovulationDay + 1, ovulationStart, cycleLength);

  if (day <= menstruationEnd) {
    return { phase: "Menstruation", menstruationEnd, ovulationStart, ovulationEnd, ovulationDay };
  }

  if (day >= ovulationStart && day <= ovulationEnd) {
    return { phase: "Ovulation", menstruationEnd, ovulationStart, ovulationEnd, ovulationDay };
  }

  if (day < ovulationStart) {
    return { phase: "Follicular", menstruationEnd, ovulationStart, ovulationEnd, ovulationDay };
  }

  return { phase: "Luteal", menstruationEnd, ovulationStart, ovulationEnd, ovulationDay };
}

function getPhaseProgress(
  phase: CyclePhase,
  day: number,
  cycleLength: number,
  menstruationEnd: number,
  ovulationStart: number,
  ovulationEnd: number
): number {
  switch (phase) {
    case "Menstruation":
      return day / Math.max(1, menstruationEnd);
    case "Follicular":
      return (day - menstruationEnd) / Math.max(1, ovulationStart - menstruationEnd - 1);
    case "Ovulation":
      return (day - ovulationStart + 1) / Math.max(1, ovulationEnd - ovulationStart + 1);
    case "Luteal":
      return (day - ovulationEnd) / Math.max(1, cycleLength - ovulationEnd);
  }
}

function getCycleInsight(phase: CyclePhase, daysUntilOvulation: number, daysUntilNextPeriod: number) {
  if (phase === "Follicular" && daysUntilOvulation > 0) {
    return `Your energy is building. Peak fertility signals are likely in ${daysUntilOvulation} day${daysUntilOvulation === 1 ? "" : "s"}.`;
  }

  if (phase === "Ovulation") {
    return "This is your brightest fertility window. Hydration, body cues, and boundaries matter today.";
  }

  if (phase === "Luteal") {
    return `Your body is leaning toward steadier rhythms. Your next bleed is projected in ${daysUntilNextPeriod} day${daysUntilNextPeriod === 1 ? "" : "s"}.`;
  }

  return "This is a repair phase. Warmth, iron, and lower pressure can make the day easier.";
}

export function getCycleMetrics(data: AppData, targetDate = new Date()): CycleMetrics {
  const today = startOfDay(targetDate);
  const estimatedCycleLength = getAverageCycleLength(data);
  const cycleStart = getCycleStartDate(data, today, estimatedCycleLength);
  const cycleDay = clamp(diffInDays(today, cycleStart) + 1, 1, estimatedCycleLength);
  const { phase, menstruationEnd, ovulationStart, ovulationEnd, ovulationDay } = resolvePhase(
    cycleDay,
    estimatedCycleLength,
    data.cycleSettings.periodLength,
    data.cycleSettings.lutealLength
  );
  const ovulationDate = addDays(cycleStart, ovulationDay - 1);
  const nextPeriodStart = addDays(cycleStart, estimatedCycleLength);
  const fertileWindowStart = addDays(ovulationDate, -5);
  const fertileWindowEnd = addDays(ovulationDate, 1);
  const daysUntilOvulation = diffInDays(ovulationDate, today);
  const daysUntilNextPeriod = diffInDays(nextPeriodStart, today);
  const phaseProgress = clamp(
    getPhaseProgress(phase, cycleDay, estimatedCycleLength, menstruationEnd, ovulationStart, ovulationEnd),
    0,
    1
  );

  const nodes: RingNode[] = Array.from({ length: estimatedCycleLength }, (_, index) => {
    const day = index + 1;
    const resolved = resolvePhase(
      day,
      estimatedCycleLength,
      data.cycleSettings.periodLength,
      data.cycleSettings.lutealLength
    ).phase;
    const date = addDays(cycleStart, index);
    return {
      day,
      date: toISODate(date),
      phase: resolved,
      isCurrent: day === cycleDay,
      isLogged: data.symptomLogs.some((log) => log.date === toISODate(date))
    };
  });

  return {
    cycleDay,
    estimatedCycleLength,
    cycleProgress: cycleDay / estimatedCycleLength,
    phase,
    phaseProgress,
    cycleStart,
    nextPeriodStart,
    ovulationDate,
    fertileWindowStart,
    fertileWindowEnd,
    daysUntilNextPeriod,
    daysUntilOvulation,
    isFertileWindow:
      today.getTime() >= fertileWindowStart.getTime() && today.getTime() <= fertileWindowEnd.getTime(),
    nodes,
    segments: [
      {
        phase: "Menstruation",
        startDay: 1,
        endDay: menstruationEnd,
        color: PHASE_COLORS.Menstruation
      },
      {
        phase: "Follicular",
        startDay: menstruationEnd + 1,
        endDay: ovulationStart - 1,
        color: PHASE_COLORS.Follicular
      },
      {
        phase: "Ovulation",
        startDay: ovulationStart,
        endDay: ovulationEnd,
        color: PHASE_COLORS.Ovulation
      },
      {
        phase: "Luteal",
        startDay: ovulationEnd + 1,
        endDay: estimatedCycleLength,
        color: PHASE_COLORS.Luteal
      }
    ],
    insight: getCycleInsight(phase, daysUntilOvulation, daysUntilNextPeriod),
    energyForecast: phaseGuides[phase].tone
  };
}

export function getPregnancyMetrics(data: AppData, targetDate = new Date()): PregnancyMetrics {
  const today = startOfDay(targetDate);
  const conceptionDate = parseISODate(data.pregnancyProfile.conceptionDate);
  const dueDate = parseISODate(data.pregnancyProfile.dueDate);
  const gestationDays = Math.max(diffInDays(today, conceptionDate) + 14, 1);
  const gestationWeeks = Math.floor(gestationDays / 7);
  const weekDayRemainder = gestationDays % 7;
  const trimester = (gestationWeeks < 13 ? 1 : gestationWeeks < 28 ? 2 : 3) as 1 | 2 | 3;
  const matchedBand =
    pregnancyBands.find((band) => gestationWeeks >= band.minWeek && gestationWeeks <= band.maxWeek) ??
    pregnancyBands[pregnancyBands.length - 1];

  return {
    gestationDays,
    gestationWeeks,
    weekDayRemainder,
    trimester,
    daysUntilDueDate: diffInDays(dueDate, today),
    progress: clamp(gestationDays / 280, 0, 1),
    phaseLabel: matchedBand.phaseLabel,
    bodyFocus: matchedBand.bodyFocus,
    babyFocus: matchedBand.babyFocus
  };
}

export function getDoctorSummary(data: AppData): string {
  const metrics = getCycleMetrics(data);
  const pregnancy = getPregnancyMetrics(data);
  const latestLog = [...data.symptomLogs].sort((left, right) =>
    right.date.localeCompare(left.date)
  )[0];

  return [
    `Women Care summary for ${data.profileName}`,
    `Mode: ${data.mode}`,
    `Current phase: ${metrics.phase} (cycle day ${metrics.cycleDay})`,
    `Average cycle length: ${metrics.estimatedCycleLength} days`,
    `Cycle variability: ${getCycleVariance(data)} days`,
    `Next period estimate: ${toISODate(metrics.nextPeriodStart)}`,
    `Ovulation estimate: ${toISODate(metrics.ovulationDate)}`,
    `Latest log: ${latestLog ? `${latestLog.date} | flow ${latestLog.flow} | pain ${latestLog.painLevel}/10` : "No recent log"}`,
    `Pregnancy profile: ${pregnancy.gestationWeeks}w ${pregnancy.weekDayRemainder}d, due ${data.pregnancyProfile.dueDate}`,
    `Appointments: ${data.pregnancyProfile.appointments.map((appointment) => `${appointment.date} ${appointment.title}`).join("; ")}`
  ].join("\n");
}
