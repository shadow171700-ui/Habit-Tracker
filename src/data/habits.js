export const HABIT_COLORS = [
  "#2f8f6b",
  "#d98752",
  "#7688d7",
  "#ca7291",
  "#579bb0",
];

export const HABIT_CATEGORIES = [
  "Wellness",
  "Personal growth",
  "Movement",
  "Mindfulness",
  "Other",
];

const STARTER_HABITS = [
  { id: "water", name: "Drink more water", category: "Wellness", icon: "💧", color: HABIT_COLORS[0] },
  { id: "reading", name: "Read 20 pages", category: "Personal growth", icon: "📚", color: HABIT_COLORS[2] },
  { id: "movement", name: "Move your body", category: "Movement", icon: "🏃", color: HABIT_COLORS[1] },
  { id: "journal", name: "Write in a journal", category: "Mindfulness", icon: "✍️", color: HABIT_COLORS[3] },
];

export function createStarterHabits(date, dateKey) {
  const starterDays = [[1, 2, 4], [1, 3], [2, 3, 4], [1, 4]];

  return STARTER_HABITS.map((habit, index) => ({
    ...habit,
    completed: starterDays[index]
      .filter((day) => day < date.getDate())
      .map((day) => dateKey(date.getFullYear(), date.getMonth(), day)),
  }));
}

export function getHabitIcon(category) {
  const icons = {
    Wellness: "💧",
    "Personal growth": "📚",
    Movement: "🏃",
    Mindfulness: "✍️",
  };

  return icons[category] ?? "✦";
}
