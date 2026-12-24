<script setup lang="ts">
import { ref } from 'vue';
import { ordersApi } from '../../api/purchasing';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';
import { useRouteId } from '../../composables/useRouteId';
import { day, euro } from '../../lib/format';
import type { Order, OrderLine } from '../../types/purchasing';
import OrderStatusBadge from './OrderStatusBadge.vue';
import ReceiveDialog from './ReceiveDialog.vue';

const id = useRouteId();
const { busy, error, run } = useAction();
const { data: order, loadError } = useLoad(() => ordersApi.get(id));
const receiving = ref<OrderLine | null>(null);

const change = (action: () => Promise<Order>) => run(async () => (order.value = await action()));

function cancel(): void {
  if (confirm('Cancel this order?')) void change(() => ordersApi.cancel(id));
}

function received(updated: Order): void {
  order.value = updated;
  receiving.value = null;
}
</script>

<template>
  <ErrorMessage :message="error || loadError" />
  <template v-if="order">
    <PageHeader :title="`Order ${order.id}`" :subtitle="order.supplierName" :back="{ to: '/orders', label: 'Orders' }">
      <OrderStatusBadge :status="order.status" />
      <button v-if="order.status === 'draft'" type="button" class="primary" :disabled="busy || !order.lines.length" @click="change(() => ordersApi.send(id))">
        Send order
      </button>
      <button v-if="order.status === 'draft' || order.status === 'sent'" type="button" class="danger" :disabled="busy" @click="cancel">
        Cancel order
      </button>
    </PageHeader>
    <p class="muted">
      Created on {{ day(order.createdOn) }}<template v-if="order.sentOn"> · sent on {{ day(order.sentOn) }}</template
      ><template v-if="order.receivedOn"> · received on {{ day(order.receivedOn) }}</template>
    </p>
    <table>
      <thead>
        <tr><th>Book</th><th class="number">Number</th><th class="number">Price</th><th class="number">Received</th><th></th></tr>
      </thead>
      <tbody>
        <tr v-for="line in order.lines" :key="line.id">
          <td>
            <RouterLink v-if="line.bookId" :to="`/books/${line.bookId}`">{{ line.title }}</RouterLink>
            <template v-else>{{ line.title }} <span class="muted small">(not in the catalogue yet)</span></template>
          </td>
          <td class="number">{{ line.quantity }}</td>
          <td class="number">{{ euro(line.unitPrice) }}</td>
          <td class="number">{{ line.received }}</td>
          <td class="actions">
            <button v-if="order.status === 'draft'" type="button" :disabled="busy" @click="change(() => ordersApi.removeLine(id, line.id))">Remove</button>
            <button v-if="order.status === 'sent' && line.received < line.quantity" type="button" @click="receiving = line">Receive</button>
          </td>
        </tr>
      </tbody>
      <tfoot>
        <tr><td colspan="2">Total after discount</td><td class="number"><strong>{{ euro(order.total) }}</strong></td><td colspan="2"></td></tr>
      </tfoot>
    </table>
    <ReceiveDialog v-if="receiving" :order-id="id" :line="receiving" @close="receiving = null" @received="received" />
  </template>
</template>
