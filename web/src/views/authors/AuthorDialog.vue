<script setup lang="ts">
import { reactive } from 'vue';
import { authorsApi } from '../../api/authors';
import BaseDialog from '../../components/BaseDialog.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import { useAction } from '../../composables/useAction';
import type { AuthorDetail, AuthorInput } from '../../types/authors';

const props = defineProps<{ author?: AuthorDetail }>();
const emit = defineEmits<{ close: []; saved: [] }>();
const { busy, error, run } = useAction();
const form = reactive<AuthorInput>({
  name: props.author?.name ?? '',
  born: props.author?.born ?? null,
  country: props.author?.country ?? '',
  biography: props.author?.biography ?? '',
});

async function save(): Promise<void> {
  const saved = await run(() => (props.author ? authorsApi.update(props.author.id, form) : authorsApi.create(form)));
  if (saved) emit('saved');
}
</script>

<template>
  <BaseDialog :title="author ? 'Edit author' : 'Add author'" @close="emit('close')">
    <form class="form" @submit.prevent="save">
      <label>Name <input v-model="form.name" required /></label>
      <div class="fields">
        <label>Country <input v-model="form.country" /></label>
        <label>Born <input v-model.number="form.born" type="number" /></label>
      </div>
      <label>Biography <textarea v-model="form.biography" rows="4"></textarea></label>
      <ErrorMessage :message="error" />
      <button type="submit" class="primary" :disabled="busy">Save</button>
    </form>
  </BaseDialog>
</template>
