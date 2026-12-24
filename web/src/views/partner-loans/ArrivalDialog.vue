<script setup lang="ts">
import { ref } from 'vue';
import { partnerLoansApi } from '../../api/lending';
import BaseDialog from '../../components/BaseDialog.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import { useAction } from '../../composables/useAction';
import type { PartnerLoan } from '../../types/lending';

const props = defineProps<{ loan: PartnerLoan }>();
const emit = defineEmits<{ close: []; saved: [] }>();
const { busy, error, run } = useAction();
const returnBy = ref('');

async function save(): Promise<void> {
  if (await run(() => partnerLoansApi.advance(props.loan.id, 'arrived', returnBy.value))) emit('saved');
}
</script>

<template>
  <BaseDialog :title="`${loan.title} has arrived`" @close="emit('close')">
    <form class="form" @submit.prevent="save">
      <p>{{ loan.memberName }} gets a message that the book is at the desk.</p>
      <label>{{ loan.partner }} wants it back before <input v-model="returnBy" type="date" required /></label>
      <ErrorMessage :message="error" />
      <button type="submit" class="primary" :disabled="busy">Save</button>
    </form>
  </BaseDialog>
</template>
