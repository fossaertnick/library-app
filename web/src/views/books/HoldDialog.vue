<script setup lang="ts">
import { ref } from 'vue';
import { holdsApi } from '../../api/lending';
import BaseDialog from '../../components/BaseDialog.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import MemberPicker from '../../components/MemberPicker.vue';
import { useAction } from '../../composables/useAction';
import type { Member } from '../../types/members';

const props = defineProps<{ bookId: number; title: string }>();
const emit = defineEmits<{ close: []; saved: [] }>();
const { busy, error, run } = useAction();
const member = ref<Member | null>(null);

async function place(): Promise<void> {
  if (member.value && (await run(() => holdsApi.place(member.value!.id, props.bookId)))) emit('saved');
}
</script>

<template>
  <BaseDialog title="Place hold" @close="emit('close')">
    <form class="form" @submit.prevent="place">
      <p>The member gets a message as soon as "{{ title }}" is back.</p>
      <MemberPicker v-model="member" />
      <ErrorMessage :message="error" />
      <button type="submit" class="primary" :disabled="busy || !member">Place hold</button>
    </form>
  </BaseDialog>
</template>
