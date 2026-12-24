<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { loansApi } from '../../api/lending';
import { messagesApi } from '../../api/members';
import EmptyState from '../../components/EmptyState.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';
import { count } from '../../lib/format';
import type { Loan } from '../../types/lending';
import LoanTable from './LoanTable.vue';

const { busy, error, run } = useAction();
const onlyLate = ref(useRoute().query.late === '1');
const search = ref('');
const notice = ref('');
const { data: loans, loadError, reload } = useLoad(() => loansApi.list(onlyLate.value));
watch(onlyLate, reload);

const shown = computed(() => {
  const needle = search.value.trim().toLowerCase();
  return (loans.value ?? []).filter((loan) => `${loan.title} ${loan.memberName} ${loan.barcode}`.toLowerCase().includes(needle));
});

const renew = (loan: Loan) =>
  run(async () => {
    await loansApi.renew(loan.id);
    await reload();
  });

const takeBack = (loan: Loan) =>
  run(async () => {
    const result = await loansApi.return(loan.barcode);
    notice.value = result.keptFor
      ? `"${result.title}" is back. Keep it at the desk for ${result.keptFor.memberName}.`
      : `"${result.title}" is back.`;
    await reload();
  });

const sendReminders = () =>
  run(async () => {
    const { sent } = await messagesApi.sendReminders();
    notice.value = sent === 0 ? 'Everybody has had a reminder already.' : `${count(sent, 'reminder')} sent.`;
  });
</script>

<template>
  <PageHeader title="Loans" subtitle="Every book that is out at the moment, the first to come back on top.">
    <button type="button" :disabled="busy" @click="sendReminders">Send reminders</button>
  </PageHeader>
  <div class="filters">
    <input v-model="search" type="search" placeholder="Title, member or barcode" />
    <label><input v-model="onlyLate" type="checkbox" /> Only late</label>
  </div>
  <p v-if="notice" class="notice" role="status">{{ notice }}</p>
  <ErrorMessage :message="error || loadError" />
  <LoanTable v-if="shown.length" :loans="shown" :busy="busy" show-member @renew="renew" @return="takeBack" />
  <EmptyState v-else-if="loans">No loans found.</EmptyState>
</template>
