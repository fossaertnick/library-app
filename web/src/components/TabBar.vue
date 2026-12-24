<script setup lang="ts" generic="T extends string">
defineProps<{ tabs: { value: T; label: string }[] }>();
const active = defineModel<T>({ required: true });
</script>

<template>
  <div class="tabs" role="tablist">
    <button
      v-for="tab in tabs"
      :key="tab.value"
      type="button"
      role="tab"
      :aria-selected="active === tab.value"
      :class="{ active: active === tab.value }"
      @click="active = tab.value"
    >
      {{ tab.label }}
    </button>
  </div>
</template>

<style scoped>
.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.2rem;
  margin: 1rem 0;
  border-bottom: 1px solid var(--line);
}

button {
  background: none;
  border: none;
  border-bottom: 3px solid transparent;
  border-radius: 0;
}

.active {
  font-weight: 600;
  border-bottom-color: var(--accent);
}
</style>
