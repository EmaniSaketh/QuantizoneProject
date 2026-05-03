import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  useReactFlow,
  ReactFlowProvider,
  type Connection,
  type Node,
  type Edge,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { useCallback, useEffect } from 'react';
import { nodeTypes } from './CustomNodes';
import { useWorkflowStore } from '../../../shared/stores';
import type { WorkflowEdge, WorkflowNode } from '../../../shared/types';

const NODE_COLORS: Record<string, string> = {
  trigger: '#1A3C5E',
  action: '#2980B9',
  condition: '#E67E22',
  delay: '#FDF2E9',
};

function CanvasInner() {
  const storeNodes = useWorkflowStore((s) => s.nodes);
  const storeEdges = useWorkflowStore((s) => s.edges);
  const setStoreEdges = useWorkflowStore((s) => s.setEdges);

  const [nodes, setLocalNodes, onNodesChange] = useNodesState(storeNodes as Node[]);
  const [edges, setLocalEdges, onEdgesChange] = useEdgesState(storeEdges as Edge[]);
  const { fitView } = useReactFlow();

  // Sync incoming changes from store (e.g. AI generation, palette adds)
  useEffect(() => {
    setLocalNodes(storeNodes as Node[]);
    // Re-frame the viewport so newly added nodes are visible
    if (storeNodes.length) {
      requestAnimationFrame(() => fitView({ duration: 400, padding: 0.2 }));
    }
  }, [storeNodes, setLocalNodes, fitView]);

  useEffect(() => {
    setLocalEdges(storeEdges as Edge[]);
  }, [storeEdges, setLocalEdges]);

  const onConnect = useCallback(
    (params: Connection) => {
      setLocalEdges((eds) => {
        const updated = addEdge(params, eds);
        setStoreEdges(updated as unknown as WorkflowEdge[]);
        return updated;
      });
    },
    [setLocalEdges, setStoreEdges]
  );

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      nodeTypes={nodeTypes}
      fitView
      attributionPosition="bottom-left"
    >
      <Background gap={16} size={1} color="#e5e7eb" />
      <Controls />
      <MiniMap
        nodeColor={(n) => NODE_COLORS[(n as Node).type ?? 'action'] ?? '#888'}
        className="!border !border-gray-200 !rounded-lg"
      />
    </ReactFlow>
  );
}

export function WorkflowCanvas() {
  return (
    <div className="w-full h-full">
      <ReactFlowProvider>
        <CanvasInner />
      </ReactFlowProvider>
    </div>
  );
}

// Suppress unused warning for type kept for backward import compatibility
export type { WorkflowNode };
