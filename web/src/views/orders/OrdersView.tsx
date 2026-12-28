import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ordersApi } from '../../api/purchasing';
import { EmptyState } from '../../components/EmptyState';
import { ErrorMessage } from '../../components/ErrorMessage';
import { LabelOptions } from '../../components/LabelOptions';
import { PageHeader } from '../../components/PageHeader';
import { useLoad } from '../../hooks/useLoad';
import { count, day, euro } from '../../lib/format';
import { ORDER_STATUS_LABELS, type OrderStatus } from '../../types/purchasing';
import { OrderBookDialog } from './OrderBookDialog';
import { OrderStatusBadge } from './OrderStatusBadge';

export function OrdersView() {
  const [status, setStatus] = useState<OrderStatus | ''>('');
  const [ordering, setOrdering] = useState(false);
  const { data: orders, loadError, reload } = useLoad(() => ordersApi.list(status), [status]);

  function saved(): void {
    setOrdering(false);
    void reload();
  }

  return (
    <>
      <PageHeader title="Orders" subtitle="A draft collects books for a supplier until you send it.">
        <button type="button" className="primary" onClick={() => setOrdering(true)}>
          Order a book
        </button>
      </PageHeader>
      <select
        value={status}
        onChange={(event) => setStatus(event.target.value as OrderStatus | '')}
        aria-label="Status"
      >
        <option value="">All orders</option>
        <LabelOptions labels={ORDER_STATUS_LABELS} />
      </select>
      <ErrorMessage message={loadError} />
      {orders && orders.length > 0 && (
        <table className="space-above">
          <thead>
            <tr>
              <th>Order</th>
              <th>Supplier</th>
              <th>Status</th>
              <th>Created</th>
              <th>Books</th>
              <th className="number">Total</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td>
                  <Link to={`/orders/${order.id}`}>Order {order.id}</Link>
                </td>
                <td>{order.supplierName}</td>
                <td>
                  <OrderStatusBadge status={order.status} />
                </td>
                <td>{day(order.createdOn)}</td>
                <td>
                  {count(
                    order.lines.reduce((sum, line) => sum + line.quantity, 0),
                    'book',
                  )}
                </td>
                <td className="number">{euro(order.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {orders?.length === 0 && <EmptyState>No orders found.</EmptyState>}
      {ordering && <OrderBookDialog onClose={() => setOrdering(false)} onSaved={saved} />}
    </>
  );
}
