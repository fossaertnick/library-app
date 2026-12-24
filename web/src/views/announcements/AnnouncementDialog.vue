<script setup lang="ts">
import { reactive } from 'vue';
import { announcementsApi } from '../../api/community';
import BaseDialog from '../../components/BaseDialog.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import { useAction } from '../../composables/useAction';
import type { Announcement, AnnouncementInput } from '../../types/community';

const props = defineProps<{ announcement: Announcement | null }>();
const emit = defineEmits<{ close: []; saved: [] }>();
const { busy, error, run } = useAction();
const form = reactive<AnnouncementInput>({
  title: props.announcement?.title ?? '',
  body: props.announcement?.body ?? '',
  isPinned: props.announcement?.isPinned ?? false,
  from: props.announcement?.from ?? new Date().toISOString().slice(0, 10),
  until: props.announcement?.until ?? null,
});

async function save(): Promise<void> {
  const { announcement } = props;
  if (await run(() => (announcement ? announcementsApi.update(announcement.id, form) : announcementsApi.create(form)))) {
    emit('saved');
  }
}
</script>

<template>
  <BaseDialog :title="announcement ? 'Edit announcement' : 'New announcement'" @close="emit('close')">
    <form class="form" @submit.prevent="save">
      <label>Title <input v-model="form.title" required maxlength="120" /></label>
      <label>Text <textarea v-model="form.body" rows="4" required></textarea></label>
      <div class="fields">
        <label>From <input v-model="form.from" type="date" required /></label>
        <label>Until (optional) <input v-model="form.until" type="date" /></label>
      </div>
      <label class="check"><input v-model="form.isPinned" type="checkbox" /> Keep at the top</label>
      <ErrorMessage :message="error" />
      <button type="submit" class="primary" :disabled="busy">Save</button>
    </form>
  </BaseDialog>
</template>
