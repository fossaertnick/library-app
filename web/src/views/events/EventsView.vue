<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { eventsApi } from '../../api/community';
import EmptyState from '../../components/EmptyState.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import StatusBadge from '../../components/StatusBadge.vue';
import TabBar from '../../components/TabBar.vue';
import { useLoad } from '../../composables/useLoad';
import { day } from '../../lib/format';
import type { LibraryEvent } from '../../types/community';
import EventDialog from './EventDialog.vue';

type Tab = 'upcoming' | 'past';
const router = useRouter();
const tab = ref<Tab>('upcoming');
const adding = ref(false);
const { data: events, loadError, reload } = useLoad(() => eventsApi.list(tab.value === 'past'));
watch(tab, reload);

const saved = (event: LibraryEvent) => router.push(`/events/${event.id}`);
</script>

<template>
  <PageHeader title="Events">
    <button type="button" class="primary" @click="adding = true">Plan event</button>
  </PageHeader>
  <TabBar v-model="tab" :tabs="[{ value: 'upcoming', label: 'Upcoming' }, { value: 'past', label: 'Past' }]" />
  <ErrorMessage :message="loadError" />
  <div v-if="events?.length" class="grid">
    <RouterLink v-for="event in events" :key="event.id" :to="`/events/${event.id}`" class="card">
      <span class="muted small">{{ day(event.date) }}, {{ event.start }} – {{ event.end }}</span>
      <h3>{{ event.title }}</h3>
      <p class="small">{{ event.location }}</p>
      <StatusBadge v-if="event.isCancelled" tone="bad">Cancelled</StatusBadge>
      <StatusBadge v-else-if="event.registeredCount >= event.capacity" tone="warning">Full · {{ event.waitingCount }} waiting</StatusBadge>
      <StatusBadge v-else tone="good">{{ event.capacity - event.registeredCount }} places left</StatusBadge>
    </RouterLink>
  </div>
  <EmptyState v-else-if="events">No events here.</EmptyState>
  <EventDialog v-if="adding" @close="adding = false" @saved="saved" />
</template>

<style scoped>
.card {
  color: inherit;
  text-decoration: none;
}

p {
  margin: 0 0 0.5rem;
}
</style>
