<script setup lang="ts">
import { ref } from 'vue';
import { listsApi } from '../../api/community';
import BaseDialog from '../../components/BaseDialog.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';
import type { ReadingList } from '../../types/community';

const props = defineProps<{ bookId: number }>();
const emit = defineEmits<{ close: [] }>();
const { busy, error, run } = useAction();
const { data: lists, reload } = useLoad(() => listsApi.list());
const newName = ref('');

const add = (list: ReadingList) =>
  run(async () => {
    await listsApi.addBook(list.id, props.bookId);
    await reload();
  });

const addToNew = () =>
  run(async () => {
    const list = await listsApi.create({ name: newName.value, description: '', isPublic: true });
    await listsApi.addBook(list.id, props.bookId);
    newName.value = '';
    await reload();
  });
</script>

<template>
  <BaseDialog title="Add to a list" @close="emit('close')">
    <ul class="plain">
      <li v-for="list in lists" :key="list.id" class="spread">
        <span>{{ list.name }} <span class="muted small">{{ list.bookCount }}</span></span>
        <span v-if="list.bookIds.includes(bookId)" class="muted">✓ In this list</span>
        <button v-else type="button" :disabled="busy" @click="add(list)">Add</button>
      </li>
    </ul>
    <form class="row" @submit.prevent="addToNew">
      <input v-model="newName" placeholder="New list" aria-label="Name of the new list" />
      <button type="submit" :disabled="busy || !newName.trim()">Create and add</button>
    </form>
    <ErrorMessage :message="error" />
  </BaseDialog>
</template>

<style scoped>
li {
  padding: 0.4rem 0;
  border-bottom: 1px solid var(--line);
}

form {
  margin-top: 1rem;
}
</style>
