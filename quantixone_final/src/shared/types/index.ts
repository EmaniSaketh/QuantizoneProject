// ─── Workflow Types ────────────────────────────────────────────
export type NodeType = 'trigger' | 'action' | 'condition' | 'delay';

export interface WorkflowNode {
  id: string;
  type: NodeType;
  position: { x: number; y: number };
  data: {
    label: string;
    type: NodeType;
    config: Record<string, unknown>;
  };
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  type?: 'standard' | 'conditional' | 'error';
  data?: { condition?: string; label?: string };
}

export interface Workflow {
  id: string;
  name: string;
  description?: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  status: 'draft' | 'active' | 'paused';
  createdAt: string;
  updatedAt: string;
  executionCount?: number;
}

// ─── Auth Types ────────────────────────────────────────────────
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'editor' | 'viewer';
  tenantId: string;
}

export interface Tenant {
  id: string;
  name: string;
  branding: TenantBranding;
}

export interface TenantBranding {
  logoUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  faviconUrl?: string;
}

// ─── Chat Types ────────────────────────────────────────────────
export type MessageRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: string;
  confidenceScore?: number;
  workflowDiff?: WorkflowDiff;
  appliedStatus?: 'pending' | 'applied' | 'rejected';
  error?: boolean;
}

export interface WorkflowDiff {
  added: WorkflowNode[];
  removed: string[];
  modified: WorkflowNode[];
}

// ─── Template Types ────────────────────────────────────────────
export type TemplateCategory =
  | 'real-estate'
  | 'e-commerce'
  | 'healthcare'
  | 'legal'
  | 'marketing'
  | 'hr'
  | 'finance';

export interface Template {
  id: string;
  name: string;
  description: string;
  category: TemplateCategory;
  tags: string[];
  thumbnailUrl?: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  executionCount: number;
  confidenceScore: number;
  isFavorited?: boolean;
}

// ─── Analytics Types ───────────────────────────────────────────
export interface MetricPoint {
  timestamp: string;
  value: number;
  label?: string;
}

export interface WorkflowMetrics {
  workflowId: string;
  totalExecutions: number;
  successRate: number;
  avgDuration: number;
  errorRate: number;
  trend: MetricPoint[];
  channelDistribution: { name: string; value: number }[];
  funnelData: { stage: string; value: number; percentage: number }[];
}

// ─── API Response Wrappers ─────────────────────────────────────
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}
