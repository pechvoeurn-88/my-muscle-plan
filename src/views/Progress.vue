<script setup>
import { computed } from "vue";
import {
  Trophy,
  Dumbbell,
  Flame,
  CalendarCheck,
  TrendingUp,
  History,
  ArrowUpRight,
} from "lucide-vue-next";
import StatCard from "../components/StatCard.vue";
import { workouts } from "../data/workouts";
import { useWorkoutStore } from "../composables/useWorkoutStore";
const store = useWorkoutStore();
const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const weekBars = computed(() =>
  weekDays.map((day, i) => {
    const d = new Date();
    const monday = (d.getDay() + 6) % 7;
    d.setDate(d.getDate() - monday + i);
    const key = d.toISOString().slice(0, 10);
    return {
      day,
      done: store.state.history.some((h) => h.date === key),
      today: d.toDateString() === new Date().toDateString(),
    };
  }),
);
const history = computed(() =>
  store.state.history.map((h) => ({
    ...h,
    pretty: new Date(h.date + "T12:00:00").toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
  })),
);
const planRows = computed(() =>
  workouts.map((w) => ({
    ...w,
    done: (store.state.completed[w.id] || []).length,
    total: w.exercises.length,
    percent: Math.round(
      ((store.state.completed[w.id] || []).length / w.exercises.length) * 100,
    ),
  })),
);
</script>
<template>
  <div class="page-intro">
    <div class="eyebrow muted-eyebrow">
      <TrendingUp :size="14" /> EVERY REP ADDS UP
    </div>
    <h1>Your progress<span class="title-period">.</span></h1>
    <p>See how far you’ve come. Consistency is your strongest muscle.</p>
  </div>
  <div class="stats-grid progress-stats">
    <StatCard
      label="Completed workouts"
      :value="store.completedWorkouts.value"
      note="Training plans finished"
      :icon="Trophy"
    /><StatCard
      label="Exercises completed"
      :value="store.completedExercises.value"
      note="Individual movements"
      :icon="Dumbbell"
    /><StatCard
      label="Current streak"
      :value="store.streak.value + ' days'"
      note="Consecutive active days"
      :icon="Flame"
    /><StatCard
      label="This week"
      :value="store.weeklyCompleted.value + '/6'"
      note="Sessions completed"
      :icon="CalendarCheck"
    />
  </div>
  <div class="progress-panels">
    <section class="panel progress-chart-panel">
      <div class="section-heading compact-heading">
        <div>
          <span class="eyebrow muted-eyebrow">WEEKLY ACTIVITY</span>
          <h2>Your consistency</h2>
        </div>
        <span class="date-chip">This week</span>
      </div>
      <div class="bar-chart">
        <div v-for="d in weekBars" :key="d.day" class="bar-column">
          <div class="bar-value">{{ d.done ? "✓" : "" }}</div>
          <div class="bar-rail">
            <i
              :class="{ filled: d.done, today: d.today }"
              :style="{ height: d.done ? '100%' : '8%' }"
            ></i>
          </div>
          <span :class="{ 'today-label': d.today }">{{ d.day }}</span>
        </div>
      </div>
      <div class="chart-legend">
        <span><i></i> Completed workout</span
        ><span><i class="legend-empty"></i> Upcoming / missed</span>
      </div>
    </section>
    <section class="panel progress-breakdown">
      <div class="section-heading compact-heading">
        <div>
          <span class="eyebrow muted-eyebrow">BY TRAINING PLAN</span>
          <h2>Workout breakdown</h2>
        </div>
      </div>
      <div v-for="w in planRows" :key="w.id" class="breakdown-row">
        <div class="breakdown-title">
          <strong>{{ w.name }}</strong
          ><span>{{ w.done }}/{{ w.total }}</span>
        </div>
        <div class="progress-track">
          <i :style="{ width: w.percent + '%' }"></i>
        </div>
      </div>
    </section>
  </div>
  <section class="panel history-panel">
    <div class="section-heading compact-heading">
      <div>
        <span class="eyebrow muted-eyebrow">YOUR MILESTONES</span>
        <h2>Workout history</h2>
      </div>
      <History :size="19" class="muted-icon" />
    </div>
    <div v-if="history.length" class="history-list">
      <div
        v-for="(h, i) in history"
        :key="h.workoutId + h.date"
        class="history-row"
      >
        <div class="history-check">✓</div>
        <div class="history-info">
          <strong>{{ h.name }}</strong
          ><span>All exercises completed</span>
        </div>
        <time>{{ h.pretty }}</time>
      </div>
    </div>
    <div v-else class="history-empty">
      <div class="empty-icon"><Trophy /></div>
      <strong>Your first milestone is waiting.</strong>
      <p>Complete every exercise in a workout to see it appear here.</p>
      <RouterLink to="/schedule" class="text-link"
        >Find a workout <ArrowUpRight :size="15"
      /></RouterLink>
    </div>
  </section>
</template>
