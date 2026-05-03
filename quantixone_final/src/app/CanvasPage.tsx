import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { WorkflowCanvas } from '../features/canvas/components/WorkflowCanvas';
import { NodePalette } from '../features/canvas/components/NodePalette';
import { AIChatPanel } from '../features/ai-chat/components/AIChatPanel';
import { useWorkflowStore } from '../shared/stores';
import type { NodeType } from '../shared/types';
import { Button } from '../shared/components/Button';

export function CanvasPage() {
  const [chatOpen, setChatOpen] = useState(true);
  const {
    addNode, undo, redo, dirty, clearCanvas,
    undoStack, redoStack, currentWorkflowName, setCurrentWorkflowName,
    saveCurrentAs,
  } = useWorkflowStore();
  const navigate = useNavigate();

  function handleAddNode(type: NodeType) {
    addNode({
      id: crypto.randomUUID(),
      type,
      position: { x: 250 + Math.random() * 200, y: 100 + Math.random() * 200 },
      data: {
        label: `New ${type.charAt(0).toUpperCase() + type.slice(1)}`,
        type,
        config: {},
      },
    });
  }

  function handleSave() {
    const id = saveCurrentAs(currentWorkflowName || 'Untitled Workflow');
    navigate(`/workflows/${id}`, { replace: true });
  }

  return (
    <div className="flex h-full">
      <NodePalette onAddNode={handleAddNode} />

      <div className="flex-1 flex flex-col">
        <div className="h-12 bg-white border-b border-gray-200 flex items-center px-4 gap-2">
          <input
            value={currentWorkflowName}
            onChange={(e) => setCurrentWorkflowName(e.target.value)}
            className="text-sm font-medium text-gray-700 bg-transparent border-none focus:outline-none focus:bg-gray-50 px-2 py-1 rounded w-56"
          />
          {dirty && <span className="text-xs text-amber-500 bg-amber-50 px-2 py-0.5 rounded-full">Unsaved</span>}
          <div className="flex-1" />
          <button
            onClick={undo}
            disabled={!undoStack.length}
            className="text-sm px-2 py-1 text-gray-500 hover:bg-gray-100 rounded disabled:opacity-30"
            title="Undo"
          >↩</button>
          <button
            onClick={redo}
            disabled={!redoStack.length}
            className="text-sm px-2 py-1 text-gray-500 hover:bg-gray-100 rounded disabled:opacity-30"
            title="Redo"
          >↪</button>
          <button
            onClick={clearCanvas}
            className="text-sm px-3 py-1 text-gray-500 hover:bg-gray-100 rounded"
          >Clear</button>
          <Button size="sm" onClick={handleSave}>Save</Button>
          <button
            onClick={() => setChatOpen((v) => !v)}
            className={`text-sm px-3 py-1 rounded-lg border transition-colors ${
              chatOpen ? 'bg-primary text-white border-primary' : 'border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            🤖 AI Chat
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          <div className="flex-1">
            <WorkflowCanvas />
          </div>
          {chatOpen && (
            <div className="w-96 border-l border-gray-200 flex-shrink-0">
              <AIChatPanel />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
