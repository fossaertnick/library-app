<script setup lang="ts">
import type { CheckedCopy } from '../../types/shelves';

defineProps<{ title: string; copies: CheckedCopy[] }>();
</script>

<template>
  <section v-if="copies.length">
    <h2>{{ title }} ({{ copies.length }})</h2>
    <ul>
      <li v-for="copy in copies" :key="copy.id">{{ copy.title }} <span class="muted small">{{ copy.barcode }}</span></li>
    </ul>
  </section>
</template>
