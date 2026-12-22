import { getDateKey, getMonthDays, getMonthKey, formatMonth } from "../utils/dates.js";
import "./HabitCalendar.css";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

function getDayStatus(habits, dateKey, date, today) {
  const completed = habits.filter((habit) => habit.completed?.includes(dateKey)).length;
  const isFuture = date > new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!habits.length) return { status: "empty", completed };
  if (completed === habits.length) return { status: "complete", completed };
  if (completed > 0) return { status: "partial", completed };
  if (isFuture) return { status: "empty", completed };
  return { status: "missed", completed };
}

export default function HabitCalendar({
  year,
  monthIndex,
  habits,
  allMonths,
  selectedHabitId,
  selectedDateKey,
  today,
  onSelectDate,
  onSelectMonth,
}) {
  const days = getMonthDays(year, monthIndex);
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const filteredHabits = selectedHabitId === "all"
    ? habits
    : habits.filter((habit) => habit.id === selectedHabitId);
  const cells = [...Array(firstDay).fill(null), ...days];
  while (cells.length % 7) cells.push(null);

  function getMonthProgress(month) {
    const monthKey = getMonthKey(new Date(year, month, 1));
    const monthHabits = allMonths[monthKey] ?? [];
    const monthDays = getMonthDays(year, month);
    const checked = monthHabits.reduce((sum, habit) => sum + (habit.completed?.filter((date) => date.startsWith(`${monthKey}-`)).length ?? 0), 0);
    const target = monthHabits.length * monthDays.length;
    return target ? Math.round((checked / target) * 100) : 0;
  }

  return (
    <section className="calendar-card">
      <div className="calendar-card-heading">
        <div>
          <span className="section-eyebrow">YOUR CONSISTENCY</span>
          <h2>Monthly calendar</h2>
        </div>
        <span className="calendar-month-label">{formatMonth(new Date(year, monthIndex, 1))}</span>
      </div>
      <div className="calendar-weekdays" aria-hidden="true">
        {WEEKDAYS.map((day, index) => <span key={`${day}-${index}`}>{day}</span>)}
      </div>
      <div className="calendar-days">
        {cells.map((day, index) => {
          if (day === null) return <span className="calendar-blank" key={`blank-${index}`} />;
          const date = new Date(year, monthIndex, day);
          const dateKey = getDateKey(year, monthIndex, day);
          const { status, completed } = getDayStatus(filteredHabits, dateKey, date, today);
          const isToday = dateKey === getDateKey(today.getFullYear(), today.getMonth(), today.getDate());
          const isSelected = dateKey === selectedDateKey;
          return (
            <button
              aria-label={`${date.toLocaleDateString()}, ${completed} of ${filteredHabits.length} habits completed`}
              aria-pressed={isSelected}
              className={`calendar-day ${status} ${isToday ? "today" : ""} ${isSelected ? "selected" : ""}`}
              key={day}
              onClick={() => onSelectDate(dateKey)}
              title={`${completed}/${filteredHabits.length} complete`}
              type="button"
            >
              <span>{day}</span>
              {filteredHabits.length > 0 && <i aria-hidden="true" />}
            </button>
          );
        })}
      </div>
      <div className="calendar-legend">
        <span><i className="legend-complete" /> All done</span>
        <span><i className="legend-partial" /> Some</span>
        <span><i className="legend-missed" /> Missed</span>
      </div>
      <div className="year-overview">
        <div className="year-overview-heading">
          <strong>{year} overview</strong>
          <span>Choose a month</span>
        </div>
        <div className="year-month-grid">
          {Array.from({ length: 12 }, (_, month) => {
            const progress = getMonthProgress(month);
            return (
              <button
                className={`year-month ${month === monthIndex ? "active" : ""}`}
                key={month}
                onClick={() => onSelectMonth(month)}
                type="button"
                title={`${formatMonth(new Date(year, month, 1))}: ${progress}% complete`}
              >
                <span>{new Intl.DateTimeFormat("en", { month: "short" }).format(new Date(year, month, 1))}</span>
                <i className={progress === 100 ? "full" : progress > 0 ? "some" : ""} style={{ "--progress": `${progress}%` }} />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
