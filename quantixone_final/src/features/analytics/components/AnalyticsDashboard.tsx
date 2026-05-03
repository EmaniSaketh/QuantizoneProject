import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  AreaChart, Area,
  PieChart, Pie, Cell, Tooltip,
  ResponsiveContainer, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import { analyticsApi, workflowApi } from '../../../shared/api';
import type { AnalyticsParams } from '../../../shared/api/analyticsApi';

const COLORS = ['#1A3C5E', '#2980B9', '#E67E22', '#27ae60', '#8e44ad'];
const RANGES = ['7d', '30d', '90d', 'custom'] as const;
type Range = typeof RANGES[number];

function MetricCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className="text-2xl font-semibold text-gray-800">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  );
}

function downloadCSV(filename: string, rows: Record<string, string | number>[]) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(','),
    ...rows.map((r) =>
      headers.map((h) => JSON.stringify(r[h] ?? '')).join(',')
    ),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function AnalyticsDashboard() {
  const [range, setRange] = useState<Range>('30d');
  const [workflowId, setWorkflowId] = useState<string>('all');
  const today = new Date().toISOString().slice(0, 10);
  const monthAgo = new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10);
  const [from, setFrom] = useState(monthAgo);
  const [to, setTo] = useState(today);

  const { data: workflows = [] } = useQuery({
    queryKey: ['workflows'],
    queryFn: workflowApi.list,
  });

  const params: AnalyticsParams = useMemo(
    () => ({
      workflowId: workflowId === 'all' ? undefined : workflowId,
      range,
      from: range === 'custom' ? from : undefined,
      to: range === 'custom' ? to : undefined,
    }),
    [range, workflowId, from, to]
  );

  const { data: metrics, isLoading, isError, refetch } = useQuery({
    queryKey: ['analytics', params],
    queryFn: () => analyticsApi.getMetrics(params),
    refetchInterval: 30_000,
  });

  function handleExport() {
    if (!metrics) return;
    downloadCSV(
      `analytics-${workflowId}-${range}.csv`,
      metrics.trend.map((p) => ({ date: p.timestamp, executions: p.value }))
    );
  }

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-gray-800">Analytics</h1>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={workflowId}
            onChange={(e) => setWorkflowId(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value="all">All workflows</option>
            {workflows.map((w) => (
              <option key={w.id} value={w.id}>{w.name}</option>
            ))}
          </select>

          <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
            {RANGES.map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                  range === r ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {r === '7d' ? '7d' : r === '30d' ? '30d' : r === '90d' ? '90d' : 'Custom'}
              </button>
            ))}
          </div>

          {range === 'custom' && (
            <div className="flex items-center gap-1 text-sm">
              <input
                type="date"
                value={from}
                max={to}
                onChange={(e) => setFrom(e.target.value)}
                className="border border-gray-200 rounded-lg px-2 py-1 text-xs"
              />
              <span className="text-gray-400">→</span>
              <input
                type="date"
                value={to}
                min={from}
                max={today}
                onChange={(e) => setTo(e.target.value)}
                className="border border-gray-200 rounded-lg px-2 py-1 text-xs"
              />
            </div>
          )}

          <button
            onClick={handleExport}
            disabled={!metrics}
            className="text-xs px-3 py-1.5 rounded-lg bg-primary text-white hover:opacity-90 disabled:opacity-40"
          >
            ⬇ Export CSV
          </button>
        </div>
      </div>

      {isError && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-sm flex justify-between items-center">
          <span>Failed to load analytics. Please retry.</span>
          <button onClick={() => refetch()} className="text-xs underline">Retry</button>
        </div>
      )}

      {isLoading && !metrics && (
        <div className="p-12 text-center text-gray-400">Loading analytics…</div>
      )}

      {metrics && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard label="Total Executions" value={metrics.totalExecutions.toLocaleString()} />
            <MetricCard label="Success Rate" value={`${metrics.successRate}%`} sub="↑ 2.1% vs last period" />
            <MetricCard label="Avg Duration" value={`${metrics.avgDuration}s`} />
            <MetricCard label="Error Rate" value={`${metrics.errorRate}%`} sub="↓ 0.4% vs last period" />
          </div>

          <div className="bg-white border border-gray-100 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-4">Execution Trend</h3>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={metrics.trend}>
                <defs>
                  <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2980B9" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#2980B9" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="timestamp" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="value" stroke="#2980B9" fill="url(#grad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white border border-gray-100 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-gray-700 mb-4">Channel Distribution</h3>
              <div className="flex items-center gap-4">
                <ResponsiveContainer width={140} height={140}>
                  <PieChart>
                    <Pie data={metrics.channelDistribution} dataKey="value" cx="50%" cy="50%" outerRadius={60} innerRadius={35}>
                      {metrics.channelDistribution.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-col gap-2">
                  {metrics.channelDistribution.map((item, i) => (
                    <div key={item.name} className="flex items-center gap-2 text-sm">
                      <div className="w-3 h-3 rounded-sm" style={{ background: COLORS[i % COLORS.length] }} />
                      <span className="text-gray-600">{item.name}</span>
                      <span className="font-medium text-gray-800">{item.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-100 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-gray-700 mb-4">Conversion Funnel</h3>
              <div className="space-y-3">
                {metrics.funnelData.map((item, i) => (
                  <div key={item.stage}>
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>{item.stage}</span>
                      <span>{item.value.toLocaleString()} · {item.percentage}%</span>
                    </div>
                    <div className="h-6 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${item.percentage}%`, background: COLORS[i] }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
