<script setup lang="ts">
import { ref, watch } from 'vue';
import { loansApi } from '../../api/lending';
import { membersApi } from '../../api/members';
import ErrorMessage from '../../components/ErrorMessage.vue';
import MemberPicker from '../../components/MemberPicker.vue';
import { useAction } from '../../composables/useAction';
import { count, day, euro } from '../../lib/format';
import type { Loan } from '../../types/lending';
import type { Member } from '../../types/members';
import ScanField from './ScanField.vue';

const { busy, error, run } = useAction();
const member = ref<Member | null>(null);
const problem = ref<string | null>(null);
const lent = ref<Loan[]>([]);

// Another member: start with an empty list and check whether this member can borrow
watch(member, async (chosen) => {
  lent.value = [];
  problem.value = null;
  error.value = '';
  if (chosen) problem.value = await membersApi.borrowProblem(chosen.id);
});

async function lend(barcode: string): Promise<void> {
  const memberId = member.value?.id;
  if (memberId === undefined) return;
  await run(async () => {
    lent.value.unshift(await loansApi.lend(memberId, barcode));
    problem.value = await membersApi.borrowProblem(memberId);
  });
}
</script>

<template>
  <div class="panel">
    <h3>1. Member</h3>
    <MemberPicker v-model="member" />
    <p v-if="member" class="small muted">
      {{ count(member.loans + lent.length, 'book') }} at home
      <template v-if="member.owes > 0"> · owes {{ euro(member.owes) }}</template>
    </p>
    <ErrorMessage :message="problem ?? ''" />

    <template v-if="member">
      <h3>2. Books</h3>
      <ScanField label="Scan or type a barcode" button="Check out" :disabled="busy || problem !== null" @scan="lend" />
      <ErrorMessage :message="error" />
      <ul class="plain">
        <li v-for="loan in lent" :key="loan.id">
          ✓ <strong>{{ loan.title }}</strong> <span class="muted">back on {{ day(loan.dueOn) }}</span>
        </li>
      </ul>
      <button v-if="lent.length" type="button" @click="member = null">Next member</button>
    </template>
  </div>
</template>

<style scoped>
.panel {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.6rem;
  max-width: 560px;
}

li {
  padding: 0.3rem 0;
}
</style>
