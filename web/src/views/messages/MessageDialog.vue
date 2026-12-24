<script setup lang="ts">
import { reactive } from 'vue';
import { messagesApi } from '../../api/members';
import BaseDialog from '../../components/BaseDialog.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import { useAction } from '../../composables/useAction';
import { MEMBER_TYPE_LABELS } from '../../types/members';

// With a member the message goes to that member; without, to everybody or to one type of members
const props = defineProps<{ memberId?: number }>();
const emit = defineEmits<{ close: []; sent: [number: number] }>();
const { busy, error, run } = useAction();
const form = reactive({ subject: '', body: '', type: '' });

const send = () =>
  run(async () => {
    const { sent } = await messagesApi.send({ ...form, memberId: props.memberId });
    emit('sent', sent);
  });
</script>

<template>
  <BaseDialog title="New message" @close="emit('close')">
    <form class="form" @submit.prevent="send">
      <label v-if="memberId === undefined">
        To
        <select v-model="form.type">
          <option value="">All members</option>
          <option v-for="(label, value) in MEMBER_TYPE_LABELS" :key="value" :value="value">{{ label }} members</option>
        </select>
      </label>
      <label>Subject <input v-model="form.subject" required maxlength="120" /></label>
      <label>Message <textarea v-model="form.body" rows="5" required></textarea></label>
      <ErrorMessage :message="error" />
      <button type="submit" class="primary" :disabled="busy">Send</button>
    </form>
  </BaseDialog>
</template>
