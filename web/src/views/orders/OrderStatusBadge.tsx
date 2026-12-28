import { StatusBadge, type Tone } from '../../components/StatusBadge';
import { ORDER_STATUS_LABELS, type OrderStatus } from '../../types/purchasing';

const TONES: Record<OrderStatus, Tone> = { draft: 'neutral', sent: 'warning', received: 'good', cancelled: 'bad' };

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <StatusBadge tone={TONES[status]}>{ORDER_STATUS_LABELS[status]}</StatusBadge>;
}
