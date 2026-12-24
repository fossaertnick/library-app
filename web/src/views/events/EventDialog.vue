<script setup lang="ts">
import { reactive } from 'vue';
import { eventsApi } from '../../api/community';
import BaseDialog from '../../components/BaseDialog.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import { useAction } from '../../composables/useAction';
import type { EventDetail, EventInput, LibraryEvent } from '../../types/community';

const props = defineProps<{ event?: EventDetail }>();
const emit = defineEmits<{ close: []; saved: [event: LibraryEvent] }>();
const { busy, error, run } = useAction();
const form = reactive<EventInput>({
  title: props.event?.title ?? '',
  description: props.event?.description ?? '',
  date: props.event?.date ?? '',
  start: props.event?.start ?? '19:00',
  end: props.event?.end ?? '20:30',
  location: props.event?.location ?? 'Reading room',
  capacity: props.event?.capacity ?? 20,
});

const save = () =>
  run(async () => {
    emit('saved', props.event ? await eventsApi.update(props.event.id, form) : await eventsApi.create(form));
  });
</script>

<template>
  <BaseDialog :title="event ? 'Change event' : 'Plan event'" @close="emit('close')">
    <form class="form" @submit.prevent="save">
      <label>Title <input v-model="form.title" required maxlength="120" /></label>
      <label>Description <textarea v-model="form.description" rows="3"></textarea></label>
      <div class="fields">
        <label>Date <input v-model="form.date" type="date" required /></label>
        <label>From <input v-model="form.start" type="time" required /></label>
        <label>To <input v-model="form.end" type="time" required /></label>
      </div>
      <div class="fields">
        <label>Place <input v-model="form.location" required /></label>
        <label>Places <input v-model.number="form.capacity" type="number" min="1" required /></label>
      </div>
      <p v-if="event?.registrations.length" class="muted small">
        Everybody who registered gets a message when the date, the time or the place changes.
      </p>
      <ErrorMessage :message="error" />
      <button type="submit" class="primary" :disabled="busy">Save</button>
    </form>
  </BaseDialog>
</template>
