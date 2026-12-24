<script setup lang="ts">
import SideMenu from './components/SideMenu.vue';
</script>

<template>
  <div class="layout">
    <SideMenu />
    <main>
      <RouterView :key="$route.path" />
    </main>
  </div>
</template>

<style scoped>
.layout {
  display: grid;
  grid-template-columns: 220px 1fr;
  min-height: 100vh;
}

main {
  padding: 1.5rem 2rem 4rem;
  max-width: 1200px;
}

@media (max-width: 800px) {
  .layout {
    grid-template-columns: 1fr;
  }

  main {
    padding: 1rem;
  }
}
</style>
