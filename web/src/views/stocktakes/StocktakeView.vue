<script setup lang="ts">
import { computed, ref } from 'vue';
import { stocktakesApi } from '../../api/shelves';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';
import { useRouteId } from '../../composables/useRouteId';
import { count, day } from '../../lib/format';
import ScanField from '../desk/ScanField.vue';
import CheckedList from './CheckedList.vue';

const id = useRouteId();
const { busy, error, run } = useAction();
const { data: check, loadError } = useLoad(() => stocktakesApi.get(id));
const reportMissing = ref(false);
const isOpen = computed(() => check.value?.finishedOn === null);

const scan = (barcode: string) => run(async () => (check.value = await stocktakesApi.scan(id, barcode)));

async function finish(): Promise<void> {
  const missing = check.value?.missing.length ?? 0;
  if (reportMissing.value && !confirm(`Report ${count(missing, 'copy', 'copies')} as lost?`)) return;
  await run(async () => (check.value = await stocktakesApi.finish(id, reportMissing.value)));
}
</script>

<template>
  <ErrorMessage :message="loadError" />
  <template v-if="check">
    <PageHeader
      :title="`Check of shelf ${check.shelfCode}`"
      :subtitle="isOpen ? 'Scan every book that stands on the shelf.' : `Finished on ${day(check.finishedOn)}`"
      :back="{ to: '/stocktakes', label: 'Shelf checks' }"
    />
    <ScanField v-if="isOpen" label="Scan or type a barcode" button="Scan" :disabled="busy" @scan="scan" />
    <ErrorMessage :message="error" />
    <CheckedList title="Found" :copies="check.found" />
    <CheckedList title="On the wrong shelf" :copies="check.misplaced" />
    <CheckedList title="Not scanned" :copies="check.missing" />
    <div v-if="isOpen" class="row finish">
      <label><input v-model="reportMissing" type="checkbox" /> Report the books that were not scanned as lost</label>
      <button type="button" class="primary" :disabled="busy" @click="finish">Finish</button>
    </div>
  </template>
</template>

<style scoped>
.finish {
  margin-top: 1.5rem;
}
</style>
