<script setup>
import { ref, watch } from "vue";
import {
  UserRound,
  SlidersHorizontal,
  Palette,
  Bell,
  RotateCcw,
  Save,
  Check,
  ShieldCheck,
} from "lucide-vue-next";
import { useWorkoutStore } from "../composables/useWorkoutStore";
const store = useWorkoutStore();
const name = ref(store.state.profile.name),
  goal = ref(store.state.profile.goal),
  level = ref(store.state.profile.level),
  units = ref(store.state.profile.units),
  reminder = ref(store.state.preferences.reminder),
  saved = ref(false);
function save() {
  store.state.profile = {
    name: name.value.trim() || "Athlete",
    goal: goal.value,
    level: level.value,
    units: units.value,
  };
  store.state.preferences.reminder = reminder.value;
  saved.value = true;
  setTimeout(() => (saved.value = false), 2200);
}
function reset() {
  if (
    window.confirm(
      "Reset all workout progress and history? This cannot be undone.",
    )
  )
    store.reset();
}
</script>
<template>
  <div class="page-intro">
    <div class="eyebrow muted-eyebrow">
      <SlidersHorizontal :size="14" /> MAKE IT YOURS
    </div>
    <h1>Settings<span class="title-period">.</span></h1>
    <p>Personalize your training experience and preferences.</p>
  </div>
  <div class="settings-layout">
    <div class="settings-main">
      <section class="panel settings-panel">
        <div class="settings-heading">
          <div class="settings-icon"><UserRound /></div>
          <div>
            <h2>Profile information</h2>
            <p>How you show up in your training space.</p>
          </div>
        </div>
        <div class="form-grid">
          <label class="form-field full-field"
            ><span>Display name</span
            ><input v-model="name" placeholder="Your name" /></label
          ><label class="form-field"
            ><span>Primary goal</span
            ><select v-model="goal">
              <option>Build muscle</option>
              <option>Get stronger</option>
              <option>Improve fitness</option>
              <option>Stay consistent</option>
            </select></label
          ><label class="form-field"
            ><span>Experience level</span
            ><select v-model="level">
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select></label
          >
        </div>
      </section>
      <section class="panel settings-panel">
        <div class="settings-heading">
          <div class="settings-icon"><SlidersHorizontal /></div>
          <div>
            <h2>Workout preferences</h2>
            <p>Set the defaults that work for you.</p>
          </div>
        </div>
        <div class="setting-row">
          <div>
            <strong>Measurement units</strong
            ><span>Choose how measurements are displayed.</span>
          </div>
          <select class="inline-select" v-model="units">
            <option>Metric</option>
            <option>Imperial</option>
          </select>
        </div>
        <div class="setting-row">
          <div>
            <strong>Workout reminders</strong
            ><span>Keep your training routine top of mind.</span>
          </div>
          <button
            class="toggle"
            :class="{ on: reminder }"
            role="switch"
            :aria-checked="reminder"
            @click="reminder = !reminder"
          >
            <i></i>
          </button>
        </div>
        <div class="setting-row">
          <div>
            <strong>Appearance</strong
            ><span>Keep the focused dark fitness theme.</span>
          </div>
          <span class="theme-chip"><span></span> Dark mode</span>
        </div>
        <button class="button button-primary save-button" @click="save">
          <Check v-if="saved" /><Save v-else />{{
            saved ? "Changes saved" : "Save preferences"
          }}
        </button>
      </section>
    </div>
    <aside class="settings-side">
      <section class="panel account-panel">
        <div class="account-emblem"><ShieldCheck :size="26" /></div>
        <span class="eyebrow muted-eyebrow">YOUR TRAINING SPACE</span>
        <h3>Built around your goals.</h3>
        <p>
          Your profile and workout progress are stored locally in this browser.
        </p>
        <div class="account-foot">
          <span>LOCAL STORAGE</span><span class="secure-dot"></span>
        </div>
      </section>
      <section class="panel danger-panel">
        <div class="settings-heading">
          <div class="settings-icon danger-icon"><RotateCcw /></div>
          <div>
            <h2>Reset progress</h2>
            <p>Start fresh whenever you need.</p>
          </div>
        </div>
        <p class="danger-copy">
          This clears completed exercises and workout history. Your profile and
          preferences will stay.
        </p>
        <button class="button button-danger" @click="reset">
          <RotateCcw :size="16" /> Reset workout progress
        </button>
      </section>
    </aside>
  </div>
</template>
