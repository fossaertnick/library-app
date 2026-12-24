<script setup lang="ts">
import { reactive } from 'vue';
import { copiesApi } from '../../api/books';
import BaseDialog from '../../components/BaseDialog.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import { useAction } from '../../composables/useAction';
import { CONDITION_LABELS, type NewCopies } from '../../types/books';
import ShelfSelect from '../shelves/ShelfSelect.vue';

const props = defineProps<{ bookId: number }>();
const emit = defineEmits<{ close: []; saved: [] }>();
const { busy, error, run } = useAction();
const form = reactive<NewCopies>({ count: 1, shelfId: null, condition: 'new', price: null });

async function save(): Promise<void> {
  // an emptied number field gives an empty text
  const price = form.price === null || String(form.price) === '' ? null : form.price;
  if (await run(() => copiesApi.add(props.bookId, { ...form, price }))) emit('saved');
}
</script>

<template>
  <BaseDialog title="Add copies" @close="emit('close')">
    <form class="form" @submit.prevent="save">
      <div class="fields">
        <label>Number <input v-model.number="form.count" type="number" min="1" max="20" required /></label>
        <label>Price (€) <input v-model.number="form.price" type="number" min="0" step="0.01" /></label>
      </div>
      <label>Shelf <ShelfSelect v-model="form.shelfId" /></label>
      <label>
        Condition
        <select v-model="form.condition">
          <option v-for="(label, value) in CONDITION_LABELS" :key="value" :value="value">{{ label }}</option>
        </select>
      </label>
      <p class="muted small">Every copy gets its own barcode. If members wait for this book, the first copy is kept at the desk.</p>
      <ErrorMessage :message="error" />
      <button type="submit" class="primary" :disabled="busy">Add copies</button>
    </form>
  </BaseDialog>
</template>
