import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { workflowApi } from '../shared/api';

export function WorkflowDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: workflow, isLoading } = useQuery({
    queryKey: ['workflow', id],
    queryFn: () => workflowApi.get(id!),
    enabled: !!id,
  });

  if (isLoading) return <div className="p-8 text-center text-gray-400">Loading…</div>;
  if (!workflow)  return <div className="p-8 text-center text-gray-400">Workflow not found</div>;

  return (
    <div className="p-6 overflow-y-auto h-full">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/workflows" className="text-sm text-gray-500 hover:text-primary">← Workflows</Link>
        <h1 className="text-xl font-semibold text-gray-800">{workflow.name}</h1>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${
          workflow.status === 'active' ? 'bg-green-50 text-green-700' :
          workflow.status === 'paused' ? 'bg-amber-50 text-amber-700' : 'bg-gray-100 text-gray-600'
        }`}>{workflow.status}</span>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white border border-gray-100 rounded-xl p-4">
          <p className="text-xs text-gray-500">Executions</p>
          <p className="text-2xl font-semibold text-gray-800">{workflow.executionCount?.toLocaleString() ?? 0}</p>
        </div>
        <div className="bg-white border border-gray-100 rounded-xl p-4">
          <p className="text-xs text-gray-500">Nodes</p>
          <p className="text-2xl font-semibold text-gray-800">{workflow.nodes?.length ?? 0}</p>
        </div>
        <div className="bg-white border border-gray-100 rounded-xl p-4">
          <p className="text-xs text-gray-500">Created</p>
          <p className="text-sm font-medium text-gray-800 mt-1">{new Date(workflow.createdAt).toLocaleDateString()}</p>
        </div>
      </div>

      <div className="flex gap-3">
        <Link to="/" className="text-sm px-4 py-2 bg-primary text-white rounded-lg hover:opacity-90">Edit in Canvas</Link>
        <button className="text-sm px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50">Execute Now</button>
      </div>
    </div>
  );
}
