<script setup lang="ts">
import { ref } from 'vue';
import { loansApi } from '../../api/lending';
import EmptyState from '../../components/EmptyState.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';
import { day } from '../../lib/format';
import type { Loan } from '../../types/lending';
import LoanTable from '../loans/LoanTable.vue';

const props = defineProps<{ memberId: number }>();
const emit = defineEmits<{ changed: [] }>();
const { busy, error, run } = useAction();
const { data: loans, loadError, reload } = useLoad(() => loansApi.ofMember(props.memberId));
const showHistory = ref(false);

const change = (action: () => Promise<unknown>) =>
  run(async () => {
    await action();
    await reload();
    emit('changed');
  });

const renew = (loan: Loan) => change(() => loansApi.renew(loan.id));
const takeBack = (loan: Loan) => change(() => loansApi.return(loan.barcode));
</script>

<template>
  <ErrorMessage :message="error || loadError" />
  <template v-if="loans">
    <LoanTable v-if="loans.open.length" :loans="loans.open" :busy="busy" @renew="renew" @return="takeBack" />
    <EmptyState v-else>No books at home.</EmptyState>

    <button v-if="loans.history.length" type="button" class="link history" @click="showHistory = !showHistory">
      {{ showHistory ? 'Hide' : 'Show' }} earlier loans ({{ loans.history.length }})
    </button>
    <ul v-if="showHistory">
      <li v-for="loan in loans.history" :key="loan.id">
        <RouterLink :to="`/books/${loan.bookId}`">{{ loan.title }}</RouterLink>
        <span class="muted small"> {{ day(loan.loanedOn) }} – {{ day(loan.returnedOn) }}</span>
      </li>
    </ul>
  </template>
</template>

<style scoped>
.history {
  margin-top: 1rem;
}
</style>
