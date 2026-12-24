<script setup lang="ts">
import { ref } from 'vue';
import { finesApi } from '../../api/members';
import ErrorMessage from '../../components/ErrorMessage.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';
import { euro } from '../../lib/format';
import type { Member } from '../../types/members';
import FineDialog from '../fines/FineDialog.vue';
import FineTable from '../fines/FineTable.vue';

const props = defineProps<{ member: Member }>();
const emit = defineEmits<{ changed: [] }>();
const { busy, error, run } = useAction();
const { data: fines, loadError, reload } = useLoad(() => finesApi.list({ memberId: props.member.id, all: true }));
const adding = ref(false);

const change = (action: () => Promise<unknown>) =>
  run(async () => {
    await action();
    adding.value = false;
    await reload();
    emit('changed');
  });
</script>

<template>
  <div class="spread">
    <strong>To pay: {{ euro(member.owes) }}</strong>
    <span class="row">
      <button v-if="member.owes > 0" type="button" class="primary" :disabled="busy" @click="change(() => finesApi.payAll(member.id))">
        Pay everything
      </button>
      <button type="button" @click="adding = true">Add fine</button>
    </span>
  </div>
  <ErrorMessage :message="error || loadError" />
  <FineTable
    :fines="fines ?? []"
    :busy="busy"
    @pay="(fine) => change(() => finesApi.pay(fine.id))"
    @waive="(fine) => change(() => finesApi.waive(fine.id))"
  />
  <FineDialog v-if="adding" :member="member" @close="adding = false" @saved="change(async () => {})" />
</template>

<style scoped>
.spread {
  margin-bottom: 1rem;
}
</style>
