import type { WorkflowNode, WorkflowEdge, WorkflowDiff, NodeType } from '../types';

let counter = 0;
function nid(prefix = 'n') {
  counter += 1;
  return `${prefix}_${Date.now().toString(36)}_${counter}`;
}

interface ParsedIntent {
  trigger: string;
  actions: { label: string; type: NodeType }[];
  delays: { afterIndex: number; label: string }[];
  conditions: { afterIndex: number; label: string }[];
  confidence: number;
  summary: string;
}

const TRIGGER_KEYWORDS: { match: RegExp; label: string }[] = [
  { match: /\b(sign\s?up|signup|new user|register)\b/i, label: 'New user signed up' },
  { match: /\b(form|submit|submission|inquiry|inquir)\b/i, label: 'Form submitted' },
  { match: /\b(lead|new lead|prospect)\b/i, label: 'New lead created' },
  { match: /\b(cart|abandon|abandoned)\b/i, label: 'Cart abandoned' },
  { match: /\b(appointment|booking|reservation)\b/i, label: 'Appointment booked' },
  { match: /\b(contract|expir(y|es))\b/i, label: 'Contract nearing expiry' },
  { match: /\b(invoice|payment|overdue)\b/i, label: 'Invoice overdue' },
  { match: /\b(webhook|api call)\b/i, label: 'Webhook received' },
];

const ACTION_KEYWORDS: { match: RegExp; label: string }[] = [
  { match: /\b(welcome email)\b/i, label: 'Send welcome email' },
  { match: /\b(follow[- ]?up email|nurture)\b/i, label: 'Send follow-up email' },
  { match: /\b(re-?engage|re-?engagement)\b/i, label: 'Send re-engagement email' },
  { match: /\b(reminder)\b/i, label: 'Send reminder' },
  { match: /\b(send.*email|email)\b/i, label: 'Send email' },
  { match: /\b(send.*sms|sms|text)\b/i, label: 'Send SMS' },
  { match: /\b(slack|notify team|team notification)\b/i, label: 'Notify team on Slack' },
  { match: /\b(assign.*sales|sales rep)\b/i, label: 'Assign to sales rep' },
  { match: /\b(create task|create ticket|task)\b/i, label: 'Create task' },
  { match: /\b(webhook|call api)\b/i, label: 'Call webhook' },
  { match: /\b(crm|update crm|hubspot|salesforce)\b/i, label: 'Update CRM record' },
];

function parseDelay(prompt: string): { label: string } | null {
  const m =
    prompt.match(/wait\s+(\d+)\s*(minute|minutes|hour|hours|day|days|week|weeks)/i) ||
    prompt.match(/after\s+(\d+)\s*(minute|minutes|hour|hours|day|days|week|weeks)/i) ||
    prompt.match(/(\d+)[- ]?(minute|minutes|hour|hours|day|days|week|weeks)\s+(delay|wait|later)/i);
  if (!m) return null;
  const n = m[1];
  const unit = m[2];
  return { label: `Wait ${n} ${unit}` };
}

function parseCondition(prompt: string): { label: string } | null {
  const m = prompt.match(/\bif\s+([^,.;]+)/i);
  if (m) return { label: `If ${m[1].trim().slice(0, 40)}` };
  if (/\b(condition|branch|when)\b/i.test(prompt)) return { label: 'Conditional check' };
  return null;
}

export function parsePromptToIntent(prompt: string): ParsedIntent {
  const trigger =
    TRIGGER_KEYWORDS.find((k) => k.match.test(prompt))?.label ?? 'Trigger event';
  const actions: { label: string; type: NodeType }[] = [];
  for (const k of ACTION_KEYWORDS) {
    if (k.match.test(prompt) && !actions.some((a) => a.label === k.label)) {
      actions.push({ label: k.label, type: 'action' });
    }
  }
  if (actions.length === 0) actions.push({ label: 'Send notification', type: 'action' });

  const delays: { afterIndex: number; label: string }[] = [];
  const d = parseDelay(prompt);
  if (d) delays.push({ afterIndex: 0, label: d.label });

  const conditions: { afterIndex: number; label: string }[] = [];
  const c = parseCondition(prompt);
  if (c) conditions.push({ afterIndex: actions.length - 1, label: c.label });

  const matchedAny =
    trigger !== 'Trigger event' || actions.some((a) => a.label !== 'Send notification');
  const confidence = Math.min(
    98,
    60 + (matchedAny ? 18 : 0) + actions.length * 6 + (d ? 6 : 0) + (c ? 6 : 0)
  );

  const summary =
    `Detected: **${trigger}** → ` +
    actions.map((a) => a.label).join(' → ') +
    (d ? ` (with ${d.label.toLowerCase()})` : '') +
    (c ? `, plus condition: ${c.label}` : '');

  return { trigger, actions, delays, conditions, confidence, summary };
}

export function intentToNodesEdges(intent: ParsedIntent): {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
} {
  counter = 0;
  const nodes: WorkflowNode[] = [];
  const edges: WorkflowEdge[] = [];

  const triggerId = nid('trigger');
  nodes.push({
    id: triggerId,
    type: 'trigger',
    position: { x: 250, y: 40 },
    data: { label: intent.trigger, type: 'trigger', config: {} },
  });

  let prevId = triggerId;
  let y = 180;

  intent.actions.forEach((a, i) => {
    if (intent.delays.find((d) => d.afterIndex === i)) {
      const delayId = nid('delay');
      nodes.push({
        id: delayId,
        type: 'delay',
        position: { x: 250, y },
        data: { label: intent.delays[0].label, type: 'delay', config: {} },
      });
      edges.push({ id: nid('e'), source: prevId, target: delayId });
      prevId = delayId;
      y += 140;
    }
    const id = nid('action');
    nodes.push({
      id,
      type: 'action',
      position: { x: 250, y },
      data: { label: a.label, type: 'action', config: {} },
    });
    edges.push({ id: nid('e'), source: prevId, target: id });
    prevId = id;
    y += 140;
  });

  intent.conditions.forEach((c) => {
    const id = nid('cond');
    nodes.push({
      id,
      type: 'condition',
      position: { x: 250, y },
      data: { label: c.label, type: 'condition', config: {} },
    });
    edges.push({ id: nid('e'), source: prevId, target: id });
    prevId = id;
    y += 140;
  });

  return { nodes, edges };
}

// ─── Refinement: produce a diff applied to existing nodes/edges ──────
export function refineWorkflow(
  prompt: string,
  current: { nodes: WorkflowNode[]; edges: WorkflowEdge[] }
): { diff: WorkflowDiff; nextNodes: WorkflowNode[]; nextEdges: WorkflowEdge[]; summary: string } {
  const lower = prompt.toLowerCase();
  const added: WorkflowNode[] = [];
  const removed: string[] = [];
  const modified: WorkflowNode[] = [];

  let nextNodes = [...current.nodes];
  let nextEdges = [...current.edges];

  const lastId = nextNodes[nextNodes.length - 1]?.id;
  const lastY = nextNodes[nextNodes.length - 1]?.position.y ?? 100;

  const summaries: string[] = [];

  if (/\badd (a )?(condition|if|branch)\b/.test(lower)) {
    const id = nid('cond');
    const node: WorkflowNode = {
      id,
      type: 'condition',
      position: { x: 250, y: lastY + 140 },
      data: { label: 'New condition', type: 'condition', config: {} },
    };
    nextNodes.push(node);
    if (lastId) nextEdges.push({ id: nid('e'), source: lastId, target: id });
    added.push(node);
    summaries.push('Added a condition step');
  }

  const delayMatch = parseDelay(prompt);
  if (delayMatch && /\b(add|insert|change|wait|delay)\b/.test(lower)) {
    const existing = nextNodes.find((n) => n.type === 'delay');
    if (existing && /\bchange\b/.test(lower)) {
      const updated = { ...existing, data: { ...existing.data, label: delayMatch.label } };
      nextNodes = nextNodes.map((n) => (n.id === existing.id ? updated : n));
      modified.push(updated);
      summaries.push(`Changed delay to "${delayMatch.label}"`);
    } else {
      const id = nid('delay');
      const node: WorkflowNode = {
        id,
        type: 'delay',
        position: { x: 250, y: lastY + 140 },
        data: { label: delayMatch.label, type: 'delay', config: {} },
      };
      nextNodes.push(node);
      if (lastId) nextEdges.push({ id: nid('e'), source: lastId, target: id });
      added.push(node);
      summaries.push(`Added "${delayMatch.label}"`);
    }
  }

  const actionMatch = ACTION_KEYWORDS.find((k) => k.match.test(prompt));
  if (actionMatch && /\b(add|send|then|also)\b/.test(lower)) {
    const id = nid('action');
    const node: WorkflowNode = {
      id,
      type: 'action',
      position: { x: 250, y: lastY + 140 },
      data: { label: actionMatch.label, type: 'action', config: {} },
    };
    nextNodes.push(node);
    if (lastId) nextEdges.push({ id: nid('e'), source: lastId, target: id });
    added.push(node);
    summaries.push(`Added "${actionMatch.label}"`);
  }

  if (/\b(remove|delete) (the )?last\b/.test(lower) && lastId) {
    nextNodes = nextNodes.filter((n) => n.id !== lastId);
    nextEdges = nextEdges.filter((e) => e.source !== lastId && e.target !== lastId);
    removed.push(lastId);
    summaries.push('Removed last step');
  }

  if (!summaries.length) {
    summaries.push("I couldn't detect a refinement. Try: 'add condition', 'wait 2 days', 'add SMS', or 'remove last'.");
  }

  return {
    diff: { added, removed, modified },
    nextNodes,
    nextEdges,
    summary: summaries.join('. '),
  };
}
