<script setup lang="ts">
import { ref, watch } from 'vue';
import { partnerLoansApi } from '../../api/lending';
import EmptyState from '../../components/EmptyState.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import StatusBadge from '../../components/StatusBadge.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';
import { day } from '../../lib/format';
import { PARTNER_LOAN_LABELS, type PartnerLoan, type PartnerLoanStatus } from '../../types/lending';
import ArrivalDialog from './ArrivalDialog.vue';
import RequestDialog from './RequestDialog.vue';

const STEP_LABELS: Record<PartnerLoanStatus, string> = {
  requested: 'Request',
  arrived: 'Has arrived',
  'with-member': 'Give to the member',
  'sent-back': 'Send back',
  refused: 'Not possible',
};

const { busy, error, run } = useAction();
const showAll = ref(false);
const requesting = ref(false);
const arriving = ref<PartnerLoan | null>(null);
const { data: loans, loadError, reload } = useLoad(() => partnerLoansApi.list(showAll.value));
watch(showAll, reload);

async function step(loan: PartnerLoan, status: PartnerLoanStatus): Promise<void> {
  // an arrived book also needs the day it has to go back
  if (status === 'arrived') {
    arriving.value = loan;
    return;
  }
  await run(async () => {
    await partnerLoansApi.advance(loan.id, status);
    await reload();
  });
}

function done(): void {
  requesting.value = false;
  arriving.value = null;
  void reload();
}
</script>

<template>
  <PageHeader title="Other libraries" subtitle="Books we borrow from other libraries for our members.">
    <button type="button" class="primary" @click="requesting = true">Request a book</button>
  </PageHeader>
  <label><input v-model="showAll" type="checkbox" /> Also show closed requests</label>
  <ErrorMessage :message="error || loadError" />

  <table v-if="loans?.length">
    <thead>
      <tr><th>Book</th><th>From</th><th>For</th><th>Status</th><th>Back before</th><th></th></tr>
    </thead>
    <tbody>
      <tr v-for="loan in loans" :key="loan.id" :class="{ late: loan.isLate }">
        <td>{{ loan.title }} <div class="muted small">{{ loan.author }}</div></td>
        <td>{{ loan.partner }}</td>
        <td><RouterLink :to="`/members/${loan.memberId}`">{{ loan.memberName }}</RouterLink></td>
        <td><StatusBadge>{{ PARTNER_LOAN_LABELS[loan.status] }}</StatusBadge></td>
        <td>{{ day(loan.returnBy) }}</td>
        <td class="actions">
          <button v-for="status in loan.next" :key="status" type="button" :disabled="busy" @click="step(loan, status)">
            {{ STEP_LABELS[status] }}
          </button>
        </td>
      </tr>
    </tbody>
  </table>
  <EmptyState v-else-if="loans">No requests at the moment.</EmptyState>

  <RequestDialog v-if="requesting" @close="requesting = false" @saved="done" />
  <ArrivalDialog v-if="arriving" :loan="arriving" @close="arriving = null" @saved="done" />
</template>
