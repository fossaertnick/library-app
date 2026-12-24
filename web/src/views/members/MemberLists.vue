<script setup lang="ts">
import { ref } from 'vue';
import { listsApi } from '../../api/community';
import EmptyState from '../../components/EmptyState.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';
import { count } from '../../lib/format';

const props = defineProps<{ memberId: number }>();
const { busy, error, run } = useAction();
const { data: lists, loadError, reload } = useLoad(() => listsApi.list(props.memberId));
const name = ref('');

const create = () =>
  run(async () => {
    await listsApi.create({ name: name.value, description: '', isPublic: false, ownerId: props.memberId });
    name.value = '';
    await reload();
  });
</script>

<template>
  <form class="row" @submit.prevent="create">
    <input v-model="name" placeholder="Name of a new list" aria-label="Name of a new list" />
    <button type="submit" :disabled="busy || !name.trim()">New list</button>
  </form>
  <ErrorMessage :message="error || loadError" />
  <ul v-if="lists?.length">
    <li v-for="list in lists" :key="list.id">
      <RouterLink :to="`/lists/${list.id}`">{{ list.name }}</RouterLink>
      <span class="muted small"> {{ count(list.bookCount, 'book') }}{{ list.isPublic ? '' : ' · private' }}</span>
    </li>
  </ul>
  <EmptyState v-else-if="lists">No lists yet.</EmptyState>
</template>
