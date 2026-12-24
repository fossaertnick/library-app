<script setup lang="ts">
import { computed, ref } from 'vue';
import { eventsApi } from '../../api/community';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import StatusBadge from '../../components/StatusBadge.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';
import { useRouteId } from '../../composables/useRouteId';
import { day } from '../../lib/format';
import type { EventDetail } from '../../types/community';
import EventDialog from './EventDialog.vue';
import RegistrationList from './RegistrationList.vue';

const id = useRouteId();
const { busy, error, run } = useAction();
const { data: event, loadError, reload } = useLoad(() => eventsApi.get(id));
const editing = ref(false);

const today = new Date().toISOString().slice(0, 10);
const isOver = computed(() => event.value !== null && event.value.date < today);
const hasStarted = computed(() => event.value !== null && event.value.date <= today);
const isOpen = computed(() => event.value !== null && !event.value.isCancelled && !isOver.value);

const change = (action: () => Promise<EventDetail>) => run(async () => (event.value = await action()));

async function cancel(): Promise<void> {
  if (!confirm('Cancel this event? Everybody who registered gets a message.')) return;
  await run(async () => {
    await eventsApi.cancel(id);
    await reload();
  });
}

function saved(): void {
  editing.value = false;
  void reload();
}
</script>

<template>
  <ErrorMessage :message="error || loadError" />
  <template v-if="event">
    <PageHeader
      :title="event.title"
      :subtitle="`${day(event.date)}, ${event.start} – ${event.end} · ${event.location}`"
      :back="{ to: '/events', label: 'Events' }"
    >
      <StatusBadge v-if="event.isCancelled" tone="bad">Cancelled</StatusBadge>
      <template v-if="isOpen">
        <button type="button" @click="editing = true">Change</button>
        <button type="button" class="danger" :disabled="busy" @click="cancel">Cancel event</button>
      </template>
    </PageHeader>
    <p v-if="event.description">{{ event.description }}</p>
    <RegistrationList
      :event="event"
      :busy="busy"
      :can-register="isOpen"
      :can-tick="hasStarted && !event.isCancelled"
      @register="(memberId) => change(() => eventsApi.register(id, memberId))"
      @unregister="(memberId) => change(() => eventsApi.unregister(id, memberId))"
      @tick="(memberId) => change(() => eventsApi.toggleAttendance(id, memberId))"
    />
    <EventDialog v-if="editing" :event="event" @close="editing = false" @saved="saved" />
  </template>
</template>
