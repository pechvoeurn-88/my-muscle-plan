<script setup>
import { computed } from "vue";
import {
  Activity,
  Flame,
  Dumbbell,
  Trophy,
  ArrowUpRight,
  CalendarCheck,
  Sparkles,
  Clock3,
} from "lucide-vue-next";
import StatCard from "../components/StatCard.vue";
import WorkoutCard from "../components/WorkoutCard.vue";
import { schedule } from "../data/workouts";
import { useWorkoutStore } from "../composables/useWorkoutStore";
const store = useWorkoutStore();
const todayIndex = (new Date().getDay() + 6) % 7;
const todayWorkout = computed(() => schedule[todayIndex]);
const dayLabels = ["M", "T", "W", "T", "F", "S", "S"];
const dateLabel = new Date().toLocaleDateString("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});
</script>
<template>
  <section class="welcome-banner">
    <div class="welcome-copy">
      <div class="eyebrow"><Sparkles :size="14" /> YOUR FITNESS JOURNEY</div>
      <h1>Ready to build<br />your <em>strength?</em></h1>
      <p>Show up for yourself today. Every rep moves you forward.</p>
      <RouterLink
        :to="todayWorkout.rest ? '/schedule' : '/workouts/' + todayWorkout.id"
        class="button button-dark"
        >{{ todayWorkout.rest ? "View schedule" : "Start today’s workout" }}
        <ArrowUpRight :size="17"
      /></RouterLink>
    </div>
    <div class="welcome-art">
      <div class="art-ring ring-one"></div>
      <div class="art-ring ring-two"></div>
      <div class="art-number">01<span>/06</span></div>
      <Dumbbell class="hero-dumbbell" :size="116" :stroke-width="1.1" /><span
        class="art-caption"
        >SHOW UP. GET STRONGER.</span
      >
    </div>
    <div class="banner-grain"></div>
  </section>
  <div class="section-heading">
    <div>
      <span class="eyebrow muted-eyebrow">YOUR SNAPSHOT</span>
      <h2>Today at a glance</h2>
    </div>
    <span class="date-chip">{{ dateLabel }}</span>
  </div>
  <div class="stats-grid">
    <StatCard
      label="Workouts completed"
      :value="store.completedWorkouts.value"
      note="All-time sessions"
      :icon="Trophy"
    /><StatCard
      label="This week"
      :value="store.weeklyCompleted.value + '/6'"
      note="Weekly sessions"
      :icon="CalendarCheck"
    /><StatCard
      label="Current streak"
      :value="store.streak.value + ' days'"
      note="Keep the momentum"
      :icon="Flame"
    /><StatCard
      label="Exercises done"
      :value="store.completedExercises.value"
      note="Every rep counts"
      :icon="Activity"
    />
  </div>
  <div class="content-grid overview-grid">
    <section class="section-block">
      <div class="section-heading compact-heading">
        <div>
          <span class="eyebrow muted-eyebrow">UP NEXT</span>
          <h2>Today’s workout</h2>
        </div>
        <RouterLink to="/schedule" class="text-link"
          >Full schedule <ArrowUpRight :size="15"
        /></RouterLink>
      </div>
      <div class="today-card" v-if="!todayWorkout.rest">
        <div class="today-card-copy">
          <div class="today-label-pill">
            <span class="pulse-dot"></span>
            {{ todayWorkout.day.toUpperCase() }} ·
            {{ todayWorkout.duration }} MIN
          </div>
          <h3>{{ todayWorkout.name }}</h3>
          <p>{{ todayWorkout.focus }}</p>
          <div class="today-card-meta">
            <span
              ><Dumbbell :size="15" />{{
                todayWorkout.exercises.length
              }}
              exercises</span
            ><span><Clock3 :size="15" />{{ todayWorkout.duration }} min</span>
          </div>
          <RouterLink
            :to="'/workouts/' + todayWorkout.id"
            class="button button-primary"
            >Start workout <ArrowUpRight :size="16"
          /></RouterLink>
        </div>
        <div class="today-card-art">
          <div class="big-dumbbell"><Dumbbell :size="76" /></div>
          <span>LET’S MOVE</span>
        </div>
      </div>
      <div v-else class="recovery-card">
        <div class="recovery-moon">☾</div>
        <div>
          <h3>Rest day. You earned it.</h3>
          <p>
            Recovery is where your progress takes shape. Stretch, hydrate, and
            recharge.
          </p>
        </div>
      </div>
    </section>
    <section class="section-block  weekly-block">
      <div class="section-heading compact-heading">
        <div>
          <span class="eyebrow muted-eyebrow">STAY ON TRACK</span>
          <h2>This week</h2>
        </div>
        <RouterLink to="/schedule" class="icon-link"
          ><ArrowUpRight
        /></RouterLink>
      </div>
      <div class="week-list">
        <div
          v-for="(day, i) in schedule"
          :key="day.id"
          class="week-row"
          :class="{ 'week-today': i === todayIndex }"
        >
          <span class="week-day">{{ dayLabels[i] }}</span>
          <div class="week-details">
            <strong>{{ day.name }}</strong
            ><span>{{
              day.rest ? "Recovery" : day.muscles.slice(0, 2).join(" · ")
            }}</span>
          </div>
          <span
            class="week-state"
            :class="{
              complete: !day.rest && store.isWorkoutComplete(day.id),
              rest: day.rest,
            }"
            >{{
              day.rest ? "REST" : store.isWorkoutComplete(day.id) ? "DONE" : "—"
            }}</span
          >
        </div>
      </div>
    </section>
  </div>
  <section class="section-block plan-section">
    <div class="section-heading compact-heading">
      <div>
        <span class="eyebrow muted-eyebrow">YOUR TRAINING SPLIT</span>
        <h2>The weekly plan</h2>
      </div>
      <RouterLink to="/schedule" class="text-link"
        >See all <ArrowUpRight :size="15"
      /></RouterLink>
    </div>
    <div class="workout-grid">
      <WorkoutCard
        v-for="w in schedule"
        :key="w.id"
        :workout="w"
        :completed="store.isWorkoutComplete(w.id)"
      />
    </div>
  </section>
</template>
