import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

const nodeBase = 'rounded-lg border-2 px-4 py-3 min-w-[160px] text-sm font-medium shadow-sm';

// ─── Trigger Node ──────────────────────────────────────────────
export function TriggerNode({ data, selected }: NodeProps) {
  return (
    <div
      className={`${nodeBase} bg-[#1A3C5E] text-white border-[#0f2640] ${
        selected ? 'ring-2 ring-blue-400 ring-offset-1' : ''
      }`}
    >
      <div className="flex items-center gap-2">
        <span className="text-base">⚡</span>
        <div>
          <p className="text-xs text-blue-200 uppercase tracking-wide">Trigger</p>
          <p className="font-semibold">{data.label}</p>
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-blue-300" />
    </div>
  );
}

// ─── Action Node ───────────────────────────────────────────────
export function ActionNode({ data, selected }: NodeProps) {
  return (
    <div
      className={`${nodeBase} bg-[#2980B9] text-white border-[#1a6090] ${
        selected ? 'ring-2 ring-sky-400 ring-offset-1' : ''
      }`}
    >
      <Handle type="target" position={Position.Top} className="!bg-sky-300" />
      <div className="flex items-center gap-2">
        <span className="text-base">▶</span>
        <div>
          <p className="text-xs text-sky-200 uppercase tracking-wide">Action</p>
          <p className="font-semibold">{data.label}</p>
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-sky-300" />
    </div>
  );
}

// ─── Condition Node ────────────────────────────────────────────
export function ConditionNode({ data, selected }: NodeProps) {
  return (
    <div
      className={`${nodeBase} bg-[#E67E22] text-white border-[#c0621a] ${
        selected ? 'ring-2 ring-orange-400 ring-offset-1' : ''
      }`}
    >
      <Handle type="target" position={Position.Top} className="!bg-orange-300" />
      <div className="flex items-center gap-2">
        <span className="text-base">◈</span>
        <div>
          <p className="text-xs text-orange-100 uppercase tracking-wide">Condition</p>
          <p className="font-semibold">{data.label}</p>
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Left}
        id="no"
        style={{ top: '50%' }}
        className="!bg-orange-300"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="yes"
        style={{ top: '50%' }}
        className="!bg-green-400"
      />
    </div>
  );
}

// ─── Delay Node ────────────────────────────────────────────────
export function DelayNode({ data, selected }: NodeProps) {
  return (
    <div
      className={`${nodeBase} bg-amber-50 border-amber-300 text-amber-900 ${
        selected ? 'ring-2 ring-amber-400 ring-offset-1' : ''
      }`}
    >
      <Handle type="target" position={Position.Top} className="!bg-amber-400" />
      <div className="flex items-center gap-2">
        <span className="text-base">⏱</span>
        <div>
          <p className="text-xs text-amber-600 uppercase tracking-wide">Delay</p>
          <p className="font-semibold">{data.label}</p>
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-amber-400" />
    </div>
  );
}

export const nodeTypes = {
  trigger: TriggerNode,
  action: ActionNode,
  condition: ConditionNode,
  delay: DelayNode,
};
