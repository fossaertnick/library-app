<script setup lang="ts">
import { computed, ref } from 'vue';
import { authorsApi } from '../../api/authors';
import BaseDialog from '../../components/BaseDialog.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';
import type { AuthorDetail } from '../../types/authors';

const props = defineProps<{ author: AuthorDetail }>();
const emit = defineEmits<{ close: []; saved: [] }>();
const { busy, error, run } = useAction();
const { data: authors } = useLoad(() => authorsApi.list());
const others = computed(() => authors.value?.filter((a) => a.id !== props.author.id) ?? []);
const otherId = ref<number | null>(null);

async function merge(): Promise<void> {
  if (otherId.value !== null && (await run(() => authorsApi.merge(props.author.id, otherId.value!)))) emit('saved');
}
</script>

<template>
  <BaseDialog title="Merge a double author" @close="emit('close')">
    <form class="form" @submit.prevent="merge">
      <p>All books of the other author move to {{ author.name }}; the other author disappears.</p>
      <label>
        Other author
        <select v-model="otherId" required>
          <option :value="null" disabled>Choose…</option>
          <option v-for="other in others" :key="other.id" :value="other.id">{{ other.name }} ({{ other.bookCount }})</option>
        </select>
      </label>
      <ErrorMessage :message="error" />
      <button type="submit" class="primary" :disabled="busy || otherId === null">Merge</button>
    </form>
  </BaseDialog>
</template>
