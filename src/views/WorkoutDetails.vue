
<script setup>
import { computed, ref } from "vue";
import { useRoute, RouterLink } from "vue-router";
import {
  ArrowLeft,
  Clock3,
  Dumbbell,
  Target,
  CheckCircle2,
  ArrowUpRight,
  X,
  Activity,
} from "lucide-vue-next";

import ExerciseCard from "../components/ExerciseCard.vue";
import { workouts } from "../data/workouts";
import { useWorkoutStore } from "../composables/useWorkoutStore";

const route = useRoute();
const store = useWorkoutStore();

const workout = computed(() =>
  workouts.find((w) => w.id === route.params.id)
);

const selectedExercise = ref(null);

// YouTube video states
const videoId = ref("");
const videoLoading = ref(false);
const videoError = ref("");

const videoCache = new Map();
let videoRequestNumber = 0;

const doneCount = computed(() =>
  workout.value
    ? (store.state.completed[workout.value.id] || []).length
    : 0
);

const percent = computed(() =>
  workout.value
    ? Math.round(
        (doneCount.value / workout.value.exercises.length) * 100
      )
    : 0
);

// Exercise images
const exerciseVisual = (name) => {
  const n = name.toLowerCase();

  if (n.includes("push-up")) {
    return {
      image:
        "https://images.unsplash.com/photo-1598971457999-ca4ef48a9a71?auto=format&fit=crop&w=1200&q=85",
      imageAlt: "Athlete demonstrating a push-up",
      imageCredit: "",
    };
  }

  if (n.includes("plank")) {
    return {
      image:
        "https://images.unsplash.com/photo-1790746404846-513ae5319c05?auto=format&fit=crop&w=1200&q=85",
      imageAlt: "Person demonstrating a plank",
      imageCredit: "",
    };
  }

  if (
    n.includes("squat") ||
    n.includes("lunge")
  ) {
    return {
      image:
        "https://images.unsplash.com/photo-1662385930032-d9286e02325f?auto=format&fit=crop&w=1200&q=85",
      imageAlt: "Athlete demonstrating a squat",
      imageCredit: "",
    };
  }

  if (
    n.includes("romanian deadlift") ||
    n.includes("deadlift")
  ) {
    return {
      image:
        "https://images.unsplash.com/photo-1790746517548-11e504912e11?auto=format&fit=crop&w=1200&q=85",
      imageAlt: "Athlete demonstrating a deadlift",
      imageCredit: "",
    };
  }

  return {
    image:
      "https://images.unsplash.com/photo-1641337221253-fdc7237f6b61?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Athlete training with dumbbells",
    imageCredit: "",
  };
};

// Search YouTube for an exercise demonstration
async function findExerciseVideo(exercise) {
  const requestNumber = ++videoRequestNumber;

  videoId.value = "";
  videoError.value = "";
  videoLoading.value = false;

  const cacheKey = exercise.name.toLowerCase();

  // Use cached video if available
  if (videoCache.has(cacheKey)) {
    videoId.value = videoCache.get(cacheKey);
    return;
  }

  const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;

  if (!apiKey) {
    videoError.value =
      "YouTube API key is missing. Please configure your .env file.";
    return;
  }

  videoLoading.value = true;

  try {
    const params = new URLSearchParams({
      part: "snippet",
      q: `${exercise.name} exercise proper form demonstration`,
      type: "video",
      videoEmbeddable: "true",
      maxResults: "5",
      order: "relevance",
      relevanceLanguage: "en",
      safeSearch: "strict",
      key: apiKey,
    });

    const response = await fetch(
      `https://www.googleapis.com/youtube/v3/search?${params}`
    );

    if (!response.ok) {
      const details = await response.json().catch(() => ({}));

      throw new Error(
        details?.error?.message ||
        `YouTube API error (${response.status})`
      );
    }

    const data = await response.json();

    const match = data.items?.find(
      (item) => item.id?.videoId
    );

    // Ignore old requests if another exercise was opened
    if (requestNumber !== videoRequestNumber) return;

    if (match) {
      videoId.value = match.id.videoId;
      videoCache.set(cacheKey, match.id.videoId);
    } else {
      videoError.value =
        "No exercise demonstration video was found.";
    }
  } catch (error) {
    if (requestNumber === videoRequestNumber) {
      videoError.value =
        error.message || "Unable to load YouTube video.";
    }
  } finally {
    if (requestNumber === videoRequestNumber) {
      videoLoading.value = false;
    }
  }
}

// Open exercise popup
const openExercise = (exercise) => {
  selectedExercise.value = exercise;
  findExerciseVideo(exercise);
};

// Close popup and stop video
const closeExercise = () => {
  selectedExercise.value = null;

  videoRequestNumber++;
  videoId.value = "";
  videoLoading.value = false;
  videoError.value = "";
};
</script>

<template>
  <div v-if="workout">
    <RouterLink to="/schedule" class="back-link">
      <ArrowLeft :size="16" />
      Back to schedule
    </RouterLink>

    <!-- Workout Banner -->
    <section
      class="detail-banner"
      :class="'tone-' + workout.accent"
    >
      <div>
        <div class="eyebrow">
          YOUR TRAINING SESSION · {{ workout.day.toUpperCase() }}
        </div>

        <h1>{{ workout.name }}<span>.</span></h1>

        <p>
          Focus on form, control every rep, and make each set count.
        </p>

        <div class="detail-meta">
          <span>
            <Target :size="16" />
            {{ workout.focus }}
          </span>

          <span>
            <Clock3 :size="16" />
            {{ workout.duration }} min
          </span>

          <span>
            <Dumbbell :size="16" />
            2 sets each
          </span>
        </div>
      </div>

      <div class="detail-badge">
        <span>{{ String(doneCount).padStart(2, "0") }}</span>
        <small>/ {{ workout.exercises.length }} DONE</small>
      </div>
    </section>

    <!-- Workout Progress -->
    <div class="detail-progress">
      <div>
        <strong>Session progress</strong>
        <span>
          {{ doneCount }} of {{ workout.exercises.length }}
          exercises completed
        </span>
      </div>

      <b>{{ percent }}%</b>

      <div class="progress-track">
        <i :style="{ width: percent + '%' }"></i>
      </div>
    </div>

    <!-- Exercise Heading -->
    <div class="section-heading exercise-heading">
      <div>
        <span class="eyebrow muted-eyebrow">
          YOUR WORKOUT
        </span>

        <h2>Exercise checklist</h2>
      </div>

      <span class="date-chip">
        Tap an exercise to view details
      </span>
    </div>

    <!-- Exercise List -->
    <div class="exercise-list">
      <ExerciseCard
        v-for="(e, i) in workout.exercises"
        :key="workout.id + '-' + i"
        :exercise="{
          name: e[0],
          reps: e[1],
          muscles: e[2],
          instructions: e[3],
          sets: 2,
          ...exerciseVisual(e[0]),
        }"
        :completed="store.isExerciseDone(workout.id + '-' + i)"
        @select="
          openExercise({
            name: e[0],
            reps: e[1],
            muscles: e[2],
            description: e[3],
            sets: 2,
            ...exerciseVisual(e[0]),
          })
        "
        @toggle="
          store.toggleExercise(workout.id, workout.id + '-' + i)
        "
      />
    </div>

    <!-- Completion Message -->
    <div v-if="percent === 100" class="completion-banner">
      <CheckCircle2 :size="23" />

      <div>
        <strong>Workout complete. Great work!</strong>
        <span>
          You showed up and finished strong. Recovery starts now.
        </span>
      </div>

      <RouterLink to="/progress" class="text-link">
        View progress
        <ArrowUpRight :size="15" />
      </RouterLink>
    </div>

    <!-- Exercise Details Modal -->
    <Teleport to="body">
      <Transition name="exercise-modal">
        <div
          v-if="selectedExercise"
          class="exercise-modal-backdrop"
          @click.self="closeExercise"
          @keydown.esc="closeExercise"
        >
          <section
            class="exercise-modal-card"
            role="dialog"
            aria-modal="true"
            :aria-label="selectedExercise.name"
          >
            <!-- Close Button -->
            <button
              class="exercise-modal-close"
              type="button"
              aria-label="Close exercise details"
              @click="closeExercise"
            >
              <X :size="20" />
            </button>

            <!-- YouTube Video Section -->
            <div class="exercise-modal-media">

              <!-- Loading -->
              <div
                v-if="videoLoading"
                class="video-state"
              >
                <span class="video-spinner"></span>

                <p>
                  Finding exercise demonstration...
                </p>
              </div>

              <!-- YouTube Player -->
              <iframe
                v-else-if="videoId"
                class="exercise-video"
                :src="
                  `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&playsinline=1`
                "
                :title="selectedExercise.name + ' demonstration'"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerpolicy="strict-origin-when-cross-origin"
                allowfullscreen
              ></iframe>

              <!-- Error -->
              <div
                v-else-if="videoError"
                class="video-state video-error"
              >
                <Activity :size="30" />

                <p>{{ videoError }}</p>

                <button
                  type="button"
                  class="video-retry"
                  @click="findExerciseVideo(selectedExercise)"
                >
                  Try again
                </button>
              </div>

              <!-- Fallback Image -->
              <img
                v-else
                class="exercise-modal-image"
                :src="selectedExercise.image"
                :alt="selectedExercise.imageAlt"
              />
            </div>

            <!-- Exercise Information -->
            <div class="exercise-modal-content">

              <span class="eyebrow muted-eyebrow">
                <Activity :size="13" />
                EXERCISE DETAILS
              </span>

              <h2>{{ selectedExercise.name }}</h2>

              <p class="exercise-modal-muscles">
                {{ selectedExercise.muscles }}
              </p>

              <p class="exercise-modal-description">
                {{ selectedExercise.description }}
              </p>

              <!-- Exercise Stats -->
              <div class="exercise-modal-meta">
                <span>
                  <Dumbbell :size="16" />
                  {{ selectedExercise.sets }} sets
                </span>

                <span>
                  <Target :size="16" />
                  {{ selectedExercise.reps }}
                </span>
              </div>

              <small
                v-if="!videoId"
                class="exercise-modal-credit"
              >
                {{ selectedExercise.imageCredit }}
              </small>

              <!-- Done Button -->
              <button
                class="button button-primary exercise-modal-done"
                type="button"
                @click="closeExercise"
              >
                Got it
              </button>

            </div>
          </section>
        </div>
      </Transition>
    </Teleport>
  </div>

  <!-- Workout Not Found -->
  <div v-else class="empty-state">
    <h2>Workout not found</h2>

    <p>This training plan may have moved.</p>

    <RouterLink to="/schedule" class="button button-primary">
      Back to schedule
    </RouterLink>
  </div>
</template>

<style>
/* Modal Background */
.exercise-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: grid;
  place-items: center;
  padding: 22px;
  background: rgba(4, 8, 5, 0.78);
  backdrop-filter: blur(8px);
}

/* Modal Card */
.exercise-modal-card {
  position: relative;
  width: min(100%, 540px);
  max-height: min(90vh, 820px);
  overflow: auto;
  border: 1px solid rgba(196, 230, 177, 0.16);
  border-radius: 22px;
  background: #172219;
  box-shadow: 0 28px 90px rgba(0, 0, 0, 0.55);
}

/* Close Button */
.exercise-modal-close {
  position: absolute;
  z-index: 2;
  top: 14px;
  right: 14px;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  background: rgba(10, 16, 11, 0.76);
  color: #fff;
  cursor: pointer;
}

/* Video Container */
.exercise-modal-media {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: #101711;
}

/* YouTube Video */
.exercise-video {
  display: block;
  width: 100%;
  height: 100%;
  border: none;
}

/* Fallback Image */
.exercise-modal-image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Loading and Error States */
.video-state {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 25px;
  text-align: center;
  color: #dce8d8;
}

.video-state p {
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
}

.video-spinner {
  width: 35px;
  height: 35px;
  border: 3px solid rgba(163, 230, 53, 0.2);
  border-top-color: #a3e635;
  border-radius: 50%;
  animation: video-spin 0.8s linear infinite;
}

@keyframes video-spin {
  to {
    transform: rotate(360deg);
  }
}

.video-error {
  color: #dce8d8;
}

.video-error svg {
  color: #a3e635;
}

.video-retry {
  padding: 9px 18px;
  border: 1px solid #a3e635;
  border-radius: 8px;
  background: #293b20;
  color: #d7f4a5;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.video-retry:hover {
  background: #354a35;
}

/* Modal Content */
.exercise-modal-content {
  padding: 25px 28px 28px;
}

.exercise-modal-content .eyebrow {
  display: flex;
  align-items: center;
  gap: 7px;
}

.exercise-modal-content h2 {
  margin: 12px 0 7px;
  color: #f4f7f1;
  font-size: clamp(25px, 5vw, 34px);
  line-height: 1.12;
}

.exercise-modal-muscles {
  margin: 0;
  color: #b6e77d;
  font-size: 14px;
  font-weight: 700;
}

.exercise-modal-description {
  margin: 18px 0;
  color: #d0d8ce;
  font-size: 15px;
  line-height: 1.75;
}

/* Exercise Stats */
.exercise-modal-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 18px 0;
}

.exercise-modal-meta span {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 12px;
  border: 1px solid rgba(196, 230, 177, 0.15);
  border-radius: 10px;
  color: #e4ebdf;
  font-size: 13px;
}

.exercise-modal-credit {
  display: block;
  color: #8f9d8d;
  font-size: 11px;
}

/* Got It Button */
.exercise-modal-done {
  width: 100%;
  margin-top: 20px;
  justify-content: center;
}

/* Animation */
.exercise-modal-enter-active,
.exercise-modal-leave-active {
  transition: opacity 0.2s ease;
}

.exercise-modal-enter-active .exercise-modal-card,
.exercise-modal-leave-active .exercise-modal-card {
  transition: transform 0.2s ease;
}

.exercise-modal-enter-from,
.exercise-modal-leave-to {
  opacity: 0;
}

.exercise-modal-enter-from .exercise-modal-card,
.exercise-modal-leave-to .exercise-modal-card {
  transform: translateY(12px) scale(0.98);
}

/* Responsive */
@media (max-width: 560px) {
  .exercise-modal-backdrop {
    padding: 12px;
    align-items: end;
  }

  .exercise-modal-card {
    border-radius: 20px;
    max-height: 88vh;
  }

  .exercise-modal-content {
    padding: 21px;
  }

  .exercise-modal-close {
    top: 10px;
    right: 10px;
  }
}
</style>
