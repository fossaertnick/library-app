<script setup lang="ts">
import { ref, useTemplateRef } from 'vue';

// A barcode scanner types the code and presses Enter; the field empties itself for the next book
defineProps<{ label: string; button: string; disabled?: boolean }>();
const emit = defineEmits<{ scan: [barcode: string] }>();

const barcode = ref('');
const field = useTemplateRef('field');

function submit(): void {
  const code = barcode.value.trim();
  if (!code) return;
  emit('scan', code);
  barcode.value = '';
  field.value?.focus();
}
</script>

<template>
  <form class="row" @submit.prevent="submit">
    <input ref="field" v-model="barcode" :placeholder="label" :aria-label="label" autocomplete="off" />
    <button type="submit" class="primary" :disabled="disabled || !barcode.trim()">{{ button }}</button>
  </form>
</template>

<style scoped>
input {
  flex: 1;
  min-width: 200px;
}
</style>
