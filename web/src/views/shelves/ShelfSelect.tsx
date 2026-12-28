import { shelvesApi } from '../../api/shelves';
import { useLoad } from '../../hooks/useLoad';

interface Props {
  shelfId: number | null;
  onChange: (shelfId: number | null) => void;
}

/** All shelves with the room that is left; a full shelf cannot be chosen. */
export function ShelfSelect({ shelfId, onChange }: Props) {
  const { data: shelves } = useLoad(shelvesApi.list);
  return (
    <select
      value={shelfId ?? ''}
      onChange={(event) => onChange(event.target.value ? Number(event.target.value) : null)}
    >
      <option value="">No shelf yet</option>
      {shelves?.map((shelf) => (
        <option key={shelf.id} value={shelf.id} disabled={shelf.copyCount >= shelf.capacity}>
          {shelf.code} – {shelf.description} ({shelf.capacity - shelf.copyCount} free)
        </option>
      ))}
    </select>
  );
}
