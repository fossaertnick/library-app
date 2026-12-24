<script setup lang="ts">
import { ref } from 'vue';
import { shelvesApi } from '../../api/shelves';
import BaseDialog from '../../components/BaseDialog.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import { useAction } from '../../composables/useAction';
import { count } from '../../lib/format';
import type { ShelfDetail } from '../../types/shelves';
import ShelfSelect from './ShelfSelect.vue';

const props = defineProps<{ shelf: ShelfDetail }>();
const emit = defineEmits<{ close: []; saved: [] }>();
const { busy, error, run } = useAction();
const targetId = ref<number | null>(null);

async function move(): Promise<void> {
  if (targetId.value !== null && (await run(() => shelvesApi.empty(props.shelf.id, targetId.value!)))) emit('saved');
}
</script>

<template>
  <BaseDialog :title="`Move all books of ${shelf.code}`" @close="emit('close')">
    <form class="form" @submit.prevent="move">
      <label>Move {{ count(shelf.copies.length, 'book') }} to <ShelfSelect v-model="targetId" /></label>
      <ErrorMessage :message="error" />
      <button type="submit" class="primary" :disabled="busy || targetId === null">Move all books</button>
    </form>
  </BaseDialog>
</template>
