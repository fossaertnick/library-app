import { useState } from 'react';
import { suppliersApi } from '../../api/purchasing';
import { EmptyState } from '../../components/EmptyState';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { PageHeader } from '../../components/PageHeader';
import { useAction } from '../../hooks/useAction';
import { useForm } from '../../hooks/useForm';
import { useLoad } from '../../hooks/useLoad';
import type { Supplier, SupplierInput } from '../../types/purchasing';

const EMPTY: SupplierInput = { name: '', email: '', discountPercent: 0 };

export function SuppliersView() {
  const { busy, error, run } = useAction();
  const { data: suppliers, loadError, reload } = useLoad(suppliersApi.list);
  const [editingId, setEditingId] = useState<number | null>(null);
  const { form, set, text, number } = useForm(EMPTY);

  function edit({ id, name, email, discountPercent }: Supplier): void {
    setEditingId(id);
    set({ name, email, discountPercent });
  }

  function reset(): void {
    setEditingId(null);
    set(EMPTY);
  }

  const save = () =>
    run(async () => {
      if (editingId === null) await suppliersApi.create(form);
      else await suppliersApi.update(editingId, form);
      reset();
      await reload();
    });

  async function remove(supplier: Supplier): Promise<void> {
    if (!confirm(`Remove ${supplier.name}?`)) return;
    await run(async () => {
      await suppliersApi.remove(supplier.id);
      await reload();
    });
  }

  return (
    <>
      <PageHeader title="Suppliers" subtitle="Where the library buys its books." />
      <Form className="row card space-below" onSubmit={save}>
        <input {...text('name')} placeholder="Name" required aria-label="Name" />
        <input {...text('email')} type="email" placeholder="E-mail" required aria-label="E-mail" />
        <label>
          Discount <input {...number('discountPercent')} className="short" min={0} max={80} /> %
        </label>
        <button type="submit" className="primary" disabled={busy}>
          {editingId === null ? 'Add supplier' : 'Save'}
        </button>
        {editingId !== null && (
          <button type="button" onClick={reset}>
            Cancel
          </button>
        )}
      </Form>
      <ErrorMessage message={error || loadError} />
      {suppliers && suppliers.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>E-mail</th>
              <th className="number">Discount</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {suppliers.map((supplier) => (
              <tr key={supplier.id}>
                <td>{supplier.name}</td>
                <td>{supplier.email}</td>
                <td className="number">{supplier.discountPercent}%</td>
                <td className="actions">
                  <button type="button" onClick={() => edit(supplier)}>
                    Edit
                  </button>
                  <button type="button" className="danger" disabled={busy} onClick={() => remove(supplier)}>
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {suppliers?.length === 0 && <EmptyState>No suppliers yet.</EmptyState>}
    </>
  );
}
