import Overview from "../views/Overview.vue";
import WorkoutSchedule from "../views/WorkoutSchedule.vue";
import WorkoutDetails from "../views/WorkoutDetails.vue";
import ExerciseLibrary from "../views/ExerciseLibrary.vue";
import Progress from "../views/Progress.vue";
import Settings from "../views/Settings.vue";

export default [
  { path: "/", component: Overview },
  { path: "/schedule", component: WorkoutSchedule },
  { path: "/workouts/:id", component: WorkoutDetails },
  { path: "/exercises", component: ExerciseLibrary },
  { path: "/progress", component: Progress },
  { path: "/settings", component: Settings },
];
