<script setup lang="ts">
import StatusBadge, { type Tone } from '../../components/StatusBadge.vue';
import { ORDER_STATUS_LABELS, type OrderStatus } from '../../types/purchasing';

defineProps<{ status: OrderStatus }>();
const TONES: Record<OrderStatus, Tone> = { draft: 'neutral', sent: 'warning', received: 'good', cancelled: 'bad' };
</script>

<template>
  <StatusBadge :tone="TONES[status]">{{ ORDER_STATUS_LABELS[status] }}</StatusBadge>
</template>
