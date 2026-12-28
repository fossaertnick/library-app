import { suppliersApi } from '../../api/purchasing';
import { useLoad } from '../../hooks/useLoad';

interface Props {
  supplierId: number | null;
  onChange: (supplierId: number) => void;
}

export function SupplierSelect({ supplierId, onChange }: Props) {
  const { data: suppliers } = useLoad(suppliersApi.list);
  return (
    <select value={supplierId ?? ''} onChange={(event) => onChange(Number(event.target.value))} required>
      <option value="" disabled>
        Choose a supplier…
      </option>
      {suppliers?.map((supplier) => (
        <option key={supplier.id} value={supplier.id}>
          {supplier.name}
          {supplier.discountPercent ? ` (−${supplier.discountPercent}%)` : ''}
        </option>
      ))}
    </select>
  );
}
