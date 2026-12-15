import { useState } from 'react';
import type { FormEvent } from 'react';
import { Pencil, Plus } from 'lucide-react';
import Alert from '../../components/Alert';
import Field from '../../components/Field';
import Modal from '../../components/Modal';
import Spinner from '../../components/Spinner';
import StatusBadge from '../../components/StatusBadge';
import { usePolling } from '../../hooks/usePolling';
import { adminApi } from '../../services/api';
import type { Role, User } from '../../types';
import { errorMessage, formatDate } from '../../utils/format';

type Tab = 'STAFF' | 'CUSTOMER';

function UserSection({ role }: { role: Tab }) {
  const label = role === 'STAFF' ? 'staff member' : 'customer';
  const { data, error, loading, reload } = usePolling(() => adminApi.users(role as Role), 10000);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '', active: true });

  function openCreate() {
    setForm({ fullName: '', email: '', phone: '', password: '', active: true });
    setFormError('');
    setCreating(true);
  }

  function openEdit(u: User) {
    setForm({ fullName: u.fullName, email: u.email, phone: u.phone ?? '', password: '', active: u.active });
    setFormError('');
    setEditing(u);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setFormError('');
    try {
      if (editing) {
        await adminApi.updateUser(editing.id, {
          fullName: form.fullName.trim(),
          phone: form.phone.trim(),
          active: form.active,
          password: form.password,
        });
      } else {
        await adminApi.createUser({
          role,
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          password: form.password,
        });
      }
      setCreating(false);
      setEditing(null);
      await reload();
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const close = () => {
    if (!busy) {
      setCreating(false);
      setEditing(null);
    }
  };

  return (
    <section className="card overflow-x-auto">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{role === 'STAFF' ? 'Staff' : 'Customers'}</h2>
        <button className="btn-primary" onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add {label}
        </button>
      </div>
      {error && <div className="mt-3"><Alert>{error}</Alert></div>}
      {loading ? (
        <Spinner />
      ) : !data || data.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">No {label}s yet. Add the first one.</p>
      ) : (
        <table className="mt-3 w-full min-w-[560px]">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="th">Name</th>
              <th className="th">Email</th>
              <th className="th">Phone</th>
              <th className="th">Joined</th>
              <th className="th">Status</th>
              <th className="th" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.map((u) => (
              <tr key={u.id}>
                <td className="td font-medium">{u.fullName}</td>
                <td className="td">{u.email}</td>
                <td className="td">{u.phone || '—'}</td>
                <td className="td">{formatDate(u.createdAt)}</td>
                <td className="td"><StatusBadge status={u.active ? 'ACTIVE' : 'DISABLED'} /></td>
                <td className="td text-right">
                  <button className="btn-secondary px-3 py-1.5" onClick={() => openEdit(u)}>
                    <Pencil className="h-4 w-4" /> Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {(creating || editing) && (
        <Modal title={editing ? `Edit ${label}` : `Add ${label}`} onClose={close}>
          <form onSubmit={onSubmit} className="space-y-4">
            {formError && <Alert>{formError}</Alert>}
            <Field label="Full name" required maxLength={100} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            <Field label="Email" type="email" required disabled={!!editing} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Field label="Phone (optional)" type="tel" maxLength={20} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <Field
              label={editing ? 'New password (leave empty to keep the current one)' : 'Password (at least 6 characters)'}
              type="password"
              required={!editing}
              minLength={editing && !form.password ? undefined : 6}
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            {editing && (
              <label className="flex items-center gap-2 text-sm font-medium">
                <input type="checkbox" className="h-4 w-4 accent-orange-500" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
                Account is active (disabled accounts cannot log in)
              </label>
            )}
            <div className="flex gap-2">
              <button type="submit" className="btn-primary flex-1" disabled={busy}>
                {busy ? 'Saving…' : 'Save'}
              </button>
              <button type="button" className="btn-secondary" disabled={busy} onClick={close}>Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  );
}

export default function ManageUsers() {
  const [tab, setTab] = useState<Tab>('STAFF');
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Staff and customers</h1>
      <div className="inline-flex rounded-xl bg-white p-1 ring-1 ring-slate-200">
        {(['STAFF', 'CUSTOMER'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-lg px-4 py-1.5 text-sm font-semibold ${tab === t ? 'bg-brand text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            {t === 'STAFF' ? 'Staff' : 'Customers'}
          </button>
        ))}
      </div>
      <UserSection key={tab} role={tab} />
    </div>
  );
}
