import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { workflowApi, analyticsApi } from '../shared/api';

function StatCard({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: string }) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-5">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className="text-3xl font-semibold text-gray-800">{value}</p>
      {sub && <p className={`text-xs mt-1 ${accent ?? 'text-gray-400'}`}>{sub}</p>}
    </div>
  );
}

export function DashboardPage() {
  const { data: workflows = [] } = useQuery({ queryKey: ['workflows'], queryFn: workflowApi.list });
  const { data: metrics } = useQuery({
    queryKey: ['analytics', { range: '30d' }],
    queryFn: () => analyticsApi.getMetrics({ range: '30d' }),
  });

  const active = workflows.filter((w) => w.status === 'active').length;

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-800">Dashboard</h1>
          <p className="text-sm text-gray-500">Overview of your workflows</p>
        </div>
        <Link to="/" className="text-sm px-4 py-2 bg-primary text-white rounded-lg hover:opacity-90">
          + New Workflow
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Active Workflows" value={String(active)} sub={`${workflows.length} total`} />
        <StatCard label="Executions (30d)" value={metrics?.totalExecutions.toLocaleString() ?? '…'} sub="↑ 12% vs last month" accent="text-green-600" />
        <StatCard label="Success Rate" value={metrics ? `${metrics.successRate}%` : '…'} />
        <StatCard label="Avg Duration" value={metrics ? `${metrics.avgDuration}s` : '…'} />
      </div>

      <div className="bg-white border border-gray-100 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-700">Recent Workflows</h2>
          <Link to="/workflows" className="text-xs text-primary hover:underline">View all →</Link>
        </div>
        <div className="divide-y">
          {workflows.slice(0, 5).map((w) => (
            <Link
              key={w.id}
              to={`/workflows/${w.id}`}
              className="flex items-center justify-between py-3 hover:bg-gray-50 -mx-2 px-2 rounded-lg"
            >
              <div>
                <p className="font-medium text-gray-800">{w.name}</p>
                <p className="text-xs text-gray-500">{w.executionCount?.toLocaleString() ?? 0} executions</p>
              </div>
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${
                  w.status === 'active'
                    ? 'bg-green-50 text-green-700'
                    : w.status === 'paused'
                    ? 'bg-amber-50 text-amber-700'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                {w.status}
              </span>
            </Link>
          ))}
          {workflows.length === 0 && (
            <p className="py-6 text-center text-sm text-gray-400">No workflows yet</p>
          )}
        </div>
      </div>
    </div>
  );
}
