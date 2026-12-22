import { useEffect, useState } from "react";
import { HABIT_CATEGORIES, HABIT_COLORS, getHabitIcon } from "../data/habits.js";
import Icon from "./Icon.jsx";
import "./AddHabitDialog.css";

export default function AddHabitDialog({ monthLabel, onClose, onAdd }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState(HABIT_CATEGORIES[0]);
  const [color, setColor] = useState(HABIT_COLORS[0]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;

    onAdd({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: trimmedName,
      category,
      icon: getHabitIcon(category),
      color,
      completed: [],
    });
  }

  return (
    <div
      className="dialog-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="add-habit-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
        <button className="dialog-close" type="button" aria-label="Close dialog" onClick={onClose}>
          <Icon name="close" size={18} />
        </button>
        <span className="dialog-eyebrow">START SMALL. STAY CONSISTENT.</span>
        <h2 id="dialog-title">Add a new habit</h2>
        <p className="dialog-description">This habit will be part of your {monthLabel} plan.</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="habit-name">Habit name</label>
          <input
            autoFocus
            id="habit-name"
            maxLength={50}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Take a mindful walk"
            required
            value={name}
          />

          <label htmlFor="habit-category">Category</label>
          <select id="habit-category" onChange={(event) => setCategory(event.target.value)} value={category}>
            {HABIT_CATEGORIES.map((item) => <option key={item}>{item}</option>)}
          </select>

          <span className="dialog-label">CHOOSE A COLOR</span>
          <div className="habit-color-options">
            {HABIT_COLORS.map((item) => (
              <button
                aria-label={`Choose ${item} color`}
                aria-pressed={color === item}
                className={color === item ? "selected" : ""}
                key={item}
                onClick={() => setColor(item)}
                style={{ "--habit-color": item }}
                type="button"
              />
            ))}
          </div>

          <button className="dialog-submit" type="submit"><Icon name="plus" size={17} /> Add to my month</button>
        </form>
      </section>
    </div>
  );
}
