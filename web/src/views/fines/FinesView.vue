<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { finesApi } from '../../api/members';
import EmptyState from '../../components/EmptyState.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';
import { euro } from '../../lib/format';
import FineDialog from './FineDialog.vue';
import FineTable from './FineTable.vue';

const { busy, error, run } = useAction();
const showAll = ref(false);
const adding = ref(false);
const { data: fines, loadError, reload } = useLoad(() => finesApi.list({ all: showAll.value }));
watch(showAll, reload);

const open = computed(() =>
  (fines.value ?? []).filter((f) => f.paidOn === null && f.waivedOn === null).reduce((sum, f) => sum + f.amount, 0),
);

const change = (action: () => Promise<unknown>) =>
  run(async () => {
    await action();
    await reload();
  });

function saved(): void {
  adding.value = false;
  void reload();
}
</script>

<template>
  <PageHeader title="Fines" :subtitle="`Still to be paid: ${euro(open)}`">
    <button type="button" class="primary" @click="adding = true">Add fine</button>
  </PageHeader>
  <label><input v-model="showAll" type="checkbox" /> Also show paid and waived fines</label>
  <ErrorMessage :message="error || loadError" />
  <FineTable
    v-if="fines?.length"
    :fines="fines"
    :busy="busy"
    show-member
    @pay="(fine) => change(() => finesApi.pay(fine.id))"
    @waive="(fine) => change(() => finesApi.waive(fine.id))"
  />
  <EmptyState v-else-if="fines">Nobody has to pay a fine.</EmptyState>
  <FineDialog v-if="adding" @close="adding = false" @saved="saved" />
</template>
