<script setup>
import { ref } from "vue";
import Sidebar from "./components/Sidebar.vue";
import Topbar from "./components/Topbar.vue";
const menuOpen = ref(false);
</script>
<template>
  <div class="app-shell">
    <Sidebar :open="menuOpen" @close="menuOpen = false" />
    <div class="main-shell">
      <Topbar @menu="menuOpen = !menuOpen" />
      <main class="page-content"><RouterView /></main>
      <footer class="app-footer">
        <span>© 2026 My Muscle Plan</span
        ><span>Built for progress, not perfection <b>✦</b></span>
      </footer>
    </div>
  </div>
</template>
