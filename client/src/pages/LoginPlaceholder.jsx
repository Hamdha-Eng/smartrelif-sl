import { Link } from 'react-router-dom';

/**
 * Placeholder for the Secure Sign-in screen (SRSL-29 / SRSL-30 / SRSL-31, S. M. Weerasingha).
 * Replace this file with the real login page. When the login succeeds, save the
 * JWT with localStorage.setItem(TOKEN_STORAGE_KEY, token) from services/api.js:
 * every API call then sends it automatically.
 */
export default function LoginPlaceholder() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 text-center shadow-sm">
        <img src="/logo.svg" alt="SmartRelief SL" className="mx-auto h-16 w-16" />
        <h1 className="mt-4 text-xl font-semibold text-slate-900">Sign-in screen coming soon</h1>
        <p className="mt-2 text-sm text-slate-600">The secure login page is being built in SRSL-29.</p>
        <Link to="/registry/teachers" className="mt-6 inline-block rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white">
          Continue to the admin portal
        </Link>
      </div>
    </div>
  );
}
