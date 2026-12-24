<script setup lang="ts">
import { ref } from 'vue';
import { announcementsApi } from '../../api/community';
import EmptyState from '../../components/EmptyState.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';
import { day } from '../../lib/format';
import type { Announcement } from '../../types/community';
import AnnouncementDialog from './AnnouncementDialog.vue';

const { busy, error, run } = useAction();
const { data: announcements, loadError, reload } = useLoad(announcementsApi.list);
// undefined = closed, null = a new announcement
const editing = ref<Announcement | null | undefined>(undefined);

function saved(): void {
  editing.value = undefined;
  void reload();
}

async function remove(announcement: Announcement): Promise<void> {
  if (!confirm(`Remove "${announcement.title}"?`)) return;
  await run(async () => {
    await announcementsApi.remove(announcement.id);
    await reload();
  });
}
</script>

<template>
  <PageHeader title="Announcements" subtitle="News for the start page.">
    <button type="button" class="primary" @click="editing = null">New announcement</button>
  </PageHeader>
  <ErrorMessage :message="error || loadError" />
  <article v-for="item in announcements" :key="item.id" class="card">
    <div class="spread">
      <h3>{{ item.isPinned ? '📌 ' : '' }}{{ item.title }}</h3>
      <span class="row">
        <button type="button" @click="editing = item">Edit</button>
        <button type="button" class="danger" :disabled="busy" @click="remove(item)">Remove</button>
      </span>
    </div>
    <p>{{ item.body }}</p>
    <span class="muted small">From {{ day(item.from) }}<template v-if="item.until"> until {{ day(item.until) }}</template></span>
  </article>
  <EmptyState v-if="announcements?.length === 0">No announcements yet.</EmptyState>
  <AnnouncementDialog v-if="editing !== undefined" :announcement="editing" @close="editing = undefined" @saved="saved" />
</template>

<style scoped>
article {
  margin-bottom: 0.8rem;
}
</style>
