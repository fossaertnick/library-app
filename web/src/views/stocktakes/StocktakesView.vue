<script setup lang="ts">
import { stocktakesApi } from '../../api/shelves';
import EmptyState from '../../components/EmptyState.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import StatusBadge from '../../components/StatusBadge.vue';
import { useLoad } from '../../composables/useLoad';
import { day } from '../../lib/format';

const { data: checks, loadError } = useLoad(stocktakesApi.list);
</script>

<template>
  <PageHeader title="Shelf checks" subtitle="Start a check from the page of a shelf.">
    <RouterLink to="/shelves" class="button">Choose a shelf</RouterLink>
  </PageHeader>
  <ErrorMessage :message="loadError" />
  <table v-if="checks?.length">
    <thead>
      <tr><th>Shelf</th><th>Started</th><th>Finished</th><th class="number">Scanned</th></tr>
    </thead>
    <tbody>
      <tr v-for="check in checks" :key="check.id">
        <td><RouterLink :to="`/stocktakes/${check.id}`">{{ check.shelfCode }}</RouterLink></td>
        <td>{{ day(check.startedOn) }}</td>
        <td><StatusBadge v-if="check.finishedOn === null" tone="warning">Busy</StatusBadge><template v-else>{{ day(check.finishedOn) }}</template></td>
        <td class="number">{{ check.scannedCount }}</td>
      </tr>
    </tbody>
  </table>
  <EmptyState v-else-if="checks">No shelf has been checked yet.</EmptyState>
</template>
