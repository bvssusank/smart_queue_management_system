import Alert from '../../components/Alert';
import Spinner from '../../components/Spinner';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { usePolling } from '../../hooks/usePolling';
import { adminApi } from '../../services/api';
import type { Token } from '../../types';
import { formatCurrency, formatTime } from '../../utils/format';

function QueueTable({ title, rows, serving }: { title: string; rows: Token[]; serving?: boolean }) {
  return (
    <section className="card overflow-x-auto">
      <h2 className="text-lg font-semibold">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">Nothing here right now.</p>
      ) : (
        <table className="mt-3 w-full min-w-[520px]">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="th">{serving ? 'Counter' : '#'}</th>
              <th className="th">Token</th>
              <th className="th">Customer</th>
              <th className="th">Service</th>
              <th className="th">Amount</th>
              <th className="th">{serving ? 'Called' : 'Joined'}</th>
              <th className="th">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((t) => (
              <tr key={t.id}>
                <td className="td font-semibold">{serving ? t.counterNumber : t.position}</td>
                <td className="td font-semibold">{t.tokenNumber}</td>
                <td className="td">{t.customerName}</td>
                <td className="td">{t.serviceName}</td>
                <td className="td">{t.amount !== null ? formatCurrency(t.amount) : '—'}</td>
                <td className="td">{formatTime(serving ? t.calledAt : t.createdAt)}</td>
                <td className="td"><StatusBadge status={t.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

export default function AdminDashboard() {
  const stats = usePolling(() => adminApi.stats(), 5000);
  const queue = usePolling(() => adminApi.queue(), 5000);

  if (stats.loading || queue.loading) return <Spinner />;
  const error = stats.error || queue.error;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Branch overview</h1>
      {error && <Alert>{error}</Alert>}
      {stats.data && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
          <StatCard label="Waiting" value={stats.data.waiting} tone="yellow" />
          <StatCard label="Being served" value={stats.data.serving} tone="blue" />
          <StatCard label="Completed today" value={stats.data.completedToday} tone="green" />
          <StatCard label="Open counters" value={stats.data.activeCounters} tone="peach" />
          <StatCard label="Staff" value={stats.data.staff} tone="peach" />
          <StatCard label="Customers" value={stats.data.customers} tone="peach" />
        </div>
      )}
      {queue.data && (
        <>
          <QueueTable title="Now serving" rows={queue.data.serving} serving />
          <QueueTable title="Waiting queue" rows={queue.data.waiting} />
        </>
      )}
    </div>
  );
}
