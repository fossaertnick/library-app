<script setup lang="ts">
defineProps<{ message: string }>();
</script>

<template>
  <p v-if="message" class="error" role="alert">{{ message }}</p>
</template>

<style scoped>
.error {
  margin: 0.8rem 0;
  padding: 0.6rem 0.9rem;
  color: var(--danger);
  background: var(--danger-soft);
  border-radius: 8px;
}
</style>
