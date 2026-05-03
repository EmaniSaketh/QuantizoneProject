import type { WorkflowNode, WorkflowEdge } from '@/shared/types';

export interface DbChatMessage {
  id: string;
  workflow_id: string;
  role: 'user' | 'assistant';
  content: string;
  confidence_score: number | null;
  workflow_diff: unknown;
  created_at: string;
}

export interface ParsedAIResponse {
  text: string;
  confidence: number;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

export class AIError extends Error {
  status: number;
  retryAfter?: number;
  constructor(status: number, message: string, retryAfter?: number) {
    super(message);
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

export function parseAIResponse(raw: string): ParsedAIResponse {
  return { text: raw, confidence: 90, nodes: [], edges: [] };
}

export const chatHistoryApi = {
  list:  async (_wfId: string): Promise<DbChatMessage[]> => [],
  add:   async (msg: Omit<DbChatMessage, 'id' | 'created_at'>): Promise<DbChatMessage> =>
    ({ ...msg, id: crypto.randomUUID(), created_at: new Date().toISOString() } as DbChatMessage),
  clear: async (_wfId: string): Promise<void> => {},
};

export async function streamGenerate(
  _req: unknown,
  _onDelta: (c: string) => void,
): Promise<string> {
  return 'Workflow generated.';
}
