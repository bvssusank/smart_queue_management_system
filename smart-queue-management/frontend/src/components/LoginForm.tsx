import { useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Landmark } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { errorMessage } from '../utils/format';
import { homeFor } from '../utils/routes';
import Alert from './Alert';
import Field from './Field';

export default function LoginForm({
  portal,
  title,
  subtitle,
  hint,
  footer,
}: {
  portal: 'customer' | 'staff';
  title: string;
  subtitle: string;
  hint?: string;
  footer?: ReactNode;
}) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const user = await login(email.trim(), password, portal);
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from && from.startsWith(homeFor(user.role)) ? from : homeFor(user.role), { replace: true });
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-brand py-4 text-white">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4">
          <Landmark className="h-6 w-6" />
          <Link to="/" className="text-lg font-bold">
            Smart Queue
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-md px-4 py-10">
        <form onSubmit={onSubmit} className="card space-y-4 p-6">
          <div>
            <h1 className="text-2xl font-bold text-charcoal">{title}</h1>
            <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
          </div>
          {error && <Alert>{error}</Alert>}
          <Field label="Email" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Field label="Password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="submit" className="btn-primary w-full" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
          {hint && <p className="rounded-xl bg-pastel-peach px-3 py-2 text-xs text-slate-700">{hint}</p>}
          {footer && <div className="text-center text-sm text-slate-600">{footer}</div>}
        </form>
        <p className="mt-4 text-center text-sm">
          <Link to="/" className="text-slate-500 hover:text-brand">
            Back to home
          </Link>
        </p>
      </main>
    </div>
  );
}
