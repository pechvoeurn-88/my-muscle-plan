<script setup>
import { Check, Circle, Eye } from "lucide-vue-next";

defineProps({
  exercise: Object,
  completed: Boolean,
  compact: Boolean,
});

defineEmits(["toggle", "select"]);
</script>

<template>
  <article
    class="exercise-card"
    :class="{ 'exercise-done': completed, compact }"
    role="button"
    tabindex="0"
    :aria-label="'View details for ' + exercise.name"
    @click="$emit('select')"
    @keydown.enter="$emit('select')"
    @keydown.space.prevent="$emit('select')"
  >
    <div class="exercise-art" :class="{ 'has-photo': exercise.image }">
      <img
        v-if="exercise.image"
        class="exercise-photo"
        :src="exercise.image"
        :alt="exercise.imageAlt || exercise.name + ' exercise demonstration'"
        loading="lazy"
      />

      <span v-if="exercise.imageCredit" class="photo-credit">
        {{ exercise.imageCredit }}
      </span>

      <span v-if="!exercise.image" class="art-fallback">✦</span>
    </div>

    <div class="exercise-info">
      <div class="exercise-title-row">
        <h3>{{ exercise.name }}</h3>
        <span class="sets-pill">{{ exercise.sets || 2 }} sets</span>
      </div>

      <p class="exercise-muscles">{{ exercise.muscles }}</p>

      <p v-if="!compact" class="exercise-instructions">
        {{ exercise.instructions }}
      </p>

      <div class="exercise-bottom">
        <span class="rep-label">{{ exercise.reps }}</span>

        <div class="exercise-actions">
          <!-- View Details Button -->
          <button
            class="view-btn"
            type="button"
            @click.stop="$emit('select')"
          >
            <Eye :size="15" />
            <span>View Details</span>
          </button>

          <!-- Completion Button -->
          <button
            class="complete-btn"
            type="button"
            :class="{ done: completed }"
            @click.stop="$emit('toggle')"
          >
            <Check v-if="completed" :size="15" />
            <Circle v-else :size="15" />
            {{ completed ? "Completed" : "Mark complete" }}
          </button>
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped>
.exercise-art.has-photo {
  display: block;
  width: 156px;
  min-height: 116px;
  height: 116px;
  background: #202b22;
  overflow: hidden;
  position: relative;
  align-self: flex-start;
}

.exercise-photo {
  display: block;
  width: 100%;
  height: 100%;
  min-height: 116px;
  object-fit: cover;
}

.photo-credit {
  display: block;
  padding: 5px 4px;
  background: #172219;
  color: #dce8d8;
  font-size: 12px;
  line-height: 1.25;
  text-align: center;
}

.art-fallback {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  color: #d7f4a5;
  font-size: 24px;
}

.exercise-card[role="button"] {
  cursor: pointer;
}

.exercise-card[role="button"]:focus-visible {
  outline: 2px solid #a3e635;
  outline-offset: 4px;
}

/* Action buttons */
.exercise-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.view-btn,
.complete-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 9px 12px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.view-btn {
  background: #29382c;
  border: 1px solid #52654a;
  color: #d7f4a5;
}

.view-btn:hover {
  background: #354a35;
  border-color: #a3e635;
}

.complete-btn {
  background: transparent;
  border: 1px solid #53614f;
  color: #c7d3c2;
}

.complete-btn:hover {
  border-color: #a3e635;
  color: #a3e635;
}

.complete-btn.done {
  background: #293b20;
  border-color: #a3e635;
  color: #a3e635;
}

@media (max-width: 760px) {
  .exercise-art.has-photo {
    width: 112px;
    height: 100px;
    min-height: 100px;
  }

  .exercise-photo {
    min-height: 100px;
  }
}

@media (max-width: 460px) {
  .exercise-art.has-photo {
    width: 88px;
    height: 90px;
    min-height: 90px;
  }

  .exercise-photo {
    min-height: 90px;
  }

  .exercise-actions {
    gap: 5px;
  }

  .view-btn,
  .complete-btn {
    padding: 7px 8px;
    font-size: 11px;
  }
}
</style>