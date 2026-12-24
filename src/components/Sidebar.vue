<script setup>
import { computed } from "vue";
import {
  Dumbbell,
  LayoutDashboard,
  CalendarDays,
  Library,
  ChartNoAxesCombined,
  Settings,
  X,
} from "lucide-vue-next";
import { useRoute } from "vue-router";
import { useWorkoutStore } from "../composables/useWorkoutStore";
defineProps({ open: Boolean });
defineEmits(["close"]);
const route = useRoute();
const store = useWorkoutStore();
const initials = computed(() =>
  store.state.profile.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase(),
);
const links = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/schedule", label: "Workout schedule", icon: CalendarDays },
  { to: "/exercises", label: "Exercise library", icon: Library },
  { to: "/progress", label: "Progress", icon: ChartNoAxesCombined },
  { to: "/settings", label: "Settings", icon: Settings },
];
</script>
<template>
  <div v-if="open" class="mobile-scrim" @click="$emit('close')"></div>
  <aside class="sidebar" :class="{ 'sidebar-open': open }">
    <div class="brand">
      <div class="brand-mark"><Dumbbell :size="22" /></div>
      <span
        >my muscle<span class="brand-light">plan</span
        ><small>TRAIN WITH PURPOSE</small></span
      ><button class="icon-btn close-menu" @click="$emit('close')">
        <X />
      </button>
    </div>
    <div class="nav-caption">WORKSPACE</div>
    <nav class="side-nav">
      <RouterLink
        v-for="item in links"
        :key="item.to"
        :to="item.to"
        class="nav-link"
        :class="{
          active:
            route.path === item.to ||
            (item.to === '/schedule' && route.path.startsWith('/workouts/')),
        }"
        @click="$emit('close')"
      >
        <component :is="item.icon" :size="19" /><span>{{ item.label }}</span
        ><span v-if="item.to === '/'" class="nav-dot"></span>
      </RouterLink>
    </nav>
    <div class="sidebar-bottom">
      <div class="coach-card">
        <div class="coach-icon">✦</div>
        <strong>Consistency wins.</strong>
        <p>Small steps. Stronger every day.</p>
      </div>
      <RouterLink to="/settings" class="profile-row" @click="$emit('close')"
        ><div class="avatar">{{ initials }}</div>
        <div class="profile-copy">
          <strong>{{ store.state.profile.name }}</strong
          ><span>{{ store.state.profile.level }} · Member</span>
        </div>
        <span class="online-dot"></span
      ></RouterLink>
    </div>
  </aside>
</template>
