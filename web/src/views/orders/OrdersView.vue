<script setup lang="ts">
import { ref, watch } from 'vue';
import { ordersApi } from '../../api/purchasing';
import EmptyState from '../../components/EmptyState.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import { useLoad } from '../../composables/useLoad';
import { count, day, euro } from '../../lib/format';
import { ORDER_STATUS_LABELS, type OrderStatus } from '../../types/purchasing';
import OrderBookDialog from './OrderBookDialog.vue';
import OrderStatusBadge from './OrderStatusBadge.vue';

const status = ref<OrderStatus | ''>('');
const ordering = ref(false);
const { data: orders, loadError, reload } = useLoad(() => ordersApi.list(status.value));
watch(status, reload);

function saved(): void {
  ordering.value = false;
  void reload();
}
</script>

<template>
  <PageHeader title="Orders" subtitle="A draft collects books for a supplier until you send it.">
    <button type="button" class="primary" @click="ordering = true">Order a book</button>
  </PageHeader>
  <select v-model="status" aria-label="Status">
    <option value="">All orders</option>
    <option v-for="(label, value) in ORDER_STATUS_LABELS" :key="value" :value="value">{{ label }}</option>
  </select>
  <ErrorMessage :message="loadError" />
  <table v-if="orders?.length">
    <thead>
      <tr><th>Order</th><th>Supplier</th><th>Status</th><th>Created</th><th>Books</th><th class="number">Total</th></tr>
    </thead>
    <tbody>
      <tr v-for="order in orders" :key="order.id">
        <td><RouterLink :to="`/orders/${order.id}`">Order {{ order.id }}</RouterLink></td>
        <td>{{ order.supplierName }}</td>
        <td><OrderStatusBadge :status="order.status" /></td>
        <td>{{ day(order.createdOn) }}</td>
        <td>{{ count(order.lines.reduce((sum, line) => sum + line.quantity, 0), 'book') }}</td>
        <td class="number">{{ euro(order.total) }}</td>
      </tr>
    </tbody>
  </table>
  <EmptyState v-else-if="orders">No orders found.</EmptyState>
  <OrderBookDialog v-if="ordering" @close="ordering = false" @saved="saved" />
</template>

<style scoped>
table {
  margin-top: 1rem;
}
</style>
