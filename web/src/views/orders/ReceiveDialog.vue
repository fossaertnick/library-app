<script setup lang="ts">
import { ref } from 'vue';
import { ordersApi } from '../../api/purchasing';
import BaseDialog from '../../components/BaseDialog.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import { useAction } from '../../composables/useAction';
import type { Order, OrderLine } from '../../types/purchasing';
import ShelfSelect from '../shelves/ShelfSelect.vue';

const props = defineProps<{ orderId: number; line: OrderLine }>();
const emit = defineEmits<{ close: []; received: [order: Order] }>();
const { busy, error, run } = useAction();
const open = props.line.quantity - props.line.received;
const quantity = ref(open);
const shelfId = ref<number | null>(null);

const receive = () =>
  run(async () => emit('received', await ordersApi.receive(props.orderId, props.line.id, quantity.value, shelfId.value)));
</script>

<template>
  <BaseDialog :title="`Receive ${line.title}`" @close="emit('close')">
    <form class="form" @submit.prevent="receive">
      <label>Number (of {{ open }}) <input v-model.number="quantity" type="number" min="1" :max="open" required /></label>
      <label v-if="line.bookId">Shelf <ShelfSelect v-model="shelfId" /></label>
      <p v-else class="muted small">This book is not in the catalogue yet: add it there, with its copies.</p>
      <ErrorMessage :message="error" />
      <button type="submit" class="primary" :disabled="busy">Receive</button>
    </form>
  </BaseDialog>
</template>
