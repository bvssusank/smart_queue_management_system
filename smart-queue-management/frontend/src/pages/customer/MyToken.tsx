import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Hourglass, Users } from 'lucide-react';
import Alert from '../../components/Alert';
import Spinner from '../../components/Spinner';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { usePolling } from '../../hooks/usePolling';
import { customerApi } from '../../services/api';
import { formatCurrency, formatTime, formatWait } from '../../utils/format';

export default function MyToken() {
  const navigate = useNavigate();
  const { data: token, error, loading } = usePolling(() => customerApi.currentToken(), 5000);
  const { data: info } = usePolling(() => customerApi.queueInfo(), 10000);

  useEffect(() => {
    if (!loading && token === null && !error) navigate('/customer', { replace: true });
  }, [loading, token, error, navigate]);

  if (loading) return <Spinner />;
  if (!token) return error ? <Alert>{error}</Alert> : null;

  return (
    <div className="mx-auto max-w-xl space-y-4">
      {error && <Alert kind="warning">Connection problem: {error}. Showing the last update.</Alert>}

      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <div className="bg-brand px-6 py-5 text-white">
          <p className="text-sm text-white/80">Your token</p>
          <p className="text-5xl font-bold tracking-wide">{token.tokenNumber}</p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-4">
          <div>
            <p className="font-semibold">{token.serviceName}</p>
            {token.amount !== null && <p className="text-sm text-slate-500">Amount: {formatCurrency(token.amount)}</p>}
            <p className="text-xs text-slate-500">Issued at {formatTime(token.createdAt)}</p>
          </div>
          <StatusBadge status={token.status} />
        </div>
      </div>

      {token.status === 'WAITING' && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <StatCard label="Your position" value={`#${token.position}`} tone="yellow" />
            <StatCard label="People ahead" value={token.customersAhead} tone="blue" />
            <StatCard label="Estimated wait" value={token.estimatedWaitMinutes === null ? '—' : token.estimatedWaitMinutes <= 0 ? '< 1 min' : `${token.estimatedWaitMinutes} min`} tone="peach" />
          </div>
          <div className="card flex items-start gap-3 text-sm text-slate-600">
            <Hourglass className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
            <p>
              {formatWait(token.estimatedWaitMinutes)}. This is an estimate, not a guaranteed time. It updates
              automatically while you wait.
              {info && ` ${info.waiting} waiting, ${info.activeCounters} counter(s) open.`}
            </p>
          </div>
        </>
      )}

      {token.status === 'SERVING' && (
        <div className="rounded-2xl bg-pastel-blue p-6 text-center">
          <Users className="mx-auto h-8 w-8 text-blue-700" />
          <p className="mt-2 text-xl font-bold">It's your turn</p>
          <p className="mt-1 text-slate-700">
            Please go to <span className="font-bold">Counter {token.counterNumber}</span>.
          </p>
        </div>
      )}

      {token.status === 'COMPLETED' && (
        <div className="rounded-2xl bg-pastel-green p-6 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-green-700" />
          <p className="mt-2 text-xl font-bold">Service completed</p>
          <p className="mt-1 text-slate-700">Thank you for visiting.</p>
          <Link to="/customer" className="btn-primary mt-4">Get a new token</Link>
        </div>
      )}
    </div>
  );
}
