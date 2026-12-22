import { useEffect, useState } from "react";
import { createStarterHabits } from "../data/habits.js";
import { getDateKey, getMonthKey } from "../utils/dates.js";

const STORAGE_KEY = "habitual-months";

function loadMonths() {
  const today = new Date();
  const currentMonth = getMonthKey(today);
  const starterMonths = {
    [currentMonth]: createStarterHabits(today, getDateKey),
  };
  const saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) return starterMonths;

  try {
    const parsed = JSON.parse(saved);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed;
    }

    throw new Error("Saved habits have an unexpected format.");
  } catch (error) {
    console.error("Could not read saved habits:", error);
    return starterMonths;
  }
}

export function useHabitTracker(selectedMonth) {
  const [months, setMonths] = useState(loadMonths);
  const habits = Array.isArray(months[selectedMonth])
    ? months[selectedMonth]
    : [];

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(months));
  }, [months]);

  function toggleCompletion(habitId, dateKey) {
    setMonths((currentMonths) => ({
      ...currentMonths,
      [selectedMonth]: (currentMonths[selectedMonth] ?? []).map((habit) => {
        if (habit.id !== habitId) return habit;

        const completed = habit.completed ?? [];
        return {
          ...habit,
          completed: completed.includes(dateKey)
            ? completed.filter((date) => date !== dateKey)
            : [...completed, dateKey],
        };
      }),
    }));
  }

  function addHabit(habit) {
    setMonths((currentMonths) => ({
      ...currentMonths,
      [selectedMonth]: [...(currentMonths[selectedMonth] ?? []), habit],
    }));
  }

  function removeHabit(habitId) {
    setMonths((currentMonths) => ({
      ...currentMonths,
      [selectedMonth]: (currentMonths[selectedMonth] ?? []).filter(
        (habit) => habit.id !== habitId,
      ),
    }));
  }

  function replaceMonths(nextMonths) {
    setMonths(nextMonths);
  }

  return {
    habits,
    allMonths: months,
    toggleCompletion,
    addHabit,
    removeHabit,
    replaceMonths,
  };
}
