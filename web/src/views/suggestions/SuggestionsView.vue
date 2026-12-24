<script setup lang="ts">
import { ref, watch } from 'vue';
import { suggestionsApi } from '../../api/purchasing';
import EmptyState from '../../components/EmptyState.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import TabBar from '../../components/TabBar.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';
import { count } from '../../lib/format';
import type { Suggestion, SuggestionStatus } from '../../types/purchasing';
import ApproveDialog from './ApproveDialog.vue';
import SuggestDialog from './SuggestDialog.vue';
import VoteDialog from './VoteDialog.vue';

const tabs: { value: SuggestionStatus; label: string }[] = [
  { value: 'open', label: 'Open' },
  { value: 'approved', label: 'Approved' },
  { value: 'declined', label: 'Declined' },
];

const { busy, error, run } = useAction();
const status = ref<SuggestionStatus>('open');
const { data: suggestions, loadError, reload } = useLoad(() => suggestionsApi.list(status.value));
watch(status, reload);
const suggesting = ref(false);
const approving = ref<Suggestion | null>(null);
const voting = ref<Suggestion | null>(null);

function saved(): void {
  suggesting.value = false;
  approving.value = null;
  voting.value = null;
  void reload();
}

async function decline(suggestion: Suggestion): Promise<void> {
  const answer = prompt(`Why does the library not buy "${suggestion.title}"?`)?.trim();
  if (!answer) return;
  await run(async () => {
    await suggestionsApi.decline(suggestion.id, answer);
    await reload();
  });
}
</script>

<template>
  <PageHeader title="Suggestions" subtitle="Books members would like us to buy.">
    <button type="button" class="primary" @click="suggesting = true">Suggest a book</button>
  </PageHeader>
  <TabBar v-model="status" :tabs="tabs" />
  <ErrorMessage :message="error || loadError" />
  <article v-for="suggestion in suggestions" :key="suggestion.id" class="card">
    <div class="spread">
      <h3>{{ suggestion.title }} <span class="muted">by {{ suggestion.author }}</span></h3>
      <strong>{{ count(suggestion.votes.length, 'vote') }}</strong>
    </div>
    <p v-if="suggestion.reason">{{ suggestion.reason }}</p>
    <p v-if="suggestion.answer" class="muted">Answer: {{ suggestion.answer }}</p>
    <div class="spread">
      <span class="muted small">Suggested by {{ suggestion.memberName }}</span>
      <span v-if="suggestion.status === 'open'" class="row">
        <button type="button" @click="voting = suggestion">Vote</button>
        <button type="button" :disabled="busy" @click="decline(suggestion)">Decline</button>
        <button type="button" class="primary" @click="approving = suggestion">Approve</button>
      </span>
    </div>
  </article>
  <EmptyState v-if="suggestions?.length === 0">No suggestions here.</EmptyState>
  <SuggestDialog v-if="suggesting" @close="suggesting = false" @saved="saved" />
  <ApproveDialog v-if="approving" :suggestion="approving" @close="approving = null" @saved="saved" />
  <VoteDialog v-if="voting" :suggestion="voting" @close="voting = null" @saved="saved" />
</template>

<style scoped>
article {
  margin-bottom: 0.8rem;
}

p {
  margin: 0.3rem 0;
}
</style>
