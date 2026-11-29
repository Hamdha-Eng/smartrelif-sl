import { AlertCircle, Inbox, Loader2 } from 'lucide-react';
import Button from './Button';

/** Shared loading / empty / error states so every screen handles them the same way. */
export function LoadingState({ label = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500" role="status">
      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
      {label}
    </div>
  );
}

export function EmptyState({ title, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-14 text-center">
      <Inbox className="h-8 w-8 text-slate-300" aria-hidden="true" />
      <p className="font-medium text-slate-700">{title}</p>
      {message && <p className="max-w-sm text-sm text-slate-500">{message}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-red-100 bg-red-50 py-12 text-center" role="alert">
      <AlertCircle className="h-8 w-8 text-red-500" aria-hidden="true" />
      <p className="font-medium text-red-800">Couldn’t load this data</p>
      <p className="max-w-md text-sm text-red-700">{error?.message ?? 'Something went wrong.'}</p>
      {onRetry && <Button variant="outline" onClick={onRetry}>Try again</Button>}
    </div>
  );
}
