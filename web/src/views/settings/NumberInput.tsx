interface Props {
  value: number;
  onChange: (value: number) => void;
  label?: string;
  min?: number;
  max?: number;
  step?: number;
}

/** A field for a number; while it is empty the value is NaN, which the server refuses. */
export function NumberInput({ value, onChange, label, ...limits }: Props) {
  return (
    <input
      type="number"
      aria-label={label}
      value={Number.isNaN(value) ? '' : value}
      onChange={(event) => onChange(event.target.valueAsNumber)}
      {...limits}
    />
  );
}
