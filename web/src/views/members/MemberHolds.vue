<script setup lang="ts">
import { holdsApi } from '../../api/lending';
import BookPicker from '../../components/BookPicker.vue';
import EmptyState from '../../components/EmptyState.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import StatusBadge from '../../components/StatusBadge.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';
import { day } from '../../lib/format';

const props = defineProps<{ memberId: number }>();
const { busy, error, run } = useAction();
const { data: holds, loadError, reload } = useLoad(() => holdsApi.list({ memberId: props.memberId }));

const change = (action: () => Promise<unknown>) =>
  run(async () => {
    await action();
    await reload();
  });
</script>

<template>
  <label>Place a hold <BookPicker @choose="(book) => change(() => holdsApi.place(memberId, book.id))" /></label>
  <ErrorMessage :message="error || loadError" />
  <ul v-if="holds?.length" class="plain">
    <li v-for="hold in holds" :key="hold.id" class="spread">
      <span>
        <RouterLink :to="`/books/${hold.bookId}`">{{ hold.title }}</RouterLink>
        <StatusBadge v-if="hold.status === 'ready'" tone="good">Collect before {{ day(hold.pickupBy) }}</StatusBadge>
        <span v-else class="muted small"> number {{ hold.position }} in the queue</span>
      </span>
      <button type="button" :disabled="busy" @click="change(() => holdsApi.cancel(hold.id))">Cancel</button>
    </li>
  </ul>
  <EmptyState v-else-if="holds">This member does not wait for a book.</EmptyState>
</template>

<style scoped>
li {
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--line);
}
</style>
