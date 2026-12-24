<script setup lang="ts">
import { reactive } from 'vue';
import { shelvesApi } from '../../api/shelves';
import BaseDialog from '../../components/BaseDialog.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import { useAction } from '../../composables/useAction';
import type { ShelfDetail, ShelfInput } from '../../types/shelves';

const props = defineProps<{ shelf?: ShelfDetail }>();
const emit = defineEmits<{ close: []; saved: [] }>();
const { busy, error, run } = useAction();
const form = reactive<ShelfInput>({
  code: props.shelf?.code ?? '',
  floor: props.shelf?.floor ?? 0,
  description: props.shelf?.description ?? '',
  capacity: props.shelf?.capacity ?? 40,
});

async function save(): Promise<void> {
  if (await run(() => (props.shelf ? shelvesApi.update(props.shelf.id, form) : shelvesApi.create(form)))) emit('saved');
}
</script>

<template>
  <BaseDialog :title="shelf ? `Edit shelf ${shelf.code}` : 'Add shelf'" @close="emit('close')">
    <form class="form" @submit.prevent="save">
      <div class="fields">
        <label>Code <input v-model="form.code" required maxlength="10" /></label>
        <label>Floor <input v-model.number="form.floor" type="number" required /></label>
        <label>Room for <input v-model.number="form.capacity" type="number" min="1" required /></label>
      </div>
      <label>Description <input v-model="form.description" /></label>
      <ErrorMessage :message="error" />
      <button type="submit" class="primary" :disabled="busy">Save</button>
    </form>
  </BaseDialog>
</template>
