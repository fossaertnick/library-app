<script setup lang="ts">
import { ref, watch } from 'vue';
import { messagesApi } from '../../api/members';
import EmptyState from '../../components/EmptyState.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import { useLoad } from '../../composables/useLoad';
import { count } from '../../lib/format';
import { MESSAGE_KIND_LABELS, type MessageKind } from '../../types/members';
import MessageDialog from './MessageDialog.vue';
import MessageItem from './MessageItem.vue';

const kind = ref<MessageKind | ''>('');
const writing = ref(false);
const notice = ref('');
const { data: messages, loadError, reload } = useLoad(() => messagesApi.list({ kind: kind.value }));
watch(kind, reload);

function sent(number: number): void {
  writing.value = false;
  notice.value = `Sent to ${count(number, 'member')}.`;
  void reload();
}
</script>

<template>
  <PageHeader title="Messages" subtitle="Everything the library sent to its members.">
    <button type="button" class="primary" @click="writing = true">New message</button>
  </PageHeader>
  <select v-model="kind" aria-label="Kind">
    <option value="">All kinds</option>
    <option v-for="(label, value) in MESSAGE_KIND_LABELS" :key="value" :value="value">{{ label }}</option>
  </select>
  <p v-if="notice" class="notice" role="status">{{ notice }}</p>
  <ErrorMessage :message="loadError" />
  <MessageItem v-for="message in messages" :key="message.id" :message="message" show-member />
  <EmptyState v-if="messages?.length === 0">No messages found.</EmptyState>
  <MessageDialog v-if="writing" @close="writing = false" @sent="sent" />
</template>
