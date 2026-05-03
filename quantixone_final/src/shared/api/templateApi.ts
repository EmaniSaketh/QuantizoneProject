import type { Template } from '../types';

const MOCK_TEMPLATES: Template[] = [
  { id: 't1', name: 'Lead Nurture Sequence',   description: 'Email follow-up for new leads over 14 days',   category: 'marketing',   tags: ['email','leads'],     executionCount: 3420, confidenceScore: 96, nodes: [], edges: [] },
  { id: 't2', name: 'New Tenant Onboarding',   description: 'Welcome tenants with docs and reminders',       category: 'real-estate', tags: ['onboarding','sms'],  executionCount: 1820, confidenceScore: 92, nodes: [], edges: [] },
  { id: 't3', name: 'Abandoned Cart Recovery', description: 'Re-engage customers who left items in cart',    category: 'e-commerce',  tags: ['cart','webhook'],    executionCount: 5200, confidenceScore: 88, nodes: [], edges: [] },
  { id: 't4', name: 'Appointment Reminder',    description: 'SMS + email reminders before appointments',     category: 'healthcare',  tags: ['sms','reminder'],    executionCount: 2100, confidenceScore: 94, nodes: [], edges: [] },
  { id: 't5', name: 'Contract Expiry Alert',   description: 'Alert legal team 30 days before expiry',        category: 'legal',       tags: ['alert','email'],     executionCount: 860,  confidenceScore: 91, nodes: [], edges: [] },
  { id: 't6', name: 'Employee Onboarding',     description: 'Welcome new hires with tasks and Slack invite', category: 'hr',          tags: ['onboarding','slack'],executionCount: 1400, confidenceScore: 89, nodes: [], edges: [] },
];

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));

export const templateApi = {
  list:   async (): Promise<Template[]> => { await delay(); return MOCK_TEMPLATES; },
  get:    async (id: string): Promise<Template> => { await delay(); return MOCK_TEMPLATES.find((t) => t.id === id) ?? MOCK_TEMPLATES[0]; },
  deploy: async (id: string) => { await delay(); return { workflowId: 'wf_from_' + id }; },
  favorite:   async (_id: string) => { await delay(); },
  unfavorite: async (_id: string) => { await delay(); },
};
