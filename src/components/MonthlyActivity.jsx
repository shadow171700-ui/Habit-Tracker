import { getDateKey, formatWeekday } from "../utils/dates.js";
import "./MonthlyActivity.css";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export default function MonthlyActivity({
  habits,
  days,
  year,
  monthIndex,
  isCurrentMonth,
  today,
}) {
  const firstDayOffset = new Date(year, monthIndex, 1).getDay();
  const activityCounts = days.map((day) => {
    const dateKey = getDateKey(year, monthIndex, day);
    return habits.filter((habit) => habit.completed?.includes(dateKey)).length;
  });
  const cells = [
    ...Array.from({ length: firstDayOffset }, () => null),
    ...days,
  ];

  while (cells.length % 7 !== 0) cells.push(null);

  function getActivityLevel(count) {
    if (!count) return "none";
    if (count === habits.length) return "full";
    if (count >= Math.ceil(habits.length / 2)) return "some";
    return "few";
  }

  return (
    <section className="monthly-activity" aria-labelledby="activity-title">
      <div className="activity-heading">
        <h2 id="activity-title">Monthly activity</h2>
        <span>Check-ins by day</span>
      </div>
      <div className="activity-weekdays" aria-hidden="true">
        {WEEKDAYS.map((day) => <span key={day}>{day}</span>)}
      </div>
      <div className="activity-calendar">
        {cells.map((day, index) => {
          if (day === null) {
            return <span className="activity-empty-cell" key={`empty-${index}`} />;
          }

          const count = activityCounts[day - 1];
          const isToday = isCurrentMonth && day === today.getDate();
          return (
            <div
              className={`activity-day ${getActivityLevel(count)} ${isToday ? "today" : ""}`}
              key={day}
              aria-label={`${formatWeekday(year, monthIndex, day)}, ${day}: ${count} check-ins`}
              title={`${day}: ${count} check-ins`}
            >
              <span>{day}</span>
              {count > 0 && <small>{count}</small>}
            </div>
          );
        })}
      </div>
      <div className="activity-legend">
        <span>Less</span>
        <i className="none" />
        <i className="few" />
        <i className="some" />
        <i className="full" />
        <span>More</span>
      </div>
    </section>
  );
}
