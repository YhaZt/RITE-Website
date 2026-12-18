<script setup>
import { computed, nextTick, watch } from "vue";
import { useRoute } from "vue-router";
import Navbar from "@/components/Navbar.vue";
import Footer from "@/components/Footer.vue";

const route = useRoute();
const isAdminRoute = computed(() => route.path.startsWith("/admin"));

// SPA navigation moves keyboard/screen-reader focus to the page content so
// users are not stranded at the top of the header after every route change.
watch(
  () => route.fullPath,
  async () => {
    await nextTick();
    const main = document.getElementById("main-content");
    if (main) main.focus({ preventScroll: true });
  }
);
</script>

<template>
  <div class="app-container">
    <a class="skip-link" href="#main-content">Skip to content</a>
    <Navbar v-if="!isAdminRoute" />
    <router-view />
    <Footer v-if="!isAdminRoute" />
  </div>
</template>

<style>
*, *::before, *::after {
  box-sizing: border-box;
}

html, body {
  margin: 0;
  padding: 0;
  overflow-x: hidden;
  width: 100%;
}

.app-container {
  overflow-x: hidden;
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
</style>
