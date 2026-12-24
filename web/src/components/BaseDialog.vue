<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue';

defineProps<{ title: string }>();
const emit = defineEmits<{ close: [] }>();

const dialog = useTemplateRef('dialog');
onMounted(() => dialog.value?.showModal());
</script>

<template>
  <!-- the browser closes a dialog on Escape; the parent then removes it -->
  <dialog ref="dialog" @close="emit('close')">
    <div class="spread">
      <h2>{{ title }}</h2>
      <button type="button" class="link" aria-label="Close" @click="emit('close')">✕</button>
    </div>
    <slot />
  </dialog>
</template>

<style scoped>
dialog {
  width: min(520px, 92vw);
  padding: 1.2rem 1.5rem 1.5rem;
  border: none;
  border-radius: 12px;
  box-shadow: 0 20px 60px rgb(0 0 0 / 30%);
}

dialog::backdrop {
  background: rgb(23 63 61 / 45%);
}

h2 {
  margin: 0 0 0.6rem;
}
</style>
