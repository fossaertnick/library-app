<script setup lang="ts">
import { ref } from 'vue';
import { loansApi } from '../../api/lending';
import { finesApi } from '../../api/members';
import ErrorMessage from '../../components/ErrorMessage.vue';
import StatusBadge from '../../components/StatusBadge.vue';
import { useAction } from '../../composables/useAction';
import { day, euro } from '../../lib/format';
import type { ReturnResult } from '../../types/lending';
import ScanField from './ScanField.vue';

interface ReturnedBook extends ReturnResult {
  key: number;
  isPaid: boolean;
}

const { busy, error, run } = useAction();
const returned = ref<ReturnedBook[]>([]);
let nextKey = 1;

const takeBack = (barcode: string) =>
  run(async () => {
    const result = await loansApi.return(barcode);
    returned.value.unshift({ ...result, key: nextKey++, isPaid: false });
  });

const pay = (book: ReturnedBook) =>
  run(async () => {
    await finesApi.pay(book.fine!.id);
    book.isPaid = true;
  });
</script>

<template>
  <div class="panel">
    <ScanField label="Scan or type a barcode" button="Return" :disabled="busy" @scan="takeBack" />
    <ErrorMessage :message="error" />
    <ul class="plain">
      <li v-for="book in returned" :key="book.key" class="card">
        <strong>{{ book.title }}</strong> <span class="muted">from {{ book.memberName }}</span>
        <p v-if="book.keptFor" class="kept">
          Keep at the desk for <strong>{{ book.keptFor.memberName }}</strong> until {{ day(book.keptFor.hold.pickupBy) }}
        </p>
        <div v-if="book.fine" class="row">
          <StatusBadge :tone="book.isPaid ? 'good' : 'bad'">
            {{ book.isPaid ? 'Paid' : 'Late' }}: {{ euro(book.fine.amount) }}
          </StatusBadge>
          <button v-if="!book.isPaid" type="button" :disabled="busy" @click="pay(book)">Pay now</button>
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.panel {
  max-width: 560px;
}

li {
  margin-top: 0.6rem;
}

.kept {
  margin: 0.4rem 0;
  padding: 0.4rem 0.6rem;
  color: var(--warning);
  background: var(--warning-soft);
  border-radius: 6px;
}
</style>
