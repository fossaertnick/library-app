<script setup lang="ts">
import { reactive, ref } from 'vue';
import { partnerLoansApi } from '../../api/lending';
import BaseDialog from '../../components/BaseDialog.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import MemberPicker from '../../components/MemberPicker.vue';
import { useAction } from '../../composables/useAction';
import type { Member } from '../../types/members';

const emit = defineEmits<{ close: []; saved: [] }>();
const { busy, error, run } = useAction();
const member = ref<Member | null>(null);
const form = reactive({ title: '', author: '', partner: '', note: '' });

async function save(): Promise<void> {
  const memberId = member.value?.id;
  if (memberId === undefined) {
    error.value = 'Choose the member who wants to read it.';
    return;
  }
  if (await run(() => partnerLoansApi.request({ ...form, memberId }))) emit('saved');
}
</script>

<template>
  <BaseDialog title="Request a book" @close="emit('close')">
    <form class="form" @submit.prevent="save">
      <label>Title <input v-model="form.title" required /></label>
      <label>Author <input v-model="form.author" required /></label>
      <label>Other library <input v-model="form.partner" required /></label>
      <label>For <MemberPicker v-model="member" /></label>
      <label>Note <textarea v-model="form.note" rows="2"></textarea></label>
      <ErrorMessage :message="error" />
      <button type="submit" class="primary" :disabled="busy">Send request</button>
    </form>
  </BaseDialog>
</template>
