<script setup lang="ts">
import { computed, ref } from 'vue';
import { authorsApi } from '../../api/authors';
import ErrorMessage from '../../components/ErrorMessage.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';

// The authors of a book: choose from the list, or add a new one without leaving the form
const authorIds = defineModel<number[]>({ required: true });
const { data: authors, reload } = useLoad(() => authorsApi.list());
const { busy, error, run } = useAction();
const newName = ref('');

const chosen = computed(() => authorIds.value.flatMap((id) => authors.value?.find((a) => a.id === id) ?? []));
const others = computed(() => authors.value?.filter((a) => !authorIds.value.includes(a.id)) ?? []);

function choose(event: Event): void {
  const select = event.target as HTMLSelectElement;
  if (select.value) authorIds.value = [...authorIds.value, Number(select.value)];
  select.value = '';
}

const addNew = () =>
  run(async () => {
    const author = await authorsApi.create({ name: newName.value, born: null, country: '', biography: '' });
    await reload();
    authorIds.value = [...authorIds.value, author.id];
    newName.value = '';
  });
</script>

<template>
  <fieldset>
    <legend>Authors</legend>
    <div class="row">
      <span v-for="author in chosen" :key="author.id" class="chip">
        {{ author.name }}
        <button type="button" class="link" :aria-label="`Remove ${author.name}`" @click="authorIds = authorIds.filter((id) => id !== author.id)">✕</button>
      </span>
      <select aria-label="Choose an author" @change="choose">
        <option value="">Choose an author…</option>
        <option v-for="author in others" :key="author.id" :value="author.id">{{ author.name }}</option>
      </select>
    </div>
    <div class="row">
      <input v-model="newName" placeholder="Not in the list? Type the name" @keydown.enter.prevent="addNew" />
      <button type="button" :disabled="busy || !newName.trim()" @click="addNew">Add author</button>
    </div>
    <ErrorMessage :message="error" />
  </fieldset>
</template>

<style scoped>
fieldset {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  border: 1px solid var(--line);
  border-radius: 8px;
}

.chip {
  padding: 0.2rem 0.6rem;
  background: var(--accent-soft);
  border-radius: 999px;
}
</style>
