import type { NodeType } from '../../../shared/types';

const NODE_PALETTE: { type: NodeType; label: string; icon: string; color: string; description: string }[] = [
  { type: 'trigger', label: 'Trigger', icon: '⚡', color: 'bg-[#1A3C5E] text-white', description: 'Start workflow on event' },
  { type: 'action', label: 'Action', icon: '▶', color: 'bg-[#2980B9] text-white', description: 'Execute an operation' },
  { type: 'condition', label: 'Condition', icon: '◈', color: 'bg-[#E67E22] text-white', description: 'Branch with if/else' },
  { type: 'delay', label: 'Delay', icon: '⏱', color: 'bg-amber-50 border border-amber-300 text-amber-900', description: 'Pause before next step' },
];

interface NodePaletteProps {
  onAddNode: (type: NodeType) => void;
}

export function NodePalette({ onAddNode }: NodePaletteProps) {
  return (
    <div className="w-56 bg-white border-r border-gray-200 p-4 flex flex-col gap-3">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Node Types</p>
      {NODE_PALETTE.map((item) => (
        <button
          key={item.type}
          onClick={() => onAddNode(item.type)}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-sm transition-all hover:scale-[1.02] active:scale-[0.98] ${item.color}`}
        >
          <span className="text-lg">{item.icon}</span>
          <div>
            <p className="font-semibold">{item.label}</p>
            <p className="text-xs opacity-75">{item.description}</p>
          </div>
        </button>
      ))}
      <div className="mt-auto border-t pt-3">
        <p className="text-xs text-gray-400">Drag nodes or click to add to canvas</p>
      </div>
    </div>
  );
}
