import type { Workflow } from '../types';

const MOCK_WORKFLOWS: Workflow[] = [
  { id: 'w1', name: 'Lead Nurture',      status: 'active', nodes: [], edges: [], executionCount: 1240, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'w2', name: 'Onboarding Flow',   status: 'active', nodes: [], edges: [], executionCount: 860,  createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'w3', name: 'Cart Recovery',     status: 'paused', nodes: [], edges: [], executionCount: 430,  createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'w4', name: 'Re-engagement',     status: 'draft',  nodes: [], edges: [], executionCount: 0,    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
];

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));

export const workflowApi = {
  list:   async (): Promise<Workflow[]> => { await delay(); return MOCK_WORKFLOWS; },
  get:    async (id: string): Promise<Workflow> => { await delay(); return MOCK_WORKFLOWS.find((w) => w.id === id) ?? MOCK_WORKFLOWS[0]; },
  create: async (p: Partial<Workflow>): Promise<Workflow> => { await delay(); return { id: crypto.randomUUID(), name: p.name ?? 'Untitled', status: 'draft', nodes: [], edges: [], executionCount: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }; },
  update: async (id: string, p: Partial<Workflow>): Promise<Workflow> => { await delay(); return { ...MOCK_WORKFLOWS[0], ...p, id }; },
  delete: async (_id: string): Promise<void> => { await delay(); },
  execute: async (_id: string) => { await delay(); return { success: true }; },
};
