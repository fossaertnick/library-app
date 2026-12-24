<script setup lang="ts">
defineProps<{ label: string; value: number; alert?: boolean }>();
</script>

<template>
  <div class="card" :class="{ alert }">
    <strong>{{ value }}</strong>
    <span class="muted small">{{ label }}</span>
  </div>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
}

strong {
  font-size: 1.9rem;
}

.alert strong {
  color: var(--danger);
}
</style>
