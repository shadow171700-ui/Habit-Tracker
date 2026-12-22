import { useEffect, useRef, useState } from "react";
import AddHabitDialog from "./components/AddHabitDialog.jsx";
import BrandHeader from "./components/BrandHeader.jsx";
import DashboardHero from "./components/DashboardHero.jsx";
import HabitBoard from "./components/HabitBoard.jsx";
import HabitCalendar from "./components/HabitCalendar.jsx";
import Icon from "./components/Icon.jsx";
import MonthPicker from "./components/MonthPicker.jsx";
import ProgressStats from "./components/ProgressStats.jsx";
import { useHabitTracker } from "./hooks/useHabitTracker.js";
import {
  formatMonth,
  getDateKey,
  getMonthDays,
  getMonthKey,
} from "./utils/dates.js";
import "./App.css";

const NOTES_KEY = "habitual-day-notes";
const SETTINGS_KEY = "habitual-settings";
const SETTINGS_VERSION = 3;

function readStoredJson(key, fallback) {
  const saved = localStorage.getItem(key);
  if (!saved) return fallback;
  try {
    return JSON.parse(saved);
  } catch (error) {
    console.error(`Could not read ${key}:`, error);
    return fallback;
  }
}

function loadSettings() {
  const saved = readStoredJson(SETTINGS_KEY, null);
  const defaults = {
    theme: "blue",
    themeVersion: SETTINGS_VERSION,
    reminder: { enabled: false, time: "20:00" },
  };
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) return defaults;

  return {
    ...defaults,
    ...saved,
    theme: saved.themeVersion === SETTINGS_VERSION
      ? (["blue", "light", "sage", "dark"].includes(saved.theme) ? saved.theme : "blue")
      : "blue",
    themeVersion: SETTINGS_VERSION,
    reminder: { ...defaults.reminder, ...saved.reminder },
  };
}

function isValidBackup(data) {
  return data?.version === 1
    && data.months
    && typeof data.months === "object"
    && !Array.isArray(data.months)
    && Object.values(data.months).every((habits) =>
      Array.isArray(habits)
      && habits.every((habit) =>
        habit
        && typeof habit.id === "string"
        && typeof habit.name === "string"
        && Array.isArray(habit.completed)
        && habit.completed.every((date) => typeof date === "string"),
      ),
    )
    && data.notes
    && typeof data.notes === "object"
    && !Array.isArray(data.notes);
}

function getDateLabel(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

function App() {
  const today = new Date();
  const todayKey = getDateKey(today.getFullYear(), today.getMonth(), today.getDate());
  const [selectedMonth, setSelectedMonth] = useState(() => getMonthKey(today));
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);
  const [selectedHabitId, setSelectedHabitId] = useState("all");
  const [isAddingHabit, setIsAddingHabit] = useState(false);
  const [notes, setNotes] = useState(() => readStoredJson(NOTES_KEY, {}));
  const [settings, setSettings] = useState(loadSettings);
  const [feedback, setFeedback] = useState("");
  const importInput = useRef(null);
  const reminderSentDate = useRef("");
  const {
    habits,
    allMonths,
    toggleCompletion,
    addHabit,
    removeHabit,
    replaceMonths,
  } = useHabitTracker(selectedMonth);

  const [year, month] = selectedMonth.split("-").map(Number);
  const monthIndex = month - 1;
  const monthDate = new Date(year, monthIndex, 1);
  const monthLabel = formatMonth(monthDate);
  const days = getMonthDays(year, monthIndex);
  const isCurrentMonth = selectedMonth === getMonthKey(today);
  const visibleHabits = selectedHabitId === "all"
    ? habits
    : habits.filter((habit) => habit.id === selectedHabitId);
  const selectedDateHabits = visibleHabits;
  const completedOnSelectedDate = selectedDateHabits.filter(
    (habit) => habit.completed?.includes(selectedDateKey),
  ).length;
  const selectedDateLabel = getDateLabel(selectedDateKey);
  const completedThisMonth = habits.reduce(
    (total, habit) => total + (habit.completed?.filter((date) => date.startsWith(`${selectedMonth}-`)).length ?? 0),
    0,
  );
  const completedToday = isCurrentMonth
    ? habits.filter((habit) => habit.completed?.includes(todayKey)).length
    : 0;
  const monthlyTarget = habits.length * days.length;
  const monthlyProgress = monthlyTarget
    ? Math.round((completedThisMonth / monthlyTarget) * 100)
    : 0;

  let streak = 0;
  if (visibleHabits.length) {
    const streakDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (!visibleHabits.every((habit) => habit.completed?.includes(todayKey))) {
      streakDate.setDate(streakDate.getDate() - 1);
    }
    for (let offset = 0; offset < 366; offset += 1) {
      const key = getDateKey(streakDate.getFullYear(), streakDate.getMonth(), streakDate.getDate());
      if (!visibleHabits.every((habit) => habit.completed?.includes(key))) break;
      streak += 1;
      streakDate.setDate(streakDate.getDate() - 1);
    }
  }

  useEffect(() => {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    document.documentElement.dataset.theme = settings.theme ?? "light";
  }, [settings]);

  useEffect(() => {
    const reminder = settings.reminder;
    if (!reminder?.enabled || !("Notification" in window) || Notification.permission !== "granted") return undefined;
    const interval = window.setInterval(() => {
      const now = new Date();
      const dateKey = getDateKey(now.getFullYear(), now.getMonth(), now.getDate());
      const [hour, minute] = reminder.time.split(":").map(Number);
      if (now.getHours() === hour && now.getMinutes() === minute && reminderSentDate.current !== dateKey) {
        new Notification("Habitual reminder", {
          body: "Take a moment to check in with your habits today.",
        });
        reminderSentDate.current = dateKey;
      }
    }, 30000);
    return () => window.clearInterval(interval);
  }, [settings.reminder]);

  function selectMonth(date) {
    setSelectedMonth(getMonthKey(date));
    setSelectedDateKey(getDateKey(date.getFullYear(), date.getMonth(), 1));
  }

  function changeMonth(offset) {
    selectMonth(new Date(year, monthIndex + offset, 1));
  }

  function selectDate(dateKey) {
    setSelectedDateKey(dateKey);
    if (dateKey.slice(0, 7) !== selectedMonth) setSelectedMonth(dateKey.slice(0, 7));
  }

  function handleAddHabit(habit) {
    addHabit(habit);
    setIsAddingHabit(false);
    setFeedback("Habit added.");
  }

  function handleRemoveHabit(habit) {
    if (!window.confirm(`Remove "${habit.name}" from ${monthLabel}? Its saved check-ins for this month will also be removed.`)) return;
    removeHabit(habit.id);
    if (selectedHabitId === habit.id) setSelectedHabitId("all");
    setFeedback("Habit removed from this month.");
  }

  function updateReminder(update) {
    setSettings((current) => ({
      ...current,
      reminder: { ...current.reminder, ...update },
    }));
  }

  async function enableReminder(event) {
    if (!event.target.checked) {
      updateReminder({ enabled: false });
      return;
    }
    if (!("Notification" in window)) {
      setFeedback("This browser does not support desktop notifications.");
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      setFeedback("Notification permission was not granted. Reminder is still off.");
      return;
    }
    updateReminder({ enabled: true });
    setFeedback("Daily reminder enabled while this page is open.");
  }

  function downloadBackup() {
    const backup = {
      version: 1,
      exportedAt: new Date().toISOString(),
      months: allMonths,
      notes,
      settings,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `habitual-backup-${todayKey}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setFeedback("Backup downloaded.");
  }

  async function restoreBackup(event) {
    const [file] = event.target.files ?? [];
    if (!file) return;
    try {
      const backup = JSON.parse(await file.text());
      if (!isValidBackup(backup)) throw new Error("The selected file is not a valid Habitual backup.");
      replaceMonths(backup.months);
      setNotes(backup.notes);
      if (backup.settings && typeof backup.settings === "object") {
        setSettings({ ...backup.settings, themeVersion: SETTINGS_VERSION });
      }
      setSelectedHabitId("all");
      setFeedback("Backup restored successfully.");
    } catch (error) {
      console.error("Could not restore backup:", error);
      setFeedback(error instanceof Error ? error.message : "Could not restore this backup.");
    } finally {
      event.target.value = "";
    }
  }

  async function shareProgress() {
    const text = `${monthLabel} habit progress: ${completedThisMonth} check-ins, ${monthlyProgress}% complete, current streak ${streak} days.`;
    if (navigator.share) {
      await navigator.share({ title: "My habit progress", text });
      return;
    }
    await navigator.clipboard.writeText(text);
    setFeedback("Progress summary copied to clipboard.");
  }

  function handleToggle(habitId, dateKey) {
    toggleCompletion(habitId, dateKey);
  }

  const todayLabel = new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(today);

  return (
    <div className="app-shell" id="overview" data-theme={settings.theme ?? "blue"}>
      <div className="app-container">
        <BrandHeader />
        <main>
          <DashboardHero
            todayLabel={todayLabel}
            onOpenHabits={() => {
              selectMonth(today);
              setSelectedDateKey(todayKey);
              document.getElementById("daily-check-in")?.scrollIntoView({ behavior: "smooth" });
            }}
          />

          <MonthPicker
            label={monthLabel}
            onChangeMonth={changeMonth}
            onGoToToday={() => selectMonth(today)}
            isCurrentMonth={isCurrentMonth}
          />

          <ProgressStats
            habitCount={habits.length}
            completedToday={completedToday}
            completedThisMonth={completedThisMonth}
            monthlyProgress={monthlyProgress}
          />

          <section className="page-title-bar">
            <div>
              <span className="section-eyebrow">ONE DAY AT A TIME</span>
              <h1>My habits</h1>
            </div>
            <button className="add-habit-button" type="button" onClick={() => setIsAddingHabit(true)}>
              <Icon name="plus" size={17} /> Add a habit
            </button>
          </section>

          <div className="dashboard-grid">
            <HabitCalendar
              year={year}
              monthIndex={monthIndex}
              habits={habits}
              allMonths={allMonths}
              selectedHabitId={selectedHabitId}
              selectedDateKey={selectedDateKey}
              today={today}
              onSelectDate={selectDate}
              onSelectMonth={(month) => selectMonth(new Date(year, month, 1))}
            />
            <section className="day-detail-card" id="daily-check-in">
              <div className="day-detail-heading">
                <div>
                  <span className="section-eyebrow">DAILY CHECK-IN</span>
                  <h2>{selectedDateLabel}</h2>
                </div>
                <div
                  className="progress-ring"
                  style={{ "--progress": `${selectedDateHabits.length ? completedOnSelectedDate / selectedDateHabits.length * 100 : 0}%` }}
                  aria-label={`${completedOnSelectedDate} of ${selectedDateHabits.length} habits completed`}
                >
                  <span>{selectedDateHabits.length ? Math.round(completedOnSelectedDate / selectedDateHabits.length * 100) : 0}%</span>
                </div>
              </div>
              <label className="habit-filter-label" htmlFor="habit-filter">Show progress for</label>
              <select id="habit-filter" value={selectedHabitId} onChange={(event) => setSelectedHabitId(event.target.value)}>
                <option value="all">All habits</option>
                {habits.map((habit) => <option key={habit.id} value={habit.id}>{habit.name}</option>)}
              </select>
              <p className="day-completion-count">
                {completedOnSelectedDate} of {selectedDateHabits.length} habits complete
              </p>
              <div className="daily-habit-list">
                {selectedDateHabits.length ? selectedDateHabits.map((habit) => {
                  const done = habit.completed?.includes(selectedDateKey) ?? false;
                  return (
                    <label className={`daily-habit ${done ? "done" : ""}`} key={habit.id}>
                      <input
                        checked={done}
                        onChange={() => handleToggle(habit.id, selectedDateKey)}
                        type="checkbox"
                      />
                      <span className="daily-habit-icon">{habit.icon}</span>
                      <span>{habit.name}</span>
                    </label>
                  );
                }) : <p className="settings-help">Add a habit to start tracking this day.</p>}
              </div>
              <label className="habit-filter-label" htmlFor="day-note">Note for this day</label>
              <textarea
                id="day-note"
                maxLength={500}
                onChange={(event) => setNotes((current) => ({ ...current, [selectedDateKey]: event.target.value }))}
                placeholder="Add a thought or reflection..."
                value={notes[selectedDateKey] ?? ""}
              />
            </section>
          </div>

          <section className="streak-summary">
            <div>
              <span className="section-eyebrow">CURRENT STREAK</span>
              <strong>{streak} {streak === 1 ? "day" : "days"}</strong>
              <span className="settings-help">All selected habits completed consecutively</span>
            </div>
            <div className="dashboard-actions">
              <button type="button" onClick={() => window.print()}>Print / Save PDF</button>
              <button type="button" onClick={shareProgress}>Share progress</button>
            </div>
          </section>

          <HabitBoard
            habits={habits}
            days={days}
            year={year}
            monthIndex={monthIndex}
            onAddHabit={() => setIsAddingHabit(true)}
            onRemoveHabit={handleRemoveHabit}
          />

          <details className="dashboard-tools">
            <summary>Settings, reminders & backup</summary>
            <div className="tools-grid">
              <label className="tool-field">
                Theme
                <select
                  onChange={(event) => setSettings((current) => ({ ...current, theme: event.target.value, themeVersion: SETTINGS_VERSION }))}
                  value={settings.theme ?? "blue"}
                >
                  <option value="blue">Fresh blue</option>
                  <option value="light">Light minimal</option>
                  <option value="sage">Soft sage</option>
                  <option value="dark">Dark premium</option>
                </select>
              </label>
              <div className="tool-field reminder-field">
                <span>Daily reminder <small>Works while this page is open</small></span>
                <div>
                  <input aria-label="Enable daily reminder" checked={settings.reminder?.enabled ?? false} onChange={enableReminder} type="checkbox" />
                  <input
                    aria-label="Reminder time"
                    disabled={!settings.reminder?.enabled}
                    onChange={(event) => updateReminder({ time: event.target.value })}
                    type="time"
                    value={settings.reminder?.time ?? "20:00"}
                  />
                </div>
              </div>
              <div className="tool-field">
                Data backup
                <div className="tool-buttons">
                  <button type="button" onClick={downloadBackup}>Export backup</button>
                  <button type="button" onClick={() => importInput.current?.click()}>Restore backup</button>
                  <input accept="application/json,.json" className="visually-hidden" onChange={restoreBackup} ref={importInput} type="file" />
                </div>
              </div>
            </div>
            {feedback && <p className="settings-feedback" role="status">{feedback}</p>}
          </details>
          {feedback && <p className="screen-reader-status" role="status">{feedback}</p>}
        </main>
      </div>

      {isAddingHabit && (
        <AddHabitDialog
          monthLabel={monthLabel}
          onClose={() => setIsAddingHabit(false)}
          onAdd={handleAddHabit}
        />
      )}
    </div>
  );
}

export default App;
