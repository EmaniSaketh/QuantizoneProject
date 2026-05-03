export interface AnalyticsParams { workflowId?: string; range?: string; from?: string; to?: string; }

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));

export const analyticsApi = {
  getMetrics: async (_params?: AnalyticsParams) => {
    await delay();
    return {
      workflowId: 'all',
      totalExecutions: 4821,
      successRate: 94.2,
      avgDuration: 2.4,
      errorRate: 5.8,
      trend: Array.from({ length: 14 }, (_, i) => ({
        timestamp: new Date(Date.now() - (13 - i) * 86400000).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
        value: Math.floor(Math.random() * 200 + 280),
        label: 'executions',
      })),
      channelDistribution: [
        { name: 'Email', value: 42 },
        { name: 'SMS', value: 28 },
        { name: 'Webhook', value: 18 },
        { name: 'Slack', value: 12 },
      ],
      funnelData: [
        { stage: 'Triggered', value: 1000, percentage: 100 },
        { stage: 'Processed', value: 920,  percentage: 92  },
        { stage: 'Completed', value: 860,  percentage: 86  },
        { stage: 'Converted', value: 710,  percentage: 71  },
      ],
    };
  },
};
