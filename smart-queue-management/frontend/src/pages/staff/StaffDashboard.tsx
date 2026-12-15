import { useState } from 'react';
import { BellRing, CheckCheck, CheckCircle2 } from 'lucide-react';
import Alert from '../../components/Alert';
import Spinner from '../../components/Spinner';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { usePolling } from '../../hooks/usePolling';
import { staffApi } from '../../services/api';
import type { StaffDashboardData } from '../../types';
import { errorMessage, formatCurrency, formatTime } from '../../utils/format';

export default function StaffDashboard() {
  const { data, error, loading, reload, setData } = usePolling(() => staffApi.dashboard(), 4000);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  async function run(action: () => Promise<StaffDashboardData>) {
    if (busy) return;
    setBusy(true);
    setActionError('');
    try {
      setData(await action());
    } catch (e) {
      setActionError(errorMessage(e));
      void reload();
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <Spinner />;
  if (!data) return <Alert>{error || 'Could not load the dashboard.'}</Alert>;

  const { counter, current, waiting } = data;
  const canCall = !!counter && counter.status === 'AVAILABLE' && !current && waiting.length > 0;

  return (
    <div className="space-y-6">
      {error && <Alert kind="warning">Connection problem: {error}. Showing the last update.</Alert>}
      {actionError && <Alert>{actionError}</Alert>}

      {!counter ? (
        <Alert kind="warning">
          You are not assigned to a counter yet. Ask an admin to assign you to one, then refresh this page.
        </Alert>
      ) : (
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-pastel-peach p-4">
            <p className="text-sm text-slate-600">Your counter</p>
            <p className="mt-1 text-2xl font-bold">{counter.name}</p>
            <p className="mt-1 text-xs font-medium text-slate-700">
              Assigned work: {counter.serviceName ? `${counter.serviceName} (${counter.serviceCode})` : 'All services'}
            </p>
            <div className="mt-2"><StatusBadge status={counter.status} /></div>
          </div>
          <StatCard label="Customers waiting" value={waiting.length} tone="yellow" />
          <StatCard label="Now serving" value={current ? current.tokenNumber : '—'} tone="blue" />
        </div>
      )}

      {counter && (
        <section className="card">
          <h2 className="text-lg font-semibold">Current customer</h2>
          {current ? (
            <div className="mt-3 space-y-4">
              <div className="flex flex-wrap items-center gap-4">
                <span className="rounded-2xl bg-brand px-5 py-3 text-3xl font-bold text-white">{current.tokenNumber}</span>
                <div className="text-sm">
                  <p className="text-base font-semibold">{current.customerName}</p>
                  <p>{current.serviceName}</p>
                  {current.amount !== null && <p>Amount: {formatCurrency(current.amount)}</p>}
                  <p className="text-slate-500">Called at {formatTime(current.calledAt)}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button className="btn-primary" disabled={busy} onClick={() => run(staffApi.complete)}>
                  <CheckCircle2 className="h-4 w-4" /> Mark completed
                </button>
                <button
                  className="btn-secondary"
                  disabled={busy}
                  onClick={() => run(async () => { await staffApi.complete(); return staffApi.callNext(); })}
                >
                  <CheckCheck className="h-4 w-4" /> Complete and call next
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-3 space-y-3">
              <p className="text-sm text-slate-600">
                {waiting.length > 0
                  ? 'No one is at your counter. Call the next customer when you are ready.'
                  : counter.serviceName
                    ? `No customers are waiting for ${counter.serviceName} right now.`
                    : 'No customers are waiting right now.'}
              </p>
              <button className="btn-primary" disabled={busy || !canCall} onClick={() => run(staffApi.callNext)}>
                <BellRing className="h-4 w-4" /> Call next customer
              </button>
              {counter.status === 'INACTIVE' && <Alert kind="warning">Your counter is inactive. Ask an admin to activate it.</Alert>}
            </div>
          )}
        </section>
      )}

      <section className="card overflow-x-auto">
        <h2 className="text-lg font-semibold">
          {counter?.serviceName ? `Waiting queue — ${counter.serviceName} (FIFO)` : 'Waiting queue (first in, first out)'}
        </h2>
        {waiting.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">The queue is empty.</p>
        ) : (
          <table className="mt-3 w-full min-w-[560px]">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="th">#</th>
                <th className="th">Token</th>
                <th className="th">Customer</th>
                <th className="th">Service</th>
                <th className="th">Amount</th>
                <th className="th">Joined</th>
                <th className="th">Est. service</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {waiting.map((t) => (
                <tr key={t.id}>
                  <td className="td font-semibold">{t.position}</td>
                  <td className="td font-semibold">{t.tokenNumber}</td>
                  <td className="td">{t.customerName}</td>
                  <td className="td">{t.serviceName}</td>
                  <td className="td">{t.amount !== null ? formatCurrency(t.amount) : '—'}</td>
                  <td className="td">{formatTime(t.createdAt)}</td>
                  <td className="td">{t.estimatedServiceMinutes} min</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}