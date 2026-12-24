<script setup lang="ts">
import { reactive } from 'vue';
import { listsApi } from '../../api/community';
import BaseDialog from '../../components/BaseDialog.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import { useAction } from '../../composables/useAction';
import type { ReadingList } from '../../types/community';

const props = defineProps<{ list?: ReadingList }>();
const emit = defineEmits<{ close: []; saved: [] }>();
const { busy, error, run } = useAction();
const form = reactive({
  name: props.list?.name ?? '',
  description: props.list?.description ?? '',
  isPublic: props.list?.isPublic ?? true,
});

async function save(): Promise<void> {
  if (await run(() => (props.list ? listsApi.update(props.list.id, form) : listsApi.create(form)))) emit('saved');
}
</script>

<template>
  <BaseDialog :title="list ? 'Edit list' : 'New list'" @close="emit('close')">
    <form class="form" @submit.prevent="save">
      <label>Name <input v-model="form.name" required maxlength="80" /></label>
      <label>Description <textarea v-model="form.description" rows="3"></textarea></label>
      <label class="check"><input v-model="form.isPublic" type="checkbox" /> Everybody can see this list</label>
      <ErrorMessage :message="error" />
      <button type="submit" class="primary" :disabled="busy">Save</button>
    </form>
  </BaseDialog>
</template>
