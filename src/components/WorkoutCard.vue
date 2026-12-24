<script setup>
import { ArrowUpRight, Clock3, Dumbbell, CheckCircle2 } from "lucide-vue-next";
defineProps({ workout: Object, completed: Boolean, featured: Boolean });
</script>
<template>
  <RouterLink
    v-if="!workout.rest"
    :to="'/workouts/' + workout.id"
    class="workout-card"
    :class="[{ featured }, 'tone-' + workout.accent]"
    ><div class="workout-card-top">
      <span class="workout-tag">{{ workout.day }}</span
      ><CheckCircle2
        v-if="completed"
        class="done-icon"
        :size="18"
      /><ArrowUpRight v-else :size="18" class="card-arrow" />
    </div>
    <h3>{{ workout.name }}</h3>
    <p>{{ workout.focus }}</p>
    <div class="workout-meta">
      <span
        ><Dumbbell :size="14" />{{ workout.exercises.length }} exercises</span
      ><span><Clock3 :size="14" />{{ workout.duration }} min</span>
    </div>
    <div v-if="featured" class="card-cta">
      View workout <ArrowUpRight :size="16" /></div
  ></RouterLink>
  <div v-else class="workout-card rest-card">
    <span class="workout-tag">Sunday</span>
    <h3>Rest & recover</h3>
    <p>Give your muscles time to rebuild.</p>
    <div class="rest-illustration">☾</div>
  </div>
</template>
