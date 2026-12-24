<script setup>
import { Menu, Bell, ChevronRight } from "lucide-vue-next";
import { useRoute } from "vue-router";
defineEmits(["menu"]);
const route = useRoute();
const titles = {
  "/": "Overview",
  "/schedule": "Workout schedule",
  "/exercises": "Exercise library",
  "/progress": "Your progress",
  "/settings": "Settings",
};
</script>
<template>
  <header class="topbar">
    <button class="icon-btn menu-trigger" @click="$emit('menu')">
      <Menu />
    </button>
    <div class="breadcrumbs">
      <span>Workspace</span><ChevronRight :size="14" /><strong>{{
        route.path.startsWith("/workouts/")
          ? "Workout details"
          : titles[route.path] || "Overview"
      }}</strong>
    </div>
    <div class="top-actions">
      <span class="today-label">{{
        new Date().toLocaleDateString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
        })
      }}</span
      ><button class="icon-btn notification" aria-label="Notifications">
        <Bell :size="18" /><i></i>
      </button>
      <div class="avatar small-avatar">AM</div>
    </div>
  </header>
</template>
