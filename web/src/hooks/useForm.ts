import { useState, type ChangeEvent } from 'react';

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** The values of a form, with the props that connect a field to one of them, e.g. <input {...text('name')} />. */
export function useForm<T extends object>(initial: T) {
  const [form, setForm] = useState(initial);
  const set = (values: Partial<T>) => setForm((current) => ({ ...current, ...values }));
  const change = (name: keyof T, value: unknown) => set({ [name]: value } as Partial<T>);

  const text = (name: keyof T) => ({
    value: (form[name] as string | null) ?? '',
    onChange: (event: ChangeEvent<Field>) => change(name, event.target.value),
  });

  /** A choice between ids; the empty choice is null. */
  const id = (name: keyof T) => ({
    value: (form[name] as number | null) ?? '',
    onChange: (event: ChangeEvent<Field>) =>
      change(name, event.target.value === '' ? null : Number(event.target.value)),
  });

  const number = (name: keyof T) => ({ type: 'number', ...id(name) });

  const check = (name: keyof T) => ({
    type: 'checkbox',
    checked: form[name] as boolean,
    onChange: (event: ChangeEvent<HTMLInputElement>) => change(name, event.target.checked),
  });

  return { form, set, text, id, number, check };
}
