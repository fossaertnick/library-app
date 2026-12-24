<script setup lang="ts">
import { ref } from 'vue';
import { suggestionsApi } from '../../api/purchasing';
import BaseDialog from '../../components/BaseDialog.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import MemberPicker from '../../components/MemberPicker.vue';
import { useAction } from '../../composables/useAction';
import type { Member } from '../../types/members';
import type { Suggestion } from '../../types/purchasing';

const props = defineProps<{ suggestion: Suggestion }>();
const emit = defineEmits<{ close: []; saved: [] }>();
const { busy, error, run } = useAction();
const member = ref<Member | null>(null);

async function vote(): Promise<void> {
  const memberId = member.value?.id;
  if (memberId !== undefined && (await run(() => suggestionsApi.vote(props.suggestion.id, memberId)))) emit('saved');
}
</script>

<template>
  <BaseDialog :title="`Vote for ${suggestion.title}`" @close="emit('close')">
    <form class="form" @submit.prevent="vote">
      <MemberPicker v-model="member" />
      <p v-if="member && suggestion.votes.includes(member.id)" class="muted">{{ member.name }} voted before; voting again takes the vote back.</p>
      <ErrorMessage :message="error" />
      <button type="submit" class="primary" :disabled="busy || !member">
        {{ member && suggestion.votes.includes(member.id) ? 'Take back the vote' : 'Vote' }}
      </button>
    </form>
  </BaseDialog>
</template>
