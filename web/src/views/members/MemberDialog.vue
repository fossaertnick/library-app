<script setup lang="ts">
import { reactive } from 'vue';
import { membersApi } from '../../api/members';
import BaseDialog from '../../components/BaseDialog.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import { useAction } from '../../composables/useAction';
import { MEMBER_TYPE_LABELS, type Member, type MemberInput } from '../../types/members';

const props = defineProps<{ member?: Member }>();
const emit = defineEmits<{ close: []; saved: [member: Member] }>();
const { busy, error, run } = useAction();
const form = reactive<MemberInput>({
  name: props.member?.name ?? '',
  email: props.member?.email ?? '',
  phone: props.member?.phone ?? '',
  type: props.member?.type ?? 'adult',
  notes: props.member?.notes ?? '',
});

const save = () =>
  run(async () => {
    emit('saved', props.member ? await membersApi.update(props.member.id, form) : await membersApi.register(form));
  });
</script>

<template>
  <BaseDialog :title="member ? 'Edit member' : 'New member'" @close="emit('close')">
    <form class="form" @submit.prevent="save">
      <label>Name <input v-model="form.name" required maxlength="100" /></label>
      <label>E-mail <input v-model="form.email" type="email" required /></label>
      <div class="fields">
        <label>Phone <input v-model="form.phone" type="tel" /></label>
        <label>
          Type
          <select v-model="form.type">
            <option v-for="(label, value) in MEMBER_TYPE_LABELS" :key="value" :value="value">{{ label }}</option>
          </select>
        </label>
      </div>
      <label>Notes for the staff <textarea v-model="form.notes" rows="2"></textarea></label>
      <p v-if="!member" class="muted small">The membership starts today and lasts a year.</p>
      <ErrorMessage :message="error" />
      <button type="submit" class="primary" :disabled="busy">{{ member ? 'Save' : 'Register' }}</button>
    </form>
  </BaseDialog>
</template>
