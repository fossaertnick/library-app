<script setup lang="ts">
import { ref } from 'vue';
import { copiesApi } from '../../api/books';
import EmptyState from '../../components/EmptyState.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import StatusBadge, { type Tone } from '../../components/StatusBadge.vue';
import { useAction } from '../../composables/useAction';
import { day } from '../../lib/format';
import { CONDITION_LABELS, COPY_STATUS_LABELS, type Condition, type CopyOfBook, type CopyStatus } from '../../types/books';
import AddCopiesDialog from './AddCopiesDialog.vue';
import MoveCopyDialog from './MoveCopyDialog.vue';

const TONES: Record<CopyStatus, Tone> = {
  available: 'good',
  'on-loan': 'warning',
  'on-hold': 'warning',
  lost: 'bad',
  withdrawn: 'neutral',
};

defineProps<{ bookId: number; copies: CopyOfBook[] }>();
const emit = defineEmits<{ changed: [] }>();
const { busy, error, run } = useAction();
const adding = ref(false);
const moving = ref<CopyOfBook | null>(null);

async function change(action: () => Promise<unknown>, question?: string): Promise<void> {
  if (question && !confirm(question)) return;
  if (await run(action)) emit('changed');
}

const setCondition = (copy: CopyOfBook, event: Event) =>
  change(() => copiesApi.setCondition(copy.id, (event.target as HTMLSelectElement).value as Condition));

function lostQuestion(copy: CopyOfBook): string {
  return copy.status === 'on-loan'
    ? `Report ${copy.barcode} as lost? The loan ends and the member pays the price of the book.`
    : `Report ${copy.barcode} as lost?`;
}

function saved(): void {
  adding.value = false;
  moving.value = null;
  emit('changed');
}
</script>

<template>
  <div class="spread">
    <h2>Copies</h2>
    <button type="button" @click="adding = true">Add copies</button>
  </div>
  <ErrorMessage :message="error" />
  <table v-if="copies.length">
    <thead>
      <tr><th>Barcode</th><th>Status</th><th>Shelf</th><th>Condition</th><th></th></tr>
    </thead>
    <tbody>
      <tr v-for="copy in copies" :key="copy.id">
        <td>{{ copy.barcode }}</td>
        <td>
          <StatusBadge :tone="TONES[copy.status]">{{ COPY_STATUS_LABELS[copy.status] }}</StatusBadge>
          <span v-if="copy.dueOn" class="muted small"> until {{ day(copy.dueOn) }}</span>
        </td>
        <td>{{ copy.shelf ?? '–' }}</td>
        <td>
          <select :value="copy.condition" :disabled="busy" aria-label="Condition" @change="setCondition(copy, $event)">
            <option v-for="(label, value) in CONDITION_LABELS" :key="value" :value="value">{{ label }}</option>
          </select>
        </td>
        <td class="actions">
          <template v-if="copy.status === 'lost'">
            <button type="button" :disabled="busy" @click="change(() => copiesApi.found(copy.id))">Found</button>
          </template>
          <template v-else-if="copy.status !== 'withdrawn'">
            <button type="button" @click="moving = copy">Move</button>
            <button
              v-if="copy.status !== 'on-hold'"
              type="button"
              :disabled="busy"
              @click="change(() => copiesApi.lost(copy.id), lostQuestion(copy))"
            >
              Lost
            </button>
            <button
              v-if="copy.status === 'available'"
              type="button"
              class="danger"
              :disabled="busy"
              @click="change(() => copiesApi.withdraw(copy.id), `Take ${copy.barcode} out of the collection for good?`)"
            >
              Withdraw
            </button>
          </template>
        </td>
      </tr>
    </tbody>
  </table>
  <EmptyState v-else>The library has no copies of this book yet.</EmptyState>

  <AddCopiesDialog v-if="adding" :book-id="bookId" @close="adding = false" @saved="saved" />
  <MoveCopyDialog v-if="moving" :copy="moving" @close="moving = null" @saved="saved" />
</template>
