import Icon from "./Icon.jsx";
import "./HabitBoard.css";

export default function HabitBoard({ habits, days, year, monthIndex, onAddHabit, onRemoveHabit }) {
  const monthPrefix = `${year}-${String(monthIndex + 1).padStart(2, "0")}-`;

  return (
    <section className="habit-board" id="habits">
      <div className="habit-board-heading">
        <div>
          <span className="section-eyebrow">YOUR ROUTINES</span>
          <h2>Habit progress</h2>
        </div>
        <span className="habit-count">{habits.length} {habits.length === 1 ? "habit" : "habits"}</span>
      </div>

      {habits.length ? (
        <div className="habit-summary-grid">
          {habits.map((habit) => {
            const completedCount = (habit.completed ?? []).filter((date) => date.startsWith(monthPrefix)).length;
            const progress = days.length ? Math.min(100, Math.round((completedCount / days.length) * 100)) : 0;
            return (
              <article className="habit-summary" key={habit.id}>
                <div className="habit-summary-heading">
                  <span className="habit-entry-icon" style={{ "--habit-color": habit.color }}>{habit.icon}</span>
                  <div className="habit-summary-copy">
                    <strong>{habit.name}</strong>
                    <small>{habit.category}</small>
                  </div>
                  <button
                    aria-label={`Remove ${habit.name}`}
                    className="habit-remove-button"
                    onClick={() => onRemoveHabit(habit)}
                    title="Remove habit"
                    type="button"
                  >
                    ×
                  </button>
                </div>
                <div className="habit-summary-progress">
                  <div className="habit-summary-track">
                    <i style={{ width: `${progress}%`, "--habit-color": habit.color }} />
                  </div>
                  <strong>{progress}%</strong>
                </div>
                <div className="habit-summary-meta">
                  <span>{completedCount} check-ins</span>
                  <span>{days.length} days this month</span>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="habit-empty-state">
          <span className="empty-spark"><Icon name="spark" size={23} /></span>
          <strong>A new month is a fresh start.</strong>
          <p>Add your first habit and make this month yours.</p>
          <button type="button" onClick={onAddHabit}><Icon name="plus" size={16} /> Create a habit</button>
        </div>
      )}
    </section>
  );
}
