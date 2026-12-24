import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';

interface Base { label: string; hint?: string; error?: string }

function Wrapper({ id, label, hint, error, children }: Base & { id: string; children: ReactNode }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && <p className="hint" id={`${id}-hint`}>{hint}</p>}
      {children}
      {error && <p className="field-error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}

const described = (id: string, { hint, error }: Omit<Base, 'label'>) => ({
  id,
  'aria-describedby': [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined,
  'aria-invalid': error ? true : undefined,
});

export function TextField({ label, hint, error, ...input }: Base & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return <Wrapper {...{ id, label, hint, error }}><input {...input} {...described(id, { hint, error })} /></Wrapper>;
}

export function TextArea({ label, hint, error, ...input }: Base & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return <Wrapper {...{ id, label, hint, error }}><textarea rows={4} {...input} {...described(id, { hint, error })} /></Wrapper>;
}

export function SelectField({ label, hint, error, options, ...input }: Base & { options: string[] } & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <Wrapper {...{ id, label, hint, error }}>
      <select {...input} {...described(id, { hint, error })}>
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
    </Wrapper>
  );
}

/** Champs texte d'un formulaire, sans espaces autour. */
export function readForm(form: HTMLFormElement) {
  const values = new FormData(form);
  return (name: string) => String(values.get(name) ?? '').trim();
}

/** Après un envoi refusé, amène au premier champ à corriger. */
export function focusFirstError(form: HTMLFormElement) {
  requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
}
