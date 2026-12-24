<script setup lang="ts">
import { ref } from 'vue';
import { settingsApi } from '../../api/library';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';
import { MEMBER_TYPE_LABELS } from '../../types/members';

const { busy, error, run } = useAction();
const { data: settings, loadError } = useLoad(settingsApi.get);
const notice = ref('');

const save = () =>
  run(async () => {
    notice.value = '';
    settings.value = await settingsApi.save(settings.value!);
    notice.value = 'Saved. New rules count for new loans.';
  });

async function reset(): Promise<void> {
  if (!confirm('Put every setting back to the default?')) return;
  await run(async () => {
    settings.value = await settingsApi.reset();
    notice.value = 'The default settings are back.';
  });
}
</script>

<template>
  <PageHeader title="Settings" />
  <ErrorMessage :message="loadError" />
  <form v-if="settings" class="form" @submit.prevent="save">
    <label>Name of the library <input v-model="settings.libraryName" required /></label>

    <h2>Lending</h2>
    <table>
      <thead>
        <tr><th>Members</th><th>Books at the same time</th><th>Days per loan</th><th>Renewals</th></tr>
      </thead>
      <tbody>
        <tr v-for="(rule, type) in settings.rules" :key="type">
          <td>{{ MEMBER_TYPE_LABELS[type] }}</td>
          <td><input v-model.number="rule.maxLoans" type="number" min="1" max="50" aria-label="Books at the same time" /></td>
          <td><input v-model.number="rule.loanDays" type="number" min="1" max="90" aria-label="Days per loan" /></td>
          <td><input v-model.number="rule.maxRenewals" type="number" min="0" max="10" aria-label="Renewals" /></td>
        </tr>
      </tbody>
    </table>

    <h2>Fines</h2>
    <div class="fields">
      <label>Per day late (€) <input v-model.number="settings.finePerDay" type="number" min="0" step="0.05" /></label>
      <label>At most per loan (€) <input v-model.number="settings.maxFinePerLoan" type="number" min="0" step="0.5" /></label>
      <label>No loans above (€) <input v-model.number="settings.blockAboveAmount" type="number" min="0" step="0.5" /></label>
    </div>

    <h2>Holds and reminders</h2>
    <div class="fields">
      <label>Days to collect a hold <input v-model.number="settings.holdPickupDays" type="number" min="1" max="30" /></label>
      <label>Holds per member <input v-model.number="settings.maxHolds" type="number" min="0" max="25" /></label>
      <label>Reminder, days before <input v-model.number="settings.reminderDaysBefore" type="number" min="0" max="14" /></label>
    </div>

    <p v-if="notice" class="notice" role="status">{{ notice }}</p>
    <ErrorMessage :message="error" />
    <div class="row">
      <button type="submit" class="primary" :disabled="busy">Save settings</button>
      <button type="button" :disabled="busy" @click="reset">Back to the default</button>
    </div>
  </form>
</template>
