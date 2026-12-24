<script setup lang="ts">
defineProps<{ title: string; subtitle?: string; back?: { to: string; label: string } }>();
</script>

<template>
  <header>
    <RouterLink v-if="back" :to="back.to" class="small">← {{ back.label }}</RouterLink>
    <div class="spread">
      <div>
        <h1>{{ title }}</h1>
        <p v-if="subtitle" class="muted">{{ subtitle }}</p>
      </div>
      <div class="row"><slot /></div>
    </div>
  </header>
</template>

<style scoped>
header {
  margin-bottom: 1rem;
}

p {
  margin: 0.2rem 0 0;
}
</style>
