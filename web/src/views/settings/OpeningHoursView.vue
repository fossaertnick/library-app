<script setup lang="ts">
import { reactive, ref } from 'vue';
import { settingsApi } from '../../api/library';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';
import { count, day } from '../../lib/format';

const { busy, error, run } = useAction();
const { data, loadError, reload } = useLoad(settingsApi.openingHours);
const form = reactive({ date: '', reason: '' });
const notice = ref('');

const add = () =>
  run(async () => {
    const { movedLoans } = await settingsApi.addClosingDay(form.date, form.reason);
    notice.value = movedLoans > 0 ? `${count(movedLoans, 'loan')} moved to the next open day.` : 'Closing day added.';
    Object.assign(form, { date: '', reason: '' });
    await reload();
  });

const remove = (id: number) =>
  run(async () => {
    await settingsApi.removeClosingDay(id);
    await reload();
  });
</script>

<template>
  <PageHeader title="Opening hours" subtitle="No book is ever due on a day the library is closed." />
  <ErrorMessage :message="loadError" />
  <template v-if="data">
    <table>
      <tbody>
        <tr v-for="row in data.week" :key="row.day"><td>{{ row.day }}</td><td>{{ row.hours }}</td></tr>
      </tbody>
    </table>
    <h2>Closing days</h2>
    <form class="row" @submit.prevent="add">
      <input v-model="form.date" type="date" required aria-label="Date" />
      <input v-model="form.reason" placeholder="Reason" required aria-label="Reason" />
      <button type="submit" class="primary" :disabled="busy">Add closing day</button>
    </form>
    <p v-if="notice" class="notice" role="status">{{ notice }}</p>
    <ErrorMessage :message="error" />
    <ul class="plain">
      <li v-for="closing in data.closingDays" :key="closing.id" class="spread">
        <span>{{ day(closing.date) }} <span class="muted">{{ closing.reason }}</span></span>
        <button type="button" :disabled="busy" @click="remove(closing.id)">Remove</button>
      </li>
    </ul>
    <p v-if="data.closingDays.length === 0" class="muted">No closing days planned.</p>
  </template>
</template>

<style scoped>
table {
  max-width: 420px;
}

li {
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--line);
}
</style>
