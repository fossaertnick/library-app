import { useRef, useState } from 'react';
import { Form } from '../../components/Form';

interface Props {
  label: string;
  button: string;
  disabled?: boolean;
  onScan: (barcode: string) => unknown;
}

/** A barcode scanner types the code and presses Enter; the field empties itself for the next book. */
export function ScanField({ label, button, disabled, onScan }: Props) {
  const [barcode, setBarcode] = useState('');
  const field = useRef<HTMLInputElement>(null);

  function submit(): void {
    const code = barcode.trim();
    if (!code) return;
    onScan(code);
    setBarcode('');
    field.current?.focus();
  }

  return (
    <Form className="row scan-field" onSubmit={submit}>
      <input
        ref={field}
        value={barcode}
        onChange={(event) => setBarcode(event.target.value)}
        placeholder={label}
        aria-label={label}
        autoComplete="off"
      />
      <button type="submit" className="primary" disabled={disabled || !barcode.trim()}>
        {button}
      </button>
    </Form>
  );
}
