import { useId } from 'react';

/**
 * Label + input + error message wired together with htmlFor / aria-describedby,
 * so screen readers read the error when the field is focused.
 * `children` is a render function that receives the props to spread on the input.
 */
export default function FormField({ label, error, hint, children }) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">{label}</label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy })}
      {hint && !error && <p id={`${id}-hint`} className="mt-1 text-xs text-slate-500">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}

export const inputClass = `w-full rounded-lg border border-slate-200 px-3 py-2 text-sm
  focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100
  aria-[invalid=true]:border-red-400`;
