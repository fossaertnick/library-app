<script setup lang="ts">
import { reactive, ref } from 'vue';
import { suggestionsApi } from '../../api/purchasing';
import BaseDialog from '../../components/BaseDialog.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import MemberPicker from '../../components/MemberPicker.vue';
import { useAction } from '../../composables/useAction';
import type { Member } from '../../types/members';

const emit = defineEmits<{ close: []; saved: [] }>();
const { busy, error, run } = useAction();
const member = ref<Member | null>(null);
const form = reactive({ title: '', author: '', reason: '' });

async function save(): Promise<void> {
  const memberId = member.value?.id;
  if (memberId !== undefined && (await run(() => suggestionsApi.suggest({ ...form, memberId })))) emit('saved');
}
</script>

<template>
  <BaseDialog title="Suggest a book" @close="emit('close')">
    <form class="form" @submit.prevent="save">
      <label>Title <input v-model="form.title" required /></label>
      <label>Author <input v-model="form.author" required /></label>
      <label>Why? <textarea v-model="form.reason" rows="3"></textarea></label>
      <label>Suggested by <MemberPicker v-model="member" /></label>
      <ErrorMessage :message="error" />
      <button type="submit" class="primary" :disabled="busy || !member">Suggest</button>
    </form>
  </BaseDialog>
</template>
