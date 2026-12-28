import { StatusBadge, type Tone } from '../../components/StatusBadge';
import { MEMBER_STATE_LABELS, type MemberState } from '../../types/members';

const TONES: Record<MemberState, Tone> = { active: 'good', expired: 'warning', blocked: 'bad' };

export function MemberStateBadge({ state }: { state: MemberState }) {
  return <StatusBadge tone={TONES[state]}>{MEMBER_STATE_LABELS[state]}</StatusBadge>;
}
