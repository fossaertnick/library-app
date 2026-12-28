import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ordersApi } from '../../api/purchasing';
import { ErrorMessage } from '../../components/ErrorMessage';
import { PageHeader } from '../../components/PageHeader';
import { useAction } from '../../hooks/useAction';
import { useLoad } from '../../hooks/useLoad';
import { useRouteId } from '../../hooks/useRouteId';
import { day, euro } from '../../lib/format';
import type { Order, OrderLine } from '../../types/purchasing';
import { OrderStatusBadge } from './OrderStatusBadge';
import { ReceiveDialog } from './ReceiveDialog';

export function OrderView() {
  const id = useRouteId();
  const { busy, error, run } = useAction();
  const { data: order, setData: setOrder, loadError } = useLoad(() => ordersApi.get(id));
  const [receiving, setReceiving] = useState<OrderLine | null>(null);

  const message = <ErrorMessage message={error || loadError} />;
  if (!order) return message;

  const isDraft = order.status === 'draft';
  const isSent = order.status === 'sent';
  const change = (action: () => Promise<Order>) => run(async () => setOrder(await action()));

  function cancel(): void {
    if (confirm('Cancel this order?')) void change(() => ordersApi.cancel(id));
  }

  function received(updated: Order): void {
    setOrder(updated);
    setReceiving(null);
  }

  return (
    <>
      {message}
      <PageHeader title={`Order ${order.id}`} subtitle={order.supplierName} back={{ to: '/orders', label: 'Orders' }}>
        <OrderStatusBadge status={order.status} />
        {isDraft && (
          <button
            type="button"
            className="primary"
            disabled={busy || order.lines.length === 0}
            onClick={() => change(() => ordersApi.send(id))}
          >
            Send order
          </button>
        )}
        {(isDraft || isSent) && (
          <button type="button" className="danger" disabled={busy} onClick={cancel}>
            Cancel order
          </button>
        )}
      </PageHeader>
      <p className="muted">
        Created on {day(order.createdOn)}
        {order.sentOn && ` · sent on ${day(order.sentOn)}`}
        {order.receivedOn && ` · received on ${day(order.receivedOn)}`}
      </p>
      <table>
        <thead>
          <tr>
            <th>Book</th>
            <th className="number">Number</th>
            <th className="number">Price</th>
            <th className="number">Received</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {order.lines.map((line) => (
            <tr key={line.id}>
              <td>
                {line.bookId ? (
                  <Link to={`/books/${line.bookId}`}>{line.title}</Link>
                ) : (
                  <>
                    {line.title} <span className="muted small">(not in the catalogue yet)</span>
                  </>
                )}
              </td>
              <td className="number">{line.quantity}</td>
              <td className="number">{euro(line.unitPrice)}</td>
              <td className="number">{line.received}</td>
              <td className="actions">
                {isDraft && (
                  <button type="button" disabled={busy} onClick={() => change(() => ordersApi.removeLine(id, line.id))}>
                    Remove
                  </button>
                )}
                {isSent && line.received < line.quantity && (
                  <button type="button" onClick={() => setReceiving(line)}>
                    Receive
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={2}>Total after discount</td>
            <td className="number">
              <strong>{euro(order.total)}</strong>
            </td>
            <td colSpan={2} />
          </tr>
        </tfoot>
      </table>
      {receiving && (
        <ReceiveDialog orderId={id} line={receiving} onClose={() => setReceiving(null)} onReceived={received} />
      )}
    </>
  );
}
