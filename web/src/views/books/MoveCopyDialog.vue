<script setup lang="ts">
import { ref } from 'vue';
import { copiesApi } from '../../api/books';
import BaseDialog from '../../components/BaseDialog.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import { useAction } from '../../composables/useAction';
import type { CopyOfBook } from '../../types/books';
import ShelfSelect from '../shelves/ShelfSelect.vue';

const props = defineProps<{ copy: CopyOfBook }>();
const emit = defineEmits<{ close: []; saved: [] }>();
const { busy, error, run } = useAction();
const shelfId = ref(props.copy.shelfId);

async function save(): Promise<void> {
  if (shelfId.value !== null && (await run(() => copiesApi.move(props.copy.id, shelfId.value!)))) emit('saved');
}
</script>

<template>
  <BaseDialog :title="`Move ${copy.barcode}`" @close="emit('close')">
    <form class="form" @submit.prevent="save">
      <label>Shelf <ShelfSelect v-model="shelfId" /></label>
      <ErrorMessage :message="error" />
      <button type="submit" class="primary" :disabled="busy || shelfId === null">Move</button>
    </form>
  </BaseDialog>
</template>
