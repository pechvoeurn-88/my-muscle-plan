```vue
<script setup>
import { ref, computed } from "vue";
import {
  Search,
  SlidersHorizontal,
  Dumbbell,
  X,
  BookOpen,
  Eye,
  Check,
} from "lucide-vue-next";

import ExerciseCard from "../components/ExerciseCard.vue";
import { allExercises } from "../data/workouts";
import { useWorkoutStore } from "../composables/useWorkoutStore";

const query = ref("");
const muscle = ref("All muscles");
const type = ref("All workouts");
const selected = ref(null);
const videoId = ref("");
const videoLoading = ref(false);
const videoError = ref("");
const videoCache = new Map();
let videoRequestNumber = 0;

const store = useWorkoutStore();

// YouTube Data API key is read from .env (VITE_YOUTUBE_API_KEY).
async function findExerciseVideo(exercise) {
  const requestNumber = ++videoRequestNumber;
  videoId.value = "";
  videoError.value = "";

  const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;
  if (!apiKey) {
    videoError.value = "YouTube API key is missing. Add VITE_YOUTUBE_API_KEY to your .env file.";
    return;
  }

  const cacheKey = exercise.name.toLowerCase();
  if (videoCache.has(cacheKey)) {
    videoId.value = videoCache.get(cacheKey);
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
      regionCode: "KH",
      safeSearch: "strict",
      key: apiKey,
    });

    const response = await fetch(
      `https://www.googleapis.com/youtube/v3/search?${params.toString()}`
    );
    if (!response.ok) {
      const details = await response.json().catch(() => ({}));
      throw new Error(details?.error?.message || `YouTube API error (${response.status})`);
    }

    const data = await response.json();
    const match = data.items?.find((item) => item.id?.videoId);
    if (requestNumber !== videoRequestNumber) return;

    if (match) {
      videoId.value = match.id.videoId;
      videoCache.set(cacheKey, match.id.videoId);
    } else {
      videoError.value = "No embeddable demonstration video was found for this exercise.";
    }
  } catch (error) {
    if (requestNumber === videoRequestNumber) {
      videoError.value = error.message || "Unable to load a video. Please try again.";
    }
  } finally {
    if (requestNumber === videoRequestNumber) videoLoading.value = false;
  }
}

// Image fallbacks by exercise category
const exerciseImages = {
  chest: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&q=85",
  back: "https://images.unsplash.com/photo-1534368270820-9de3d8053204?w=800&q=85",
  shoulders: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=800&q=85",
  arms: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=800&q=85",
  legs: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&q=85",
  abs: "https://images.unsplash.com/photo-1517838277536-f2c6f6e3b5c9?w=800&q=85",
  general: "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800&q=85",
};

function getExerciseImage(exercise) {
  // Keep the original image if one already exists
  if (exercise.image) return exercise.image;

  const name = (exercise.name || "").toLowerCase();
  const muscles = (exercise.muscles || "").toLowerCase();

  if (
    name.includes("squat") ||
    name.includes("lunge") ||
    name.includes("leg") ||
    muscles.includes("quadriceps") ||
    muscles.includes("hamstrings") ||
    muscles.includes("glutes") ||
    muscles.includes("calves")
  ) {
    return exerciseImages.legs;
  }

  if (
    name.includes("chest") ||
    name.includes("push-up") ||
    name.includes("push up") ||
    name.includes("bench") ||
    muscles.includes("chest")
  ) {
    return exerciseImages.chest;
  }

  if (
    name.includes("row") ||
    name.includes("pull") ||
    name.includes("deadlift") ||
    muscles.includes("back")
  ) {
    return exerciseImages.back;
  }

  if (
    name.includes("shoulder") ||
    name.includes("press") ||
    name.includes("raise") ||
    muscles.includes("shoulders")
  ) {
    return exerciseImages.shoulders;
  }

  if (
    name.includes("curl") ||
    name.includes("tricep") ||
    name.includes("bicep") ||
    muscles.includes("biceps") ||
    muscles.includes("triceps")
  ) {
    return exerciseImages.arms;
  }

  if (
    name.includes("plank") ||
    name.includes("crunch") ||
    name.includes("sit-up") ||
    muscles.includes("abs")
  ) {
    return exerciseImages.abs;
  }

  return exerciseImages.general;
}

// Give every exercise an image
const exercisesWithImages = computed(() =>
  allExercises.map((exercise) => ({
    ...exercise,
    image: getExerciseImage(exercise),
  }))
);

const muscles = [
  "All muscles",
  "Chest",
  "Back",
  "Shoulders",
  "Biceps",
  "Triceps",
  "Quadriceps",
  "Hamstrings",
  "Glutes",
  "Calves",
  "Abs",
];

const types = [
  "All workouts",
  "Push A",
  "Pull A",
  "Legs A",
  "Push B",
  "Pull B",
  "Legs B",
];

const filtered = computed(() =>
  exercisesWithImages.value.filter((e) => {
    const search = query.value.toLowerCase();

    const matchesSearch =
      e.name.toLowerCase().includes(search) ||
      (e.muscles || "").toLowerCase().includes(search);

    const matchesMuscle =
      muscle.value === "All muscles" ||
      (e.muscles || "")
        .toLowerCase()
        .includes(muscle.value.toLowerCase());

    const matchesType =
      type.value === "All workouts" ||
      e.workout === type.value;

    return matchesSearch && matchesMuscle && matchesType;
  })
);

function resetFilters() {
  query.value = "";
  muscle.value = "All muscles";
  type.value = "All workouts";
}

function openExercise(exercise) {
  selected.value = exercise;
  findExerciseVideo(exercise);
}

function closeExercise() {
  selected.value = null;
  videoRequestNumber += 1;
  videoId.value = ""; // Removing the iframe stops playback.
  videoLoading.value = false;
  videoError.value = "";
}
</script>

<template>
  <div class="exercise-library">

    <!-- PAGE INTRO -->
    <div class="page-intro">
      <div class="eyebrow muted-eyebrow">
        <BookOpen :size="14" />
        KNOW YOUR MOVEMENTS
      </div>

      <h1>
        Exercise library<span class="title-period">.</span>
      </h1>

      <p>
        Explore your movements, learn proper form, and train with confidence.
      </p>
    </div>

    <!-- SEARCH AND FILTERS -->
    <div class="library-toolbar">
      <label class="search-box">
        <Search :size="18" />

        <input
          v-model="query"
          placeholder="Search exercises..."
          aria-label="Search exercises"
        />

        <button
          v-if="query"
          type="button"
          class="clear-search"
          @click="query = ''"
          aria-label="Clear search"
        >
          <X :size="15" />
        </button>
      </label>

      <label class="filter-select">
        <SlidersHorizontal :size="16" />

        <select v-model="muscle" aria-label="Filter by muscle group">
          <option v-for="m in muscles" :key="m" :value="m">
            {{ m }}
          </option>
        </select>
      </label>

      <label class="filter-select">
        <Dumbbell :size="16" />

        <select v-model="type" aria-label="Filter by workout type">
          <option v-for="t in types" :key="t" :value="t">
            {{ t }}
          </option>
        </select>
      </label>
    </div>

    <!-- RESULTS -->
    <div class="results-line">
      <span>
        <strong>{{ filtered.length }}</strong>
        movements found
      </span>

      <button class="reset-filters" type="button" @click="resetFilters">
        Reset filters
      </button>
    </div>

    <!-- EXERCISE GRID -->
    <div v-if="filtered.length" class="library-grid">
      <div v-for="e in filtered" :key="e.id" class="library-item">

        <ExerciseCard
          :exercise="e"
          :completed="store.isExerciseDone(e.id)"
          compact
          @toggle="store.toggleExercise(e.workoutId, e.id)"
          @select="openExercise(e)"
        />

        

      </div>
    </div>

    <!-- EMPTY STATE -->
    <div v-else class="empty-state">
      <Search :size="30" />

      <h2>No exercises found</h2>

      <p>Try another name or adjust your filters.</p>

      <button
        class="button button-primary"
        type="button"
        @click="resetFilters"
      >
        Clear filters
      </button>
    </div>

    <!-- EXERCISE DETAILS POPUP -->
    <Teleport to="body">
      <Transition name="modal">
        <div
          v-if="selected"
          class="modal-backdrop"
          @click.self="closeExercise"
          @keydown.esc="closeExercise"
        >
          <div
            class="instruction-modal"
            role="dialog"
            aria-modal="true"
            :aria-label="selected.name + ' details'"
          >

            <!-- CLOSE BUTTON -->
            <button
              class="modal-close"
              type="button"
              @click="closeExercise"
              aria-label="Close popup"
            >
              <X :size="21" />
            </button>

            <!-- HEADER -->
            <div class="modal-header">
              <div class="eyebrow muted-eyebrow">
                <BookOpen :size="14" />
                EXERCISE DETAILS
              </div>

              <span class="modal-number">MOVEMENT GUIDE</span>
            </div>

            <!-- EXERCISE VIDEO PLAYER -->
            <div class="modal-video-wrap">
              <div v-if="videoLoading" class="video-state">
                <span class="video-spinner"></span>
                <p>Finding an exercise demonstration...</p>
              </div>

              <iframe
                v-else-if="videoId"
                class="exercise-video"
                :src="`https://www.youtube-nocookie.com/embed/${videoId}?rel=0&playsinline=1`"
                :title="selected.name + ' exercise demonstration'"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerpolicy="strict-origin-when-cross-origin"
                allowfullscreen
              ></iframe>

              <div v-else-if="videoError" class="video-state video-error">
                <p>{{ videoError }}</p>
                <button type="button" class="video-retry" @click="findExerciseVideo(selected)">
                  Try again
                </button>
              </div>

              <img
                v-else
                class="video-placeholder-image"
                :src="selected.image"
                :alt="selected.imageAlt || selected.name"
              />
            </div>

            <!-- CONTENT -->
            <div class="modal-content">

              <h2>{{ selected.name }}</h2>

              <p class="modal-subtitle">
                {{ selected.muscles }}
              </p>

              <!-- STATS -->
              <div class="modal-stats">
                <div class="stat-card">
                  <Dumbbell :size="17" />
                  <span class="stat-label">Sets</span>
                  <strong>{{ selected.sets || 2 }}</strong>
                </div>

                <div class="stat-card">
                  <Check :size="17" />
                  <span class="stat-label">Repetitions</span>
                  <strong>{{ selected.reps || "N/A" }}</strong>
                </div>

                <div class="stat-card">
                  <BookOpen :size="17" />
                  <span class="stat-label">Workout</span>
                  <strong>{{ selected.workout || "General" }}</strong>
                </div>
              </div>

              <!-- INSTRUCTIONS -->
              <div class="modal-description">
                <h3>How to perform</h3>

                <p>
                  {{
                    selected.instructions ||
                    "No instructions available yet."
                  }}
                </p>
              </div>

              <!-- ACTIONS -->
              <div class="modal-actions">
                <RouterLink
                  :to="'/workouts/' + selected.workoutId"
                  class="button button-primary modal-action"
                  @click="closeExercise"
                >
                  Open workout plan ↗
                </RouterLink>

                <button
                  class="modal-done-btn"
                  type="button"
                  @click="closeExercise"
                >
                  Close
                </button>
              </div>

            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

  </div>
</template>

<style scoped>

.exercise-library {
  width: 100%;
}

/* ================================
   TOOLBAR
================================ */

.library-toolbar {
  display: flex;
  gap: 12px;
  margin: 28px 0 18px;
  flex-wrap: wrap;
}

.search-box,
.filter-select {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #19251d;
  border: 1px solid #344635;
  border-radius: 10px;
  padding: 0 14px;
  color: #a3e635;
}

.search-box {
  flex: 1;
  min-width: 200px;
}

.search-box input {
  width: 100%;
  height: 46px;
  background: transparent;
  border: none;
  outline: none;
  color: white;
  font-size: 14px;
}

.search-box input::placeholder {
  color: #829080;
}

.clear-search {
  display: grid;
  place-items: center;
  border: none;
  background: transparent;
  color: #a3e635;
  cursor: pointer;
}

.filter-select {
  min-width: 155px;
}

.filter-select select {
  width: 100%;
  height: 46px;
  background: transparent;
  border: none;
  outline: none;
  color: white;
  cursor: pointer;
}

.filter-select select option {
  background: #19251d;
  color: white;
}

/* ================================
   RESULTS
================================ */

.results-line {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  color: #a5b1a2;
  font-size: 13px;
}

.results-line strong {
  color: #a3e635;
}

.reset-filters {
  border: none;
  background: transparent;
  color: #a3e635;
  cursor: pointer;
  font-size: 13px;
}

/* ================================
   EXERCISE GRID
================================ */

.library-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.library-item {
  min-width: 0;
}

.instruction-link {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin: 10px 0 0 8px;
  padding: 6px 0;
  border: none;
  background: transparent;
  color: #a3e635;
  font-size: 12px;
  cursor: pointer;
}

.instruction-link:hover {
  color: white;
}

/* ================================
   EMPTY STATE
================================ */

.empty-state {
  padding: 70px 20px;
  text-align: center;
  color: #a5b1a2;
}

.empty-state h2 {
  margin: 18px 0 8px;
  color: white;
}

.empty-state p {
  margin-bottom: 20px;
}

/* ================================
   POPUP BACKDROP
================================ */

.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 9999;

  display: flex;
  justify-content: center;
  align-items: center;

  padding: 12px;

  background: rgba(0, 0, 0, 0.84);
  backdrop-filter: blur(9px);

  overflow: hidden;
}

/* ================================
   POPUP CARD
   FIXED - NO SCROLLING
================================ */

.instruction-modal {
  position: relative;

  display: flex;
  flex-direction: column;

  width: min(100%, 510px);
  max-height: calc(100dvh - 24px);

  overflow: hidden;

  background: #19251d;
  border: 1px solid #344635;
  border-radius: 18px;

  color: white;

  box-shadow: 0 25px 80px rgba(0, 0, 0, 0.5);
}

/* ================================
   MODAL HEADER
================================ */

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;

  flex-shrink: 0;

  padding: 12px 20px 10px;
  padding-right: 60px;
}

.modal-number {
  color: #81917d;
  font-size: 9px;
  letter-spacing: 1px;
}

/* ================================
   CLOSE BUTTON
================================ */

.modal-close {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 5;

  display: grid;
  place-items: center;

  width: 36px;
  height: 36px;

  border-radius: 10px;
  border: 1px solid #40513e;

  background: #253329;
  color: white;

  cursor: pointer;
  transition: 0.2s;
}

.modal-close:hover {
  background: #a3e635;
  color: #101411;
}

/* ================================
   IMAGE
================================ */

.modal-image {
  width: 100%;
  height: clamp(110px, 23vh, 190px);

  overflow: hidden;
  background: #202b22;
}

.modal-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* ================================
   YOUTUBE VIDEO PLAYER
================================ */

.modal-video-wrap {
  position: relative;

  width: 100%;
  aspect-ratio: 16 / 9;

  max-height: 32vh;
  flex-shrink: 1;

  background: #080d09;
  overflow: hidden;
}

.exercise-video,
.video-placeholder-image {
  display: block;

  width: 100%;
  height: 100%;

  min-height: 0;

  border: 0;
  object-fit: cover;
}

.video-state {
  position: absolute;
  inset: 0;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  gap: 12px;
  padding: 15px;

  color: #c7d3c2;
  text-align: center;
  font-size: 13px;
}

.video-state p {
  margin: 0;
}

/* Loading animation */

.video-spinner {
  width: 30px;
  height: 30px;

  border: 3px solid #40513e;
  border-top-color: #a3e635;

  border-radius: 50%;

  animation: video-spin 0.8s linear infinite;
}

@keyframes video-spin {
  to {
    transform: rotate(360deg);
  }
}

/* Video error */

.video-error p {
  color: #e3c5b8;
}

.video-retry {
  padding: 8px 14px;

  border: 1px solid #718b50;
  border-radius: 8px;

  background: #29382c;
  color: #d7f4a5;

  cursor: pointer;
}

/* ================================
   MODAL CONTENT
================================ */

.modal-content {
  padding: 13px 20px 16px;

  flex-shrink: 1;
  min-height: 0;

  overflow: hidden;
}

.modal-content h2 {
  font-size: 24px;
  line-height: 1.2;

  margin: 0 0 5px;
}

.modal-subtitle {
  color: #a3e635;
  font-size: 12px;

  margin: 0 0 12px;
}

/* ================================
   STATS
================================ */

.modal-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));

  gap: 8px;
  margin-bottom: 12px;
}

.stat-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;

  gap: 4px;
  padding: 10px;

  background: #111a14;
  border: 1px solid #2e3d30;
  border-radius: 10px;

  color: #a3e635;

  min-width: 0;
}

.stat-label {
  color: #9baa96;
  font-size: 10px;
}

.stat-card strong {
  color: white;
  font-size: 12px;
  word-break: break-word;
}

/* ================================
   DESCRIPTION
================================ */

.modal-description {
  padding: 11px 14px;

  background: #111a14;
  border: 1px solid #2e3d30;
  border-radius: 10px;

  margin-bottom: 12px;
}

.modal-description h3 {
  color: #a3e635;
  font-size: 13px;
  margin: 0 0 6px;
}

.modal-description p {
  color: #bdcabb;
  font-size: 12px;
  line-height: 1.45;

  margin: 0;

  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;

  overflow: hidden;
}

/* ================================
   ACTION BUTTONS
================================ */

.modal-actions {
  display: flex;
  gap: 9px;
}

.modal-action {
  flex: 1;

  display: flex;
  justify-content: center;
  align-items: center;

  padding: 11px;
  font-size: 12px;
}

.modal-done-btn {
  padding: 11px 18px;

  background: transparent;
  border: 1px solid #40513e;
  border-radius: 9px;

  color: #c5d1c1;
  cursor: pointer;
}

.modal-done-btn:hover {
  background: #253329;
}

/* ================================
   MODAL TRANSITION
================================ */

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.25s ease;
}

.modal-enter-active .instruction-modal,
.modal-leave-active .instruction-modal {
  transition: transform 0.25s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .instruction-modal,
.modal-leave-to .instruction-modal {
  transform: translateY(15px) scale(0.97);
}

/* ================================
   RESPONSIVE TABLET
================================ */

@media (max-width: 900px) {
  .library-grid {
    grid-template-columns: 1fr;
  }
}

/* ================================
   RESPONSIVE MOBILE
================================ */

@media (max-width: 600px) {

  .library-toolbar {
    flex-direction: column;
  }

  .search-box,
  .filter-select {
    width: 100%;
  }

  .instruction-modal {
    width: 100%;
    max-height: calc(100dvh - 24px);

    border-radius: 15px;
    overflow: hidden;
  }

  .modal-header {
    padding: 10px 16px;
    padding-right: 55px;
  }

  .modal-video-wrap {
    max-height: 28vh;
  }

  .modal-content {
    padding: 10px 16px 12px;
  }

  .modal-content h2 {
    font-size: 21px;
  }

  .modal-stats {
    gap: 6px;
  }

  .stat-card {
    padding: 8px;
  }

  .modal-description {
    padding: 9px 10px;
  }

  .modal-done-btn {
    padding: 10px 13px;
  }
}

/* ================================
   SHORT SCREENS
================================ */

@media (max-height: 650px) {
  .instruction-modal {
    max-height: calc(100dvh - 16px);
  }

  .modal-header {
    padding-top: 7px;
    padding-bottom: 7px;
  }

  .modal-video-wrap {
    max-height: 27vh;
  }

  .modal-content {
    padding-top: 8px;
    padding-bottom: 9px;
  }

  .modal-content h2 {
    font-size: 20px;
  }

  .modal-subtitle {
    margin-bottom: 7px;
  }

  .modal-stats {
    margin-bottom: 7px;
  }

  .modal-description {
    margin-bottom: 7px;
  }
}

</style>
