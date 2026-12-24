<script setup lang="ts">
import { ref } from 'vue';
import { messagesApi } from '../../api/members';
import EmptyState from '../../components/EmptyState.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import { useLoad } from '../../composables/useLoad';
import MessageDialog from '../messages/MessageDialog.vue';
import MessageItem from '../messages/MessageItem.vue';

const props = defineProps<{ memberId: number }>();
const { data: messages, loadError, reload } = useLoad(() => messagesApi.list({ memberId: props.memberId }));
const writing = ref(false);

function sent(): void {
  writing.value = false;
  void reload();
}
</script>

<template>
  <button type="button" @click="writing = true">Write a message</button>
  <ErrorMessage :message="loadError" />
  <MessageItem v-for="message in messages" :key="message.id" :message="message" />
  <EmptyState v-if="messages?.length === 0">No messages yet.</EmptyState>
  <MessageDialog v-if="writing" :member-id="memberId" @close="writing = false" @sent="sent" />
</template>
