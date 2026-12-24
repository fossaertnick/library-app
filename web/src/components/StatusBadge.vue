<script setup lang="ts">
export type Tone = 'neutral' | 'good' | 'warning' | 'bad';

withDefaults(defineProps<{ tone?: Tone }>(), { tone: 'neutral' });
</script>

<template>
  <span class="badge" :class="tone"><slot /></span>
</template>

<style scoped>
.badge {
  display: inline-block;
  padding: 0.1rem 0.55rem;
  font-size: 0.78rem;
  font-weight: 600;
  white-space: nowrap;
  background: var(--line);
  border-radius: 999px;
}

.good {
  color: var(--success);
  background: var(--success-soft);
}

.warning {
  color: var(--warning);
  background: var(--warning-soft);
}

.bad {
  color: var(--danger);
  background: var(--danger-soft);
}
</style>
