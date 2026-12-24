<script setup lang="ts">
import { ref } from 'vue';
import { messagesApi } from '../../api/members';
import StatusBadge from '../../components/StatusBadge.vue';
import { moment } from '../../lib/format';
import { MESSAGE_KIND_LABELS, type Message } from '../../types/members';

const props = defineProps<{ message: Message; showMember?: boolean }>();
const isRead = ref(props.message.readAt !== null);

async function markRead(): Promise<void> {
  await messagesApi.markRead(props.message.id);
  isRead.value = true;
}
</script>

<template>
  <article :class="{ unread: !isRead }">
    <div class="spread">
      <span class="row">
        <StatusBadge>{{ MESSAGE_KIND_LABELS[message.kind] }}</StatusBadge>
        <strong>{{ message.subject }}</strong>
      </span>
      <span class="muted small">{{ moment(message.sentAt) }}</span>
    </div>
    <p>{{ message.body }}</p>
    <div class="spread small">
      <span v-if="showMember">To <RouterLink :to="`/members/${message.memberId}`">{{ message.memberName }}</RouterLink></span>
      <button v-if="!isRead" type="button" class="link" @click="markRead">Mark as read</button>
    </div>
  </article>
</template>

<style scoped>
article {
  margin-top: 0.8rem;
  padding: 0.7rem 1rem;
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 8px;
}

.unread {
  border-left: 4px solid var(--accent);
}

p {
  margin: 0.4rem 0;
}
</style>
