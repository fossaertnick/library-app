<script setup lang="ts">
import { reactive, ref } from 'vue';
import { finesApi } from '../../api/members';
import BaseDialog from '../../components/BaseDialog.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import MemberPicker from '../../components/MemberPicker.vue';
import { useAction } from '../../composables/useAction';
import { FINE_REASON_LABELS, type FineReason, type Member } from '../../types/members';

const props = defineProps<{ member?: Member }>();
const emit = defineEmits<{ close: []; saved: [] }>();
const { busy, error, run } = useAction();
const member = ref<Member | null>(props.member ?? null);
const form = reactive({ reason: 'damage' as FineReason, amount: 5, note: '' });

async function save(): Promise<void> {
  const memberId = member.value?.id;
  if (memberId !== undefined && (await run(() => finesApi.add({ ...form, memberId })))) emit('saved');
}
</script>

<template>
  <BaseDialog title="Add fine" @close="emit('close')">
    <form class="form" @submit.prevent="save">
      <label>Member <MemberPicker v-model="member" /></label>
      <div class="fields">
        <label>
          Reason
          <select v-model="form.reason">
            <option v-for="(label, value) in FINE_REASON_LABELS" :key="value" :value="value">{{ label }}</option>
          </select>
        </label>
        <label>Amount (€) <input v-model.number="form.amount" type="number" min="0" step="0.01" required /></label>
      </div>
      <label>Note <input v-model="form.note" /></label>
      <ErrorMessage :message="error" />
      <button type="submit" class="primary" :disabled="busy || !member">Add fine</button>
    </form>
  </BaseDialog>
</template>
