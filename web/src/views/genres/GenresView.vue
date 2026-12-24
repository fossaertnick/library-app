<script setup lang="ts">
import { reactive, ref } from 'vue';
import { genresApi } from '../../api/genres';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';
import { count } from '../../lib/format';
import type { Genre } from '../../types/books';

const { busy, error, run } = useAction();
const { data: genres, loadError, reload } = useLoad(genresApi.list);
const editingId = ref<number | null>(null);
const form = reactive({ name: '', color: '#1f5f5b' });

function edit(genre: Genre): void {
  editingId.value = genre.id;
  Object.assign(form, { name: genre.name, color: genre.color });
}

function reset(): void {
  editingId.value = null;
  form.name = '';
}

const save = () =>
  run(async () => {
    if (editingId.value === null) await genresApi.create(form);
    else await genresApi.update(editingId.value, form);
    reset();
    await reload();
  });

async function remove(genre: Genre): Promise<void> {
  if (!confirm(`Remove ${genre.name}? ${count(genre.bookCount, 'book')} will have no genre.`)) return;
  await run(async () => {
    await genresApi.remove(genre.id);
    await reload();
  });
}
</script>

<template>
  <PageHeader title="Genres" />
  <form class="row card" @submit.prevent="save">
    <input v-model="form.color" type="color" aria-label="Colour" />
    <input v-model="form.name" placeholder="Name of the genre" required maxlength="40" />
    <button type="submit" class="primary" :disabled="busy">{{ editingId === null ? 'Add genre' : 'Save' }}</button>
    <button v-if="editingId !== null" type="button" @click="reset">Cancel</button>
  </form>
  <ErrorMessage :message="error || loadError" />
  <ul class="plain">
    <li v-for="genre in genres" :key="genre.id" class="spread">
      <span><span class="dot" :style="{ background: genre.color }"></span> {{ genre.name }} <span class="muted small">{{ count(genre.bookCount, 'book') }}</span></span>
      <span class="row">
        <button type="button" @click="edit(genre)">Edit</button>
        <button type="button" class="danger" :disabled="busy" @click="remove(genre)">Remove</button>
      </span>
    </li>
  </ul>
</template>

<style scoped>
li {
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--line);
}

.dot {
  display: inline-block;
  width: 0.8rem;
  height: 0.8rem;
  border-radius: 50%;
}

input[type='color'] {
  width: 3rem;
  height: 2.3rem;
  padding: 0.2rem;
}
</style>
