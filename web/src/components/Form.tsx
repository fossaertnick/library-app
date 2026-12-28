import type { ReactNode } from 'react';

/** A form that calls the action instead of loading a new page. */
export function Form(props: { className?: string; onSubmit: () => unknown; children: ReactNode }) {
  return (
    <form
      className={props.className ?? 'form'}
      onSubmit={(event) => {
        event.preventDefault();
        void props.onSubmit();
      }}
    >
      {props.children}
    </form>
  );
}
