import { useEffect, useMemo, useState } from "react";
import { MoonHistory } from "./components/MoonHistory";
import { OrbitalRing } from "./components/OrbitalRing";
import { WaveChart } from "./components/WaveChart";
import {
  feelingResponses,
  partnerCareIdeas,
  phaseGuides,
  pregnancyChecklist,
  symptomCatalog
} from "./data/content";
import { defaultData } from "./data/demo";
import {
  getAverageCycleLength,
  getCycleMetrics,
  getCycleVariance,
  getDoctorSummary,
  getPregnancyMetrics
} from "./lib/cycle";
import {
  diffInDays,
  formatCompactDate,
  formatDate,
  formatFullDate,
  parseISODate,
  startOfDay,
  toISODate
} from "./lib/dates";
import type { AppData, AppSection, FeelingKey, Reminder, SymptomKey } from "./types";

const STORAGE_KEY = "women-care-data-v1";

const sections: Array<{ id: AppSection; label: string }> = [
  { id: "today", label: "Today" },
  { id: "history", label: "Cycle Log" },
  { id: "insights", label: "Insights" },
  { id: "pregnancy", label: "Pregnancy" },
  { id: "companion", label: "Companion" },
  { id: "settings", label: "Settings" }
];

function loadData(): AppData {
  if (typeof window === "undefined") {
    return defaultData;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? ({ ...defaultData, ...JSON.parse(raw) } as AppData) : defaultData;
  } catch {
    return defaultData;
  }
}

function saveTextFile(filename: string, content: string, mimeType = "text/plain") {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function buildPartnerBrief(data: AppData) {
  const metrics = getCycleMetrics(data);
  const pregnancy = getPregnancyMetrics(data);
  const phaseSupport = phaseGuides[metrics.phase].support;
  return [
    `${data.profileName}'s brief for today`,
    `Phase: ${metrics.phase}, cycle day ${metrics.cycleDay}`,
    `Insight: ${metrics.insight}`,
    `Best support move: ${phaseSupport}`,
    `Pregnancy mode snapshot: ${pregnancy.gestationWeeks}w ${pregnancy.weekDayRemainder}d`,
    `Today's reminder: bring practical relief before asking for explanations.`
  ].join("\n");
}

function getReminderDate(reminder: Reminder, data: AppData) {
  const today = startOfDay(new Date());
  const metrics = getCycleMetrics(data);

  if (reminder.type === "period") {
    return formatCompactDate(new Date(metrics.nextPeriodStart.getTime() + reminder.offsetDays * 86400000));
  }

  if (reminder.type === "ovulation") {
    return formatCompactDate(new Date(metrics.ovulationDate.getTime() + reminder.offsetDays * 86400000));
  }

  if (reminder.type === "appointment") {
    const upcoming = data.pregnancyProfile.appointments
      .filter((appointment) => appointment.status === "upcoming")
      .sort((left, right) => left.date.localeCompare(right.date))[0];
    return upcoming ? formatCompactDate(parseISODate(upcoming.date)) : "No appointment";
  }

  return formatCompactDate(today);
}

function getTopSymptom(data: AppData) {
  const counts = new Map<SymptomKey, number>();
  for (const log of data.symptomLogs) {
    for (const symptom of log.symptoms) {
      counts.set(symptom, (counts.get(symptom) ?? 0) + 1);
    }
  }

  const [entry] = [...counts.entries()].sort((left, right) => right[1] - left[1]);
  return entry ? symptomCatalog.find((item) => item.key === entry[0])?.label ?? "None yet" : "None yet";
}

function App() {
  const [data, setData] = useState<AppData>(loadData);
  const [section, setSection] = useState<AppSection>("today");
  const [selectedFeeling, setSelectedFeeling] = useState<FeelingKey>("cramps");
  const [copied, setCopied] = useState(false);

  const cycleMetrics = useMemo(() => getCycleMetrics(data), [data]);
  const pregnancyMetrics = useMemo(() => getPregnancyMetrics(data), [data]);
  const [selectedDay, setSelectedDay] = useState(cycleMetrics.cycleDay);
  const [selectedCycleId, setSelectedCycleId] = useState(
    data.cycleHistory[data.cycleHistory.length - 1]?.id ?? ""
  );

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    setSelectedDay(cycleMetrics.cycleDay);
  }, [cycleMetrics.cycleDay]);

  useEffect(() => {
    if (!data.cycleHistory.find((cycle) => cycle.id === selectedCycleId)) {
      setSelectedCycleId(data.cycleHistory[data.cycleHistory.length - 1]?.id ?? "");
    }
  }, [data.cycleHistory, selectedCycleId]);

  const latestLog = useMemo(
    () => [...data.symptomLogs].sort((left, right) => right.date.localeCompare(left.date))[0],
    [data.symptomLogs]
  );

  const averageEnergy = useMemo(() => {
    if (!data.symptomLogs.length) {
      return 0;
    }
    return (
      data.symptomLogs.reduce((total, log) => total + log.energy, 0) / data.symptomLogs.length
    ).toFixed(1);
  }, [data.symptomLogs]);

  const averageSleep = useMemo(() => {
    if (!data.symptomLogs.length) {
      return 0;
    }
    return (
      data.symptomLogs.reduce((total, log) => total + log.sleepHours, 0) / data.symptomLogs.length
    ).toFixed(1);
  }, [data.symptomLogs]);

  const selectedCycle =
    data.cycleHistory.find((cycle) => cycle.id === selectedCycleId) ??
    data.cycleHistory[data.cycleHistory.length - 1];

  const postpartumDays = diffInDays(new Date(), parseISODate(data.postpartumProfile.birthDate));
  const activeFeeling = feelingResponses[selectedFeeling];
  const todayISO = toISODate(new Date());
  const phaseGuide = phaseGuides[cycleMetrics.phase];

  function updateTodaySymptom(symptom: SymptomKey) {
    setData((current) => {
      const existing = current.symptomLogs.find((log) => log.date === todayISO);
      if (!existing) {
        return {
          ...current,
          symptomLogs: [
            ...current.symptomLogs,
            {
              date: todayISO,
              symptoms: [symptom],
              flow: cycleMetrics.phase === "Menstruation" ? "medium" : "none",
              mood: "steady",
              energy: 6,
              painLevel: symptom === "cramps" ? 4 : 2,
              sleepHours: 7.5,
              hydrationGlasses: 6,
              libido: 5,
              temperature: 36.7,
              discharge: "creamy",
              notes: "",
              tags: ["quick-log"]
            }
          ]
        };
      }

      return {
        ...current,
        symptomLogs: current.symptomLogs.map((log) =>
          log.date !== todayISO
            ? log
            : {
                ...log,
                symptoms: log.symptoms.includes(symptom)
                  ? log.symptoms.filter((item) => item !== symptom)
                  : [...log.symptoms, symptom]
              }
        )
      };
    });
  }

  function copyPartnerBrief() {
    navigator.clipboard.writeText(buildPartnerBrief(data)).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    });
  }

  function triggerTestNotification() {
    if (!("Notification" in window)) {
      return;
    }

    Notification.requestPermission().then((permission) => {
      if (permission === "granted") {
        new Notification("Women Care", {
          body: `You are in ${cycleMetrics.phase.toLowerCase()} right now. ${cycleMetrics.insight}`,
          icon: "/icon.svg"
        });
      }
    });
  }

  return (
    <div className="app-shell">
      <div className="noise-layer" />
      <div className="nebula-layer" />

      <header className="topbar">
        <div>
          <span className="brand-mark">Women Care</span>
          <p className="brand-copy">A living observatory for cycles, fertility, pregnancy, and recovery.</p>
        </div>

        <div className="mode-switch">
          {(["cycle", "pregnancy", "postpartum"] as const).map((mode) => (
            <button
              type="button"
              key={mode}
              className={data.mode === mode ? "mode-pill is-active" : "mode-pill"}
              onClick={() => setData((current) => ({ ...current, mode }))}
            >
              {mode}
            </button>
          ))}
        </div>
      </header>

      <nav className="section-nav" aria-label="Primary">
        {sections.map((item) => (
          <button
            type="button"
            key={item.id}
            className={section === item.id ? "nav-pill is-active" : "nav-pill"}
            onClick={() => setSection(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <main className="content-grid">
        {section === "today" ? (
          <>
            <section className="panel hero-panel iris-enter">
              <div className="hero-copy">
                <span className="eyebrow">{formatFullDate(new Date())}</span>
                <h1>{cycleMetrics.phase}</h1>
                <p className="lead">{cycleMetrics.insight}</p>
                <div className="stat-row">
                  <div className="stat-pill">
                    <span>Cycle day</span>
                    <strong>{cycleMetrics.cycleDay}</strong>
                  </div>
                  <div className="stat-pill">
                    <span>Next bleed</span>
                    <strong>{cycleMetrics.daysUntilNextPeriod}d</strong>
                  </div>
                  <div className="stat-pill">
                    <span>Ovulation</span>
                    <strong>{Math.abs(cycleMetrics.daysUntilOvulation)}d</strong>
                  </div>
                </div>

                <div className="quick-log">
                  {symptomCatalog.slice(0, 6).map((symptom) => {
                    const active = latestLog?.date === todayISO && latestLog.symptoms.includes(symptom.key);
                    return (
                      <button
                        type="button"
                        key={symptom.key}
                        className={active ? "rune-button is-active" : "rune-button"}
                        onClick={() => updateTodaySymptom(symptom.key)}
                      >
                        <span>{symptom.short}</span>
                        <small>{symptom.label}</small>
                      </button>
                    );
                  })}
                </div>
              </div>

              <OrbitalRing metrics={cycleMetrics} selectedDay={selectedDay} onSelectDay={setSelectedDay} />
            </section>

            <section className="panel split-panel iris-enter">
              <div className="stack">
                <div className="card-block">
                  <span className="eyebrow">Cycle forecast</span>
                  <h3>{cycleMetrics.energyForecast}</h3>
                  <p>{phaseGuide.support}</p>
                </div>
                <div className="card-grid two-up">
                  <article className="micro-card">
                    <span>Fertile window</span>
                    <strong>
                      {formatDate(cycleMetrics.fertileWindowStart)} to {formatDate(cycleMetrics.fertileWindowEnd)}
                    </strong>
                  </article>
                  <article className="micro-card">
                    <span>Prediction confidence</span>
                    <strong>{Math.max(82 - Math.round(getCycleVariance(data) * 6), 61)}%</strong>
                  </article>
                </div>
              </div>

              <div className="stack">
                <div className="card-block">
                  <span className="eyebrow">Lifestyle recommendations</span>
                  <ul className="support-list">
                    {phaseGuide.lifestyle.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="card-block">
                  <span className="eyebrow">Nutrition + movement</span>
                  <p>{phaseGuide.movement}</p>
                  <ul className="support-list compact">
                    {phaseGuide.nutrition.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            <section className="panel split-panel iris-enter">
              <div className="card-block">
                <span className="eyebrow">I feel...</span>
                <div className="feeling-grid">
                  {(Object.keys(feelingResponses) as FeelingKey[]).map((feeling) => (
                    <button
                      type="button"
                      key={feeling}
                      className={selectedFeeling === feeling ? "feeling-pill is-active" : "feeling-pill"}
                      onClick={() => setSelectedFeeling(feeling)}
                    >
                      {feelingResponses[feeling].label}
                    </button>
                  ))}
                </div>
                <h3>{activeFeeling.label}</h3>
                <p>{activeFeeling.description}</p>
              </div>

              <div className="card-grid two-up">
                <article className="micro-card">
                  <span>For her</span>
                  <ul className="support-list compact">
                    {activeFeeling.forYou.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </article>
                <article className="micro-card">
                  <span>For partner</span>
                  <ul className="support-list compact">
                    {activeFeeling.forPartner.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </article>
              </div>
            </section>
          </>
        ) : null}

        {section === "history" ? (
          <section className="panel split-panel iris-enter">
            <div className="stack">
              <span className="eyebrow">Cycle history</span>
              <h2>Moon archive</h2>
              <MoonHistory cycles={[...data.cycleHistory].reverse()} selectedId={selectedCycleId} onSelect={setSelectedCycleId} />
            </div>

            <div className="stack">
              <div className="card-block">
                <span className="eyebrow">Selected cycle</span>
                <h3>
                  {formatDate(parseISODate(selectedCycle.startDate), { month: "long", day: "numeric" })}
                </h3>
                <div
                  className="history-ring"
                  style={{
                    background: `conic-gradient(#C5531A 0 ${(selectedCycle.periodLength / selectedCycle.cycleLength) * 100}%, #3ECFB2 ${(selectedCycle.periodLength / selectedCycle.cycleLength) * 100}% ${((selectedCycle.cycleLength - data.cycleSettings.lutealLength - 1) / selectedCycle.cycleLength) * 100}%, #F2A65A ${((selectedCycle.cycleLength - data.cycleSettings.lutealLength - 1) / selectedCycle.cycleLength) * 100}% ${((selectedCycle.cycleLength - data.cycleSettings.lutealLength + 2) / selectedCycle.cycleLength) * 100}%, #7D5F8C ${((selectedCycle.cycleLength - data.cycleSettings.lutealLength + 2) / selectedCycle.cycleLength) * 100}% 100%)`
                  }}
                >
                  <div>
                    <strong>{selectedCycle.cycleLength}d</strong>
                    <span>Cycle span</span>
                  </div>
                </div>
              </div>
              <div className="card-grid two-up">
                <article className="micro-card">
                  <span>Intensity</span>
                  <strong>{selectedCycle.intensity}/10</strong>
                </article>
                <article className="micro-card">
                  <span>Top symptoms</span>
                  <strong>{selectedCycle.symptoms.map((item) => item.replace("-", " ")).join(", ")}</strong>
                </article>
              </div>
              <div className="card-block">
                <span className="eyebrow">Cycle note</span>
                <p>{selectedCycle.notes}</p>
              </div>
            </div>
          </section>
        ) : null}

        {section === "insights" ? (
          <>
            <section className="panel card-grid three-up iris-enter">
              <WaveChart values={data.cycleHistory.map((cycle) => cycle.cycleLength)} label="Cycle length" unit="d" color="#3ECFB2" />
              <WaveChart values={data.symptomLogs.map((log) => log.energy)} label="Energy" unit="/10" color="#F2A65A" />
              <WaveChart values={data.symptomLogs.map((log) => log.painLevel)} label="Pain" unit="/10" color="#C5531A" />
            </section>

            <section className="panel split-panel iris-enter">
              <div className="card-grid two-up">
                <article className="micro-card">
                  <span>Average cycle</span>
                  <strong>{getAverageCycleLength(data)} days</strong>
                </article>
                <article className="micro-card">
                  <span>Variance</span>
                  <strong>{getCycleVariance(data)} days</strong>
                </article>
                <article className="micro-card">
                  <span>Average energy</span>
                  <strong>{averageEnergy}/10</strong>
                </article>
                <article className="micro-card">
                  <span>Average sleep</span>
                  <strong>{averageSleep}h</strong>
                </article>
              </div>

              <div className="stack">
                <div className="card-block">
                  <span className="eyebrow">Care Lens</span>
                  <h3>{getTopSymptom(data)} appears most often</h3>
                  <p>
                    {getCycleVariance(data) > 2.5
                      ? "Your cycles are varying enough that a clinician-ready export could be useful if symptoms are bothering you."
                      : "Your recent cycle lengths are relatively steady, which makes prediction more dependable."}
                  </p>
                </div>
                <div className="card-block">
                  <span className="eyebrow">Wearable integrations</span>
                  <div className="wearable-list">
                    {data.wearableIntegrations.map((wearable) => (
                      <button
                        type="button"
                        key={wearable.id}
                        className="wearable-card"
                        onClick={() =>
                          setData((current) => ({
                            ...current,
                            wearableIntegrations: current.wearableIntegrations.map((item) =>
                              item.id !== wearable.id
                                ? item
                                : {
                                    ...item,
                                    status:
                                      item.status === "connected"
                                        ? "ready"
                                        : item.status === "ready"
                                          ? "connected"
                                          : "ready",
                                    lastSync: item.status === "connected" ? "Paused" : "Just now"
                                  }
                            )
                          }))
                        }
                      >
                        <strong>{wearable.name}</strong>
                        <span>{wearable.metric}</span>
                        <em>{wearable.status}</em>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </>
        ) : null}
        {section === "pregnancy" ? (
          <>
            <section className="panel hero-panel iris-enter">
              <div className="hero-copy">
                <span className="eyebrow">Pregnancy observatory</span>
                <h1>
                  {pregnancyMetrics.gestationWeeks}w {pregnancyMetrics.weekDayRemainder}d
                </h1>
                <p className="lead">{pregnancyMetrics.phaseLabel}</p>
                <div className="progress-bar">
                  <span style={{ width: `${pregnancyMetrics.progress * 100}%` }} />
                </div>
                <div className="stat-row">
                  <div className="stat-pill">
                    <span>Due date</span>
                    <strong>{formatDate(parseISODate(data.pregnancyProfile.dueDate), { month: "long", day: "numeric" })}</strong>
                  </div>
                  <div className="stat-pill">
                    <span>Days remaining</span>
                    <strong>{pregnancyMetrics.daysUntilDueDate}</strong>
                  </div>
                  <div className="stat-pill">
                    <span>Baby nickname</span>
                    <strong>{data.pregnancyProfile.babyNickname}</strong>
                  </div>
                </div>
              </div>

              <div className="stack">
                <div className="card-block">
                  <span className="eyebrow">Body focus</span>
                  <p>{pregnancyMetrics.bodyFocus}</p>
                </div>
                <div className="card-block">
                  <span className="eyebrow">Baby focus</span>
                  <p>{pregnancyMetrics.babyFocus}</p>
                </div>
              </div>
            </section>

            <section className="panel split-panel iris-enter">
              <div className="card-block">
                <span className="eyebrow">Care checklist</span>
                <ul className="support-list">
                  {pregnancyChecklist.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="stack">
                <div className="card-block">
                  <span className="eyebrow">Appointments</span>
                  <div className="appointment-list">
                    {data.pregnancyProfile.appointments.map((appointment) => (
                      <article key={`${appointment.date}-${appointment.title}`} className="appointment-card">
                        <strong>{appointment.title}</strong>
                        <span>{formatDate(parseISODate(appointment.date), { month: "long", day: "numeric" })}</span>
                        <em>{appointment.status}</em>
                      </article>
                    ))}
                  </div>
                </div>
                <div className="card-block">
                  <span className="eyebrow">Postpartum preview</span>
                  <p>
                    {postpartumDays} days since birth. Focus areas: {data.postpartumProfile.recoveryFocus.join(", ")}.
                  </p>
                  <p>{data.postpartumProfile.moodCheck}</p>
                </div>
              </div>
            </section>
          </>
        ) : null}

        {section === "companion" ? (
          <section className="panel split-panel iris-enter">
            <div className="stack">
              <div className="card-block">
                <span className="eyebrow">Partner support</span>
                <h2>How {data.partnerName} can help today</h2>
                <p>{phaseGuide.support}</p>
                <ul className="support-list">
                  {partnerCareIdeas.map((idea) => (
                    <li key={idea}>{idea}</li>
                  ))}
                </ul>
              </div>
              <div className="card-grid two-up">
                <article className="micro-card">
                  <span>Cycle context</span>
                  <strong>{cycleMetrics.phase}</strong>
                </article>
                <article className="micro-card">
                  <span>Best check-in</span>
                  <strong>Comfort, help, or quiet?</strong>
                </article>
              </div>
            </div>

            <div className="stack">
              <div className="card-block">
                <span className="eyebrow">Shareable brief</span>
                <pre className="share-brief">{buildPartnerBrief(data)}</pre>
                <button type="button" className="action-button" onClick={copyPartnerBrief}>
                  {copied ? "Copied" : "Copy partner brief"}
                </button>
              </div>
              <div className="card-block">
                <span className="eyebrow">Universal care script</span>
                <p>
                  "I believe you. I can take something off your plate. Tell me whether you want relief, food,
                  or quiet first."
                </p>
              </div>
            </div>
          </section>
        ) : null}

        {section === "settings" ? (
          <section className="panel settings-panel iris-enter">
            <div className="settings-columns">
              <div className="stack">
                <div className="card-block">
                  <span className="eyebrow">Profile</span>
                  <label className="field">
                    <span>Name</span>
                    <input
                      value={data.profileName}
                      onChange={(event) => setData((current) => ({ ...current, profileName: event.target.value }))}
                    />
                  </label>
                  <label className="field">
                    <span>Partner</span>
                    <input
                      value={data.partnerName}
                      onChange={(event) => setData((current) => ({ ...current, partnerName: event.target.value }))}
                    />
                  </label>
                  <label className="field">
                    <span>Language</span>
                    <select
                      value={data.language}
                      onChange={(event) => setData((current) => ({ ...current, language: event.target.value }))}
                    >
                      <option>English</option>
                      <option>French</option>
                      <option>Arabic</option>
                    </select>
                  </label>
                </div>

                <div className="card-block">
                  <span className="eyebrow">Cycle model</span>
                  <div className="field-grid">
                    <label className="field">
                      <span>Last period start</span>
                      <input
                        type="date"
                        value={data.cycleSettings.lastPeriodStart}
                        onChange={(event) =>
                          setData((current) => ({
                            ...current,
                            cycleSettings: { ...current.cycleSettings, lastPeriodStart: event.target.value }
                          }))
                        }
                      />
                    </label>
                    <label className="field">
                      <span>Cycle length</span>
                      <input
                        type="number"
                        value={data.cycleSettings.cycleLength}
                        onChange={(event) =>
                          setData((current) => ({
                            ...current,
                            cycleSettings: {
                              ...current.cycleSettings,
                              cycleLength: Number(event.target.value)
                            }
                          }))
                        }
                      />
                    </label>
                    <label className="field">
                      <span>Period length</span>
                      <input
                        type="number"
                        value={data.cycleSettings.periodLength}
                        onChange={(event) =>
                          setData((current) => ({
                            ...current,
                            cycleSettings: {
                              ...current.cycleSettings,
                              periodLength: Number(event.target.value)
                            }
                          }))
                        }
                      />
                    </label>
                    <label className="field">
                      <span>Luteal length</span>
                      <input
                        type="number"
                        value={data.cycleSettings.lutealLength}
                        onChange={(event) =>
                          setData((current) => ({
                            ...current,
                            cycleSettings: {
                              ...current.cycleSettings,
                              lutealLength: Number(event.target.value)
                            }
                          }))
                        }
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="stack">
                <div className="card-block">
                  <span className="eyebrow">Reminders</span>
                  <div className="reminder-list">
                    {data.reminders.map((reminder) => (
                      <label key={reminder.id} className="reminder-card">
                        <div>
                          <strong>{reminder.label}</strong>
                          <span>
                            {reminder.time} | next {getReminderDate(reminder, data)}
                          </span>
                        </div>
                        <input
                          type="checkbox"
                          checked={reminder.enabled}
                          onChange={() =>
                            setData((current) => ({
                              ...current,
                              reminders: current.reminders.map((item) =>
                                item.id === reminder.id ? { ...item, enabled: !item.enabled } : item
                              )
                            }))
                          }
                        />
                      </label>
                    ))}
                  </div>
                  <button type="button" className="action-button ghost" onClick={triggerTestNotification}>
                    Test browser reminder
                  </button>
                </div>

                <div className="card-block">
                  <span className="eyebrow">Privacy + exports</span>
                  <label className="toggle-row">
                    <span>App lock</span>
                    <input
                      type="checkbox"
                      checked={data.privacy.locked}
                      onChange={() =>
                        setData((current) => ({
                          ...current,
                          privacy: { ...current.privacy, locked: !current.privacy.locked }
                        }))
                      }
                    />
                  </label>
                  <label className="toggle-row">
                    <span>Biometric ready</span>
                    <input
                      type="checkbox"
                      checked={data.privacy.biometric}
                      onChange={() =>
                        setData((current) => ({
                          ...current,
                          privacy: { ...current.privacy, biometric: !current.privacy.biometric }
                        }))
                      }
                    />
                  </label>
                  <label className="toggle-row">
                    <span>Discreet notifications</span>
                    <input
                      type="checkbox"
                      checked={data.privacy.discreetNotifications}
                      onChange={() =>
                        setData((current) => ({
                          ...current,
                          privacy: {
                            ...current.privacy,
                            discreetNotifications: !current.privacy.discreetNotifications
                          }
                        }))
                      }
                    />
                  </label>
                  <div className="button-row">
                    <button
                      type="button"
                      className="action-button"
                      onClick={() => saveTextFile("women-care-summary.txt", getDoctorSummary(data))}
                    >
                      Export doctor summary
                    </button>
                    <button
                      type="button"
                      className="action-button ghost"
                      onClick={() => saveTextFile("women-care-data.json", JSON.stringify(data, null, 2), "application/json")}
                    >
                      Export data snapshot
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        ) : null}
      </main>
    </div>
  );
}

export default App;
