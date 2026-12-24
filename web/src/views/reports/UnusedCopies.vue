<script setup lang="ts">
import { copiesApi } from '../../api/books';
import { reportsApi } from '../../api/library';
import ErrorMessage from '../../components/ErrorMessage.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';
import { day } from '../../lib/format';
import type { UnusedCopy } from '../../types/library';

const { busy, error, run } = useAction();
const { data: copies, loadError, reload } = useLoad(reportsApi.unused);

async function withdraw(copy: UnusedCopy): Promise<void> {
  if (!confirm(`Take ${copy.barcode} (${copy.title}) out of the collection for good?`)) return;
  await run(async () => {
    await copiesApi.withdraw(copy.copyId);
    await reload();
  });
}
</script>

<template>
  <h2>Not lent for a year</h2>
  <ErrorMessage :message="error || loadError" />
  <table v-if="copies?.length">
    <thead>
      <tr><th>Book</th><th>Barcode</th><th>Last loan</th><th></th></tr>
    </thead>
    <tbody>
      <tr v-for="copy in copies" :key="copy.copyId">
        <td>{{ copy.title }}</td>
        <td>{{ copy.barcode }}</td>
        <td>{{ copy.lastLoan ? day(copy.lastLoan) : 'Never' }}</td>
        <td class="actions"><button type="button" :disabled="busy" @click="withdraw(copy)">Withdraw</button></td>
      </tr>
    </tbody>
  </table>
  <p v-else class="muted">Every copy was lent in the last year.</p>
</template>
