<script setup>
defineProps({
  label: String,
  value: [String, Number],
  note: String,
  icon: Object,
  trend: String,
});
</script>
<template>
  <article class="stat-card">
    <div class="stat-top">
      <span>{{ label }}</span
      ><span class="stat-icon"><component :is="icon" :size="19" /></span>
    </div>
    <div class="stat-value">{{ value }}</div>
    <div class="stat-note">
      <span v-if="trend" class="trend">{{ trend }}</span
      >{{ note }}
    </div>
  </article>
</template>
