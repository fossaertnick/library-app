<script setup lang="ts">
import { reactive } from 'vue';
import { suggestionsApi } from '../../api/purchasing';
import BaseDialog from '../../components/BaseDialog.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import { useAction } from '../../composables/useAction';
import type { Suggestion } from '../../types/purchasing';
import SupplierSelect from '../suppliers/SupplierSelect.vue';

const props = defineProps<{ suggestion: Suggestion }>();
const emit = defineEmits<{ close: []; saved: [] }>();
const { busy, error, run } = useAction();
const form = reactive({ supplierId: null as number | null, quantity: 1, unitPrice: 15, answer: '' });

async function approve(): Promise<void> {
  const { supplierId } = form;
  if (supplierId !== null && (await run(() => suggestionsApi.approve(props.suggestion.id, { ...form, supplierId })))) {
    emit('saved');
  }
}
</script>

<template>
  <BaseDialog :title="`Buy ${suggestion.title}`" @close="emit('close')">
    <form class="form" @submit.prevent="approve">
      <p>The book is added to the draft order, and everybody who voted gets a message.</p>
      <label>Supplier <SupplierSelect v-model="form.supplierId" /></label>
      <div class="fields">
        <label>Number <input v-model.number="form.quantity" type="number" min="1" max="20" required /></label>
        <label>Price (€) <input v-model.number="form.unitPrice" type="number" min="0" step="0.01" required /></label>
      </div>
      <label>Answer to the members <textarea v-model="form.answer" rows="2"></textarea></label>
      <ErrorMessage :message="error" />
      <button type="submit" class="primary" :disabled="busy || form.supplierId === null">Approve</button>
    </form>
  </BaseDialog>
</template>
