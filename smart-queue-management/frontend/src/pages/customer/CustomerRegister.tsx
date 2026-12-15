import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Landmark } from 'lucide-react';
import Alert from '../../components/Alert';
import Field from '../../components/Field';
import { useAuth } from '../../hooks/useAuth';
import { errorMessage } from '../../utils/format';

export default function CustomerRegister() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [key]: e.target.value });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await register({ ...form, fullName: form.fullName.trim(), email: form.email.trim(), phone: form.phone.trim() });
      navigate('/customer', { replace: true });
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
          <Link to="/" className="text-lg font-bold">Smart Queue</Link>
        </div>
      </header>
      <main className="mx-auto max-w-md px-4 py-10">
        <form onSubmit={onSubmit} className="card space-y-4 p-6">
          <div>
            <h1 className="text-2xl font-bold">Create your account</h1>
            <p className="mt-1 text-sm text-slate-500">It takes less than a minute.</p>
          </div>
          {error && <Alert>{error}</Alert>}
          <Field label="Full name" required maxLength={100} value={form.fullName} onChange={set('fullName')} />
          <Field label="Email" type="email" required autoComplete="username" value={form.email} onChange={set('email')} />
          <Field label="Phone (optional)" type="tel" maxLength={20} value={form.phone} onChange={set('phone')} />
          <Field label="Password (at least 6 characters)" type="password" required minLength={6} autoComplete="new-password" value={form.password} onChange={set('password')} />
          <button type="submit" className="btn-primary w-full" disabled={busy}>
            {busy ? 'Creating account…' : 'Create account'}
          </button>
          <p className="text-center text-sm text-slate-600">
            Already registered?{' '}
            <Link to="/customer/login" className="font-semibold text-brand-dark hover:underline">Sign in</Link>
          </p>
        </form>
      </main>
    </div>
  );
}
