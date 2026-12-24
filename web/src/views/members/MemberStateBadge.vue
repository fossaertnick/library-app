<script setup lang="ts">
import StatusBadge, { type Tone } from '../../components/StatusBadge.vue';
import { MEMBER_STATE_LABELS, type MemberState } from '../../types/members';

defineProps<{ state: MemberState }>();
const TONES: Record<MemberState, Tone> = { active: 'good', expired: 'warning', blocked: 'bad' };
</script>

<template>
  <StatusBadge :tone="TONES[state]">{{ MEMBER_STATE_LABELS[state] }}</StatusBadge>
</template>
