<script setup lang="ts">
import StatusBadge from '../../components/StatusBadge.vue';
import { count, day } from '../../lib/format';
import type { Loan } from '../../types/lending';

defineProps<{ loans: Loan[]; busy: boolean; showMember?: boolean }>();
const emit = defineEmits<{ renew: [loan: Loan]; return: [loan: Loan] }>();
</script>

<template>
  <table>
    <thead>
      <tr>
        <th>Book</th>
        <th v-if="showMember">Member</th>
        <th>Lent</th>
        <th>Due</th>
        <th></th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="loan in loans" :key="loan.id" :class="{ late: loan.daysLate > 0 }">
        <td>
          <RouterLink :to="`/books/${loan.bookId}`">{{ loan.title }}</RouterLink>
          <div class="muted small">{{ loan.barcode }}</div>
        </td>
        <td v-if="showMember">
          <RouterLink :to="`/members/${loan.memberId}`">{{ loan.memberName }}</RouterLink>
        </td>
        <td>{{ day(loan.loanedOn) }}</td>
        <td>
          {{ day(loan.dueOn) }}
          <StatusBadge v-if="loan.daysLate > 0" tone="bad">{{ count(loan.daysLate, 'day') }} late</StatusBadge>
          <span v-else-if="loan.renewals" class="muted small">renewed {{ loan.renewals }}×</span>
        </td>
        <td class="actions">
          <button type="button" :disabled="busy || !loan.canRenew" @click="emit('renew', loan)">Renew</button>
          <button type="button" :disabled="busy" @click="emit('return', loan)">Return</button>
        </td>
      </tr>
    </tbody>
  </table>
</template>
