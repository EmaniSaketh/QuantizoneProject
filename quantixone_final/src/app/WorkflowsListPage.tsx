import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { workflowApi } from '../shared/api';

export function WorkflowsListPage() {
  const qc = useQueryClient();
  const { data: workflows = [], isLoading } = useQuery({ queryKey: ['workflows'], queryFn: workflowApi.list });

  const deleteMutation = useMutation({
    mutationFn: workflowApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['workflows'] }),
  });

  if (isLoading) return <div className="p-8 text-center text-gray-400">Loading workflows…</div>;

  return (
    <div className="p-6 overflow-y-auto h-full">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-gray-800">Workflows</h1>
        <Link to="/" className="text-sm px-4 py-2 bg-primary text-white rounded-lg hover:opacity-90">
          + New Workflow
        </Link>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Name</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Executions</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {workflows.map((w) => (
              <tr key={w.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <Link to={`/workflows/${w.id}`} className="font-medium text-gray-800 hover:text-primary">{w.name}</Link>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${
                    w.status === 'active' ? 'bg-green-50 text-green-700' :
                    w.status === 'paused' ? 'bg-amber-50 text-amber-700' : 'bg-gray-100 text-gray-600'
                  }`}>{w.status}</span>
                </td>
                <td className="px-4 py-3 text-gray-600">{w.executionCount?.toLocaleString() ?? 0}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <Link to={`/`} className="text-xs text-primary hover:underline">Edit</Link>
                    <button onClick={() => deleteMutation.mutate(w.id)} className="text-xs text-red-500 hover:underline">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {workflows.length === 0 && <p className="text-center py-10 text-gray-400">No workflows yet</p>}
      </div>
    </div>
  );
}
