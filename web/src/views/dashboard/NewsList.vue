<script setup lang="ts">
import type { Announcement } from '../../types/community';

defineProps<{ announcements: Announcement[] }>();
</script>

<template>
  <section>
    <h2>News</h2>
    <article v-for="item in announcements" :key="item.id" class="card">
      <h3>{{ item.isPinned ? '📌 ' : '' }}{{ item.title }}</h3>
      <p>{{ item.body }}</p>
    </article>
    <p v-if="announcements.length === 0" class="muted">No news at the moment.</p>
  </section>
</template>

<style scoped>
article {
  margin-bottom: 0.8rem;
}

p {
  margin: 0;
}
</style>
