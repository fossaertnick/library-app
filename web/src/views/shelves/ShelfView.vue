<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { shelvesApi, stocktakesApi } from '../../api/shelves';
import EmptyState from '../../components/EmptyState.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';
import { useRouteId } from '../../composables/useRouteId';
import { count } from '../../lib/format';
import { COPY_STATUS_LABELS } from '../../types/books';
import EmptyShelfDialog from './EmptyShelfDialog.vue';
import ShelfDialog from './ShelfDialog.vue';

const id = useRouteId();
const router = useRouter();
const { busy, error, run } = useAction();
const { data: shelf, loadError, reload } = useLoad(() => shelvesApi.get(id));
const dialog = ref<'edit' | 'empty' | null>(null);

function saved(): void {
  dialog.value = null;
  void reload();
}

const startCheck = () => run(async () => router.push(`/stocktakes/${(await stocktakesApi.start(id)).id}`));

async function remove(): Promise<void> {
  if (confirm(`Remove shelf ${shelf.value?.code}?`) && (await run(() => shelvesApi.remove(id)))) await router.push('/shelves');
}
</script>

<template>
  <ErrorMessage :message="error || loadError" />
  <template v-if="shelf">
    <PageHeader
      :title="`Shelf ${shelf.code}`"
      :subtitle="`${shelf.description} · ${count(shelf.copies.length, 'book')}, room for ${shelf.capacity}`"
      :back="{ to: '/shelves', label: 'Shelves' }"
    >
      <button type="button" :disabled="busy" @click="startCheck">Check this shelf</button>
      <button type="button" @click="dialog = 'edit'">Edit</button>
      <button v-if="shelf.copies.length" type="button" @click="dialog = 'empty'">Move all books</button>
      <button v-else type="button" class="danger" :disabled="busy" @click="remove">Remove</button>
    </PageHeader>
    <table v-if="shelf.copies.length">
      <thead>
        <tr><th>Book</th><th>Barcode</th><th>Status</th></tr>
      </thead>
      <tbody>
        <tr v-for="copy in shelf.copies" :key="copy.id">
          <td><RouterLink :to="`/books/${copy.bookId}`">{{ copy.title }}</RouterLink></td>
          <td>{{ copy.barcode }}</td>
          <td>{{ COPY_STATUS_LABELS[copy.status] }}</td>
        </tr>
      </tbody>
    </table>
    <EmptyState v-else>This shelf is empty.</EmptyState>
    <ShelfDialog v-if="dialog === 'edit'" :shelf="shelf" @close="dialog = null" @saved="saved" />
    <EmptyShelfDialog v-if="dialog === 'empty'" :shelf="shelf" @close="dialog = null" @saved="saved" />
  </template>
</template>
