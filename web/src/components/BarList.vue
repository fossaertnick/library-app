<script setup lang="ts">
import { computed } from 'vue';

export interface Bar {
  label: string;
  value: number;
  color?: string;
  to?: string;
}

const props = defineProps<{ bars: Bar[] }>();
const highest = computed(() => Math.max(1, ...props.bars.map((bar) => bar.value)));
</script>

<template>
  <ul class="plain">
    <li v-for="bar in bars" :key="bar.label">
      <RouterLink v-if="bar.to" :to="bar.to">{{ bar.label }}</RouterLink>
      <span v-else>{{ bar.label }}</span>
      <span class="track">
        <span class="fill" :style="{ width: `${(bar.value / highest) * 100}%`, background: bar.color }"></span>
      </span>
      <span class="value">{{ bar.value }}</span>
    </li>
  </ul>
</template>

<style scoped>
li {
  display: grid;
  grid-template-columns: minmax(100px, 220px) 1fr 40px;
  align-items: center;
  gap: 0.8rem;
  padding: 0.25rem 0;
}

.track {
  height: 12px;
  background: var(--background);
  border-radius: 6px;
  overflow: hidden;
}

.fill {
  display: block;
  height: 100%;
  background: var(--accent);
}

.value {
  text-align: right;
  font-variant-numeric: tabular-nums;
}
</style>
