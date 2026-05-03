import { useRef, useState } from 'react';
import { useWorkflowStore } from '@/shared/stores';
import type { WorkflowNode, WorkflowEdge } from '@/shared/types';
import { Button } from '@/shared/components/Button';

interface UIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  confidence?: number;
  proposal?: { nodes: WorkflowNode[]; edges: WorkflowEdge[] };
  applied?: 'pending' | 'applied' | 'rejected';
  streaming?: boolean;
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-4 py-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="typing-dot w-2 h-2 bg-gray-400 rounded-full"
          style={{ animationDelay: `${i * 0.2}s` }} />
      ))}
    </div>
  );
}

const AI_REPLIES = [
  { text: "I've built a 4-step workflow! It starts with a trigger, sends a welcome email, waits 3 days, then assigns to a sales rep.", confidence: 94 },
  { text: "Done! Created your workflow: form trigger → Slack notification → 1-day delay → follow-up email.", confidence: 91 },
  { text: "Generated your lead nurture sequence: trigger → instant welcome email → 3-day delay → re-engagement action.", confidence: 96 },
  { text: "Built it! Workflow: User Signed Up → Send Welcome Email → Wait 3 Days → Assign to Sales Rep.", confidence: 89 },
];

function buildMockWorkflow(): { nodes: WorkflowNode[]; edges: WorkflowEdge[] } {
  return {
    nodes: [
      { id: 'n1', type: 'trigger',   position: { x: 250, y: 50  }, data: { label: 'New Lead Submitted',  type: 'trigger',   config: {} } },
      { id: 'n2', type: 'action',    position: { x: 250, y: 180 }, data: { label: 'Send Welcome Email',   type: 'action',    config: {} } },
      { id: 'n3', type: 'delay',     position: { x: 250, y: 310 }, data: { label: 'Wait 3 Days',          type: 'delay',     config: {} } },
      { id: 'n4', type: 'action',    position: { x: 250, y: 440 }, data: { label: 'Assign to Sales Rep',  type: 'action',    config: {} } },
    ],
    edges: [
      { id: 'e1', source: 'n1', target: 'n2' },
      { id: 'e2', source: 'n2', target: 'n3' },
      { id: 'e3', source: 'n3', target: 'n4' },
    ],
  };
}

export function AIChatPanel() {
  const [input,     setInput]     = useState('');
  const [messages,  setMessages]  = useState<UIMessage[]>([]);
  const [streaming, setStreaming] = useState(false);
  const { nodes: currentNodes, setNodes, setEdges } = useWorkflowStore();
  const bottomRef = useRef<HTMLDivElement>(null);

  const SUGGESTIONS = currentNodes.length === 0
    ? ['Send welcome email when user signs up', 'Follow up with lead after 3 days', 'Alert team when form submitted']
    : ['Add a condition before the last step', 'Wait 2 days then send re-engagement email', 'Also send SMS reminder'];

  function applyProposal(id: string) {
    const msg = messages.find((m) => m.id === id);
    if (!msg?.proposal) return;
    setNodes(msg.proposal.nodes);
    setEdges(msg.proposal.edges);
    setMessages((prev) => prev.map((m) => m.id === id ? { ...m, applied: 'applied' } : m));
  }

  function rejectProposal(id: string) {
    setMessages((prev) => prev.map((m) => m.id === id ? { ...m, applied: 'rejected' } : m));
  }

  async function handleSend() {
    if (!input.trim() || streaming) return;
    const prompt = input.trim();
    setInput('');
    setStreaming(true);

    // Add user message
    const userId = crypto.randomUUID();
    setMessages((prev) => [...prev, { id: userId, role: 'user', content: prompt }]);

    // Add empty AI message (streaming)
    const aiId = crypto.randomUUID();
    setMessages((prev) => [...prev, { id: aiId, role: 'assistant', content: '', streaming: true }]);

    // Pick mock reply
    const reply = AI_REPLIES[Math.floor(Math.random() * AI_REPLIES.length)];
    const workflow = buildMockWorkflow();
    const words = reply.text.split(' ');
    let i = 0;

    // Stream word by word
    const iv = setInterval(() => {
      if (i < words.length) {
        const chunk = (i === 0 ? '' : ' ') + words[i++];
        setMessages((prev) => prev.map((m) =>
          m.id === aiId ? { ...m, content: m.content + chunk } : m
        ));
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
      } else {
        clearInterval(iv);
        setMessages((prev) => prev.map((m) =>
          m.id === aiId
            ? { ...m, streaming: false, confidence: reply.confidence, proposal: workflow, applied: 'pending' }
            : m
        ));
        setStreaming(false);
      }
    }, 40);
  }

  return (
    <div className="flex flex-col h-full bg-background">
      <div className="border-b border-border px-4 py-3 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
        <span className="text-sm font-semibold">
          AI {currentNodes.length > 0 ? 'Refinement' : 'Workflow'} Builder
        </span>
        {messages.length > 0 && (
          <button onClick={() => setMessages([])} className="ml-auto text-xs text-muted-foreground hover:text-red-500">
            Clear
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {messages.length === 0 && (
          <div className="text-center py-10">
            <div className="text-4xl mb-3">🤖</div>
            <p className="font-medium mb-1">Describe your workflow</p>
            <p className="text-muted-foreground text-sm mb-6">I'll generate it instantly</p>
            <div className="flex flex-col gap-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => setInput(s)}
                  className="text-sm text-left px-4 py-2.5 rounded-xl border border-border hover:border-primary hover:bg-primary/5 transition-colors text-muted-foreground">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} mb-3`}>
            <div className={`max-w-[92%] flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-primary text-primary-foreground rounded-br-sm'
                  : 'bg-muted text-foreground rounded-bl-sm'
              }`}>
                {msg.content || <span className="text-muted-foreground">…</span>}
                {msg.confidence !== undefined && !msg.streaming && (
                  <div className="mt-2">
                    <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-green-100 text-green-700">
                      {msg.confidence}% confidence
                    </span>
                  </div>
                )}
              </div>

              {/* Diff preview */}
              {msg.proposal && !msg.streaming && (
                <div className="mt-2 border border-border rounded-xl overflow-hidden bg-card w-full max-w-xs">
                  <div className="px-3 py-2 border-b border-border bg-muted/40 flex items-center justify-between">
                    <span className="text-xs font-semibold">Workflow Preview</span>
                    <span className="text-[10px] text-muted-foreground">+{msg.proposal.nodes.length} nodes</span>
                  </div>
                  <div className="p-2.5 text-xs space-y-1">
                    {msg.proposal.nodes.map((n) => (
                      <div key={n.id} className="px-2 py-1 rounded border bg-green-50 border-green-200 text-green-700">
                        <span className="opacity-60 text-[10px] uppercase mr-1">{n.type}</span>
                        {n.data.label}
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-border bg-muted/40 px-3 py-2 flex items-center justify-end gap-2">
                    {msg.applied === 'pending' ? (
                      <>
                        <button onClick={() => rejectProposal(msg.id)}
                          className="text-xs px-3 py-1 rounded-lg border border-border hover:bg-background">
                          Reject
                        </button>
                        <button onClick={() => applyProposal(msg.id)}
                          className="text-xs px-3 py-1 rounded-lg bg-primary text-primary-foreground hover:opacity-90">
                          Apply to canvas
                        </button>
                      </>
                    ) : msg.applied === 'applied' ? (
                      <span className="text-xs text-green-600 font-medium">✓ Applied</span>
                    ) : (
                      <span className="text-xs text-muted-foreground font-medium">✕ Rejected</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        {streaming && messages[messages.length - 1]?.content === '' && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-border p-3">
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            placeholder={currentNodes.length > 0 ? 'Refine your workflow…' : 'Describe your workflow…'}
            rows={2}
            className="flex-1 resize-none text-sm border border-border bg-background rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
          <Button onClick={handleSend} isLoading={streaming} disabled={!input.trim()} size="sm" className="self-end">
            Send
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-1.5 px-1">Enter to send · Shift+Enter for newline</p>
      </div>
    </div>
  );
}
