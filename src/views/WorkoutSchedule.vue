<script setup>
import { CalendarDays, ArrowUpRight, CheckCircle2 } from "lucide-vue-next";
import WorkoutCard from "../components/WorkoutCard.vue";
import { schedule } from "../data/workouts";
import { useWorkoutStore } from "../composables/useWorkoutStore";
const store = useWorkoutStore();
</script>
<template>
  <div class="page-intro">
    <div class="eyebrow muted-eyebrow">
      <CalendarDays :size="14" /> YOUR TRAINING ROUTINE
    </div>
    <h1>Workout schedule<span class="title-period">.</span></h1>
    <p>
      A balanced six-day split designed to help you build strength and stay
      consistent.
    </p>
  </div>
  <div class="schedule-summary">
    <div><strong>06</strong><span>Training days</span></div>
    <div><strong>01</strong><span>Recovery day</span></div>
    <div>
      <strong>{{ store.completedWorkouts.value }}</strong
      ><span>Completed plans</span>
    </div>
    <div class="summary-progress">
      <div class="summary-progress-top">
        <span>Weekly completion</span
        ><b>{{ store.weeklyCompleted.value }} / 6</b>
      </div>
      <div class="progress-track">
        <i
          :style="{
            width: Math.min(100, (store.weeklyCompleted.value / 6) * 100) + '%',
          }"
        ></i>
      </div>
    </div>
  </div>
  <div class="schedule-grid">
    <WorkoutCard
      v-for="w in schedule"
      :key="w.id"
      :workout="w"
      :completed="store.isWorkoutComplete(w.id)"
    />
    <div class="schedule-note">
      <div class="note-icon">✦</div>
      <div>
        <strong>Rest is part of the plan.</strong>
        <p>
          Use Sunday to recover, get quality sleep, and prepare for the week
          ahead.
        </p>
      </div>
    </div>
  </div>
</template>
