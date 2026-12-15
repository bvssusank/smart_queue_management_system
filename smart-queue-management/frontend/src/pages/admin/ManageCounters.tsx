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
import type { Counter, CounterStatus } from '../../types';
import { errorMessage } from '../../utils/format';

export default function ManageCounters() {
  const counters = usePolling(() => adminApi.counters(), 6000);
  const staff = usePolling(() => adminApi.users('STAFF'), 15000);
  const services = usePolling(() => adminApi.services(), 30000);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Counter | null>(null);
  const [number, setNumber] = useState('');
  const [name, setName] = useState('');
  const [status, setStatus] = useState<CounterStatus>('AVAILABLE');
  const [staffId, setStaffId] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  function openCreate() {
    const next = Math.max(0, ...(counters.data ?? []).map((c) => c.number)) + 1;
    setNumber(String(next));
    setName(`Counter ${next}`);
    setServiceId('');
    setFormError('');
    setCreating(true);
  }

  function openEdit(c: Counter) {
    setName(c.name);
    setStatus(c.status === 'SERVING' ? 'AVAILABLE' : c.status);
    setStaffId(c.staffId ? String(c.staffId) : '');
    setServiceId(c.serviceId ? String(c.serviceId) : '');
    setFormError('');
    setEditing(c);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setFormError('');
    try {
      const selectedServiceId = serviceId ? Number(serviceId) : null;
      if (editing) {
        await adminApi.updateCounter(editing.id, {
          name: name.trim(),
          status,
          assignedStaffId: staffId ? Number(staffId) : null,
          serviceId: selectedServiceId,
        });
      } else {
        await adminApi.createCounter(Number(number), name.trim(), selectedServiceId);
      }
      setCreating(false);
      setEditing(null);
      await counters.reload();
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

  if (counters.loading) return <Spinner />;
  const activeStaff = (staff.data ?? []).filter((s) => s.active);
  const availableServices = services.data ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Counters</h1>
        <button className="btn-primary" onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add counter
        </button>
      </div>
      {counters.error && <Alert>{counters.error}</Alert>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(counters.data ?? []).map((c) => (
          <div key={c.id} className="card">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-lg font-semibold">{c.name}</p>
                <p className="text-sm text-slate-500">Counter number {c.number}</p>
              </div>
              <StatusBadge status={c.status} />
            </div>
            <dl className="mt-3 space-y-1 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Assigned work</dt>
                <dd className="font-medium text-brand-dark">
                  {c.serviceName ? `${c.serviceName} (${c.serviceCode})` : 'All services'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Staff</dt>
                <dd className="font-medium">{c.staffName ?? 'Not assigned'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Serving</dt>
                <dd className="font-medium">{c.currentToken ?? '—'}</dd>
              </div>
            </dl>
            <button className="btn-secondary mt-4 w-full" onClick={() => openEdit(c)}>
              <Pencil className="h-4 w-4" /> Manage
            </button>
          </div>
        ))}
      </div>
      {counters.data?.length === 0 && <p className="text-sm text-slate-500">No counters yet. Add the first one.</p>}

      {(creating || editing) && (
        <Modal title={editing ? `Manage ${editing.name}` : 'Add counter'} onClose={close}>
          <form onSubmit={onSubmit} className="space-y-4">
            {formError && <Alert>{formError}</Alert>}
            {!editing && (
              <Field
                label="Counter number"
                type="number"
                min="1"
                max="99"
                required
                value={number}
                onChange={(e) => setNumber(e.target.value)}
              />
            )}
            <Field label="Counter name" required maxLength={50} value={name} onChange={(e) => setName(e.target.value)} />
            <label className="block text-sm font-medium">
              Assigned service (work)
              <select
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30 disabled:bg-slate-100"
                value={serviceId}
                disabled={editing?.status === 'SERVING'}
                onChange={(e) => setServiceId(e.target.value)}
              >
                <option value="">All services (general counter)</option>
                {availableServices.map((srv) => (
                  <option key={srv.id} value={srv.id}>
                    {srv.name} ({srv.code})
                  </option>
                ))}
              </select>
            </label>
            {editing && (
              <>
                <label className="block text-sm font-medium">
                  Status
                  <select
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30 disabled:bg-slate-100"
                    value={editing.status === 'SERVING' ? 'SERVING' : status}
                    disabled={editing.status === 'SERVING'}
                    onChange={(e) => setStatus(e.target.value as CounterStatus)}
                  >
                    {editing.status === 'SERVING' && <option value="SERVING">Serving a customer</option>}
                    <option value="AVAILABLE">Available</option>
                    <option value="INACTIVE">Inactive</option>
                  </select>
                </label>
                <label className="block text-sm font-medium">
                  Assigned staff
                  <select
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30 disabled:bg-slate-100"
                    value={staffId}
                    disabled={editing.status === 'SERVING'}
                    onChange={(e) => setStaffId(e.target.value)}
                  >
                    <option value="">Not assigned</option>
                    {activeStaff.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.fullName}
                      </option>
                    ))}
                  </select>
                </label>
                {editing.status === 'SERVING' && (
                  <p className="text-xs text-slate-500">
                    Status, staff, and assigned service cannot change while a customer is being served.
                  </p>
                )}
              </>
            )}
            <div className="flex gap-2">
              <button type="submit" className="btn-primary flex-1" disabled={busy}>
                {busy ? 'Saving…' : 'Save'}
              </button>
              <button type="button" className="btn-secondary" disabled={busy} onClick={close}>
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}