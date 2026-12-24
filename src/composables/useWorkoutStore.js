import { computed, reactive, watch } from "vue";
import { workouts } from "../data/workouts";

const KEY = "my-muscle-plan-progress-v1";
function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}
const saved = load();
const state = reactive({
  completed: saved.completed || {},
  history: saved.history || [],
  profile: saved.profile || {
    name: "Alex Morgan",
    goal: "Build muscle",
    level: "Beginner",
    units: "Metric",
  },
  preferences: saved.preferences || { theme: "Dark", reminder: true },
});
watch(state, (value) => localStorage.setItem(KEY, JSON.stringify(value)), {
  deep: true,
});

export const useWorkoutStore = () => {
  const completedExercises = computed(() =>
    Object.values(state.completed).reduce((n, list) => n + list.length, 0),
  );
  const completedWorkouts = computed(
    () => workouts.filter((w) => isWorkoutComplete(w.id)).length,
  );
  const weeklyCompleted = computed(
    () =>
      state.history.filter((h) => {
        const d = new Date(h.date);
        const now = new Date();
        const start = new Date(now);
        start.setDate(now.getDate() - 6);
        start.setHours(0, 0, 0, 0);
        return d >= start;
      }).length,
  );
  const streak = computed(() => {
    const dates = [...new Set(state.history.map((h) => h.date))]
      .sort()
      .reverse();
    if (!dates.length) return 0;
    let count = 0,
      day = new Date();
    day.setHours(0, 0, 0, 0);
    const today = day.toISOString().slice(0, 10);
    if (dates[0] !== today) day.setDate(day.getDate() - 1);
    for (const date of dates) {
      if (date === day.toISOString().slice(0, 10)) {
        count++;
        day.setDate(day.getDate() - 1);
      } else break;
    }
    return count;
  });
  function isExerciseDone(id) {
    return Object.values(state.completed).some((list) => list.includes(id));
  }
  function isWorkoutComplete(id) {
    const w = workouts.find((x) => x.id === id);
    return (
      !!w &&
      w.exercises.every((_, i) =>
        (state.completed[id] || []).includes(id + "-" + i),
      )
    );
  }
  function toggleExercise(workoutId, exerciseId) {
    const list = state.completed[workoutId] || [];
    const wasDone = list.includes(exerciseId);
    state.completed[workoutId] = wasDone
      ? list.filter((x) => x !== exerciseId)
      : [...list, exerciseId];
    const w = workouts.find((x) => x.id === workoutId);
    if (
      w &&
      w.exercises.every((_, i) =>
        (state.completed[workoutId] || []).includes(workoutId + "-" + i),
      )
    ) {
      if (
        !state.history.some(
          (h) =>
            h.workoutId === workoutId &&
            h.date === new Date().toISOString().slice(0, 10),
        )
      )
        state.history.unshift({
          workoutId,
          name: w.name,
          date: new Date().toISOString().slice(0, 10),
        });
    } else
      state.history = state.history.filter(
        (h) =>
          h.workoutId !== workoutId ||
          h.date !== new Date().toISOString().slice(0, 10),
      );
  }
  function reset() {
    state.completed = {};
    state.history = [];
  }
  return {
    state,
    completedExercises,
    completedWorkouts,
    weeklyCompleted,
    streak,
    isExerciseDone,
    isWorkoutComplete,
    toggleExercise,
    reset,
  };
};
