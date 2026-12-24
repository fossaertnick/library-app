<script setup lang="ts">
import StatusBadge from '../../components/StatusBadge.vue';
import { day, euro } from '../../lib/format';
import { FINE_REASON_LABELS, type Fine } from '../../types/members';

defineProps<{ fines: Fine[]; busy: boolean; showMember?: boolean }>();
const emit = defineEmits<{ pay: [fine: Fine]; waive: [fine: Fine] }>();
</script>

<template>
  <table v-if="fines.length">
    <thead>
      <tr><th>Date</th><th v-if="showMember">Member</th><th>Reason</th><th class="number">Amount</th><th></th></tr>
    </thead>
    <tbody>
      <tr v-for="fine in fines" :key="fine.id">
        <td>{{ day(fine.createdOn) }}</td>
        <td v-if="showMember"><RouterLink :to="`/members/${fine.memberId}`">{{ fine.memberName }}</RouterLink></td>
        <td>{{ FINE_REASON_LABELS[fine.reason] }}<div v-if="fine.note" class="muted small">{{ fine.note }}</div></td>
        <td class="number">{{ euro(fine.amount) }}</td>
        <td class="actions">
          <StatusBadge v-if="fine.paidOn" tone="good">Paid on {{ day(fine.paidOn) }}</StatusBadge>
          <StatusBadge v-else-if="fine.waivedOn">Waived on {{ day(fine.waivedOn) }}</StatusBadge>
          <template v-else>
            <button type="button" :disabled="busy" @click="emit('waive', fine)">Waive</button>
            <button type="button" class="primary" :disabled="busy" @click="emit('pay', fine)">Pay</button>
          </template>
        </td>
      </tr>
    </tbody>
  </table>
</template>
