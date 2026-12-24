<script setup lang="ts">
import { computed } from 'vue';
import { holdsApi } from '../../api/lending';
import EmptyState from '../../components/EmptyState.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';
import { day, moment } from '../../lib/format';
import type { Hold } from '../../types/lending';

const { busy, error, run } = useAction();
const { data: holds, loadError, reload } = useLoad(() => holdsApi.list());
const ready = computed(() => holds.value?.filter((h) => h.status === 'ready') ?? []);
const waiting = computed(() => holds.value?.filter((h) => h.status === 'waiting') ?? []);

const change = (action: () => Promise<unknown>) =>
  run(async () => {
    await action();
    await reload();
  });

function cancel(hold: Hold): void {
  if (confirm(`Cancel the hold of ${hold.memberName} for "${hold.title}"?`)) void change(() => holdsApi.cancel(hold.id));
}
</script>

<template>
  <PageHeader title="Holds" subtitle="Books members wait for. A returned book goes to the first in the queue." />
  <ErrorMessage :message="error || loadError" />

  <h2>Ready at the desk</h2>
  <table v-if="ready.length">
    <thead>
      <tr><th>Book</th><th>For</th><th>Collect before</th><th></th></tr>
    </thead>
    <tbody>
      <tr v-for="hold in ready" :key="hold.id">
        <td>{{ hold.title }} <div class="muted small">{{ hold.barcode }}</div></td>
        <td><RouterLink :to="`/members/${hold.memberId}`">{{ hold.memberName }}</RouterLink></td>
        <td>{{ day(hold.pickupBy) }}</td>
        <td class="actions"><button type="button" :disabled="busy" @click="cancel(hold)">Cancel</button></td>
      </tr>
    </tbody>
  </table>
  <EmptyState v-else>No books are waiting at the desk.</EmptyState>

  <h2>In the queue</h2>
  <table v-if="waiting.length">
    <thead>
      <tr><th>Book</th><th>Place</th><th>Member</th><th>Since</th><th></th></tr>
    </thead>
    <tbody>
      <tr v-for="hold in waiting" :key="hold.id">
        <td><RouterLink :to="`/books/${hold.bookId}`">{{ hold.title }}</RouterLink></td>
        <td>{{ hold.position }}</td>
        <td><RouterLink :to="`/members/${hold.memberId}`">{{ hold.memberName }}</RouterLink></td>
        <td>{{ moment(hold.placedAt) }}</td>
        <td class="actions">
          <button v-if="hold.position! > 1" type="button" :disabled="busy" @click="change(() => holdsApi.toFront(hold.id))">
            To the front
          </button>
          <button type="button" :disabled="busy" @click="cancel(hold)">Cancel</button>
        </td>
      </tr>
    </tbody>
  </table>
  <EmptyState v-else>Nobody is waiting for a book.</EmptyState>
</template>
