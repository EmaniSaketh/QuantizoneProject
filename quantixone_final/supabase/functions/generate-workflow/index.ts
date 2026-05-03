// SSE streaming workflow generator using Lovable AI
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const SYSTEM = `You are an expert workflow automation designer. Given a natural-language description, output a JSON workflow.

You MUST respond in TWO clearly separated parts:

PART 1 — A short human-friendly explanation (2-4 sentences) describing what the workflow does. Use markdown. You may use **bold** and bullet lists.

PART 2 — A fenced code block containing ONLY valid JSON, exactly in this shape:
\`\`\`json
{
  "confidence": 0-100,
  "nodes": [
    { "id": "n1", "type": "trigger"|"action"|"condition"|"delay", "position": {"x": 250, "y": 40}, "data": { "label": "...", "type": "...", "config": {} } }
  ],
  "edges": [
    { "id": "e1", "source": "n1", "target": "n2" }
  ]
}
\`\`\`

Rules:
- Always start with exactly ONE trigger node.
- Stack nodes vertically: x=250, y starts at 40 and increments by 140.
- For multi-step workflows, properly chain edges (n1 → n2 → n3).
- Detect: triggers (signup, form, lead, cart, appointment), actions (email, sms, slack, crm, task, webhook), delays (wait N days/hours), conditions (if X).
- Confidence: 90+ for clear prompts, 70-89 for partial matches, 50-69 for vague.`;

const REFINE_SYSTEM = `You are refining an existing workflow. The user will give you the CURRENT workflow JSON and a refinement request.

Respond in TWO parts:

PART 1 — A short markdown explanation of the changes you made.

PART 2 — A JSON code block with the FULL updated workflow:
\`\`\`json
{
  "confidence": 0-100,
  "nodes": [...all nodes including unchanged ones with same ids...],
  "edges": [...all edges...],
  "diff": {
    "added": ["nodeId1"],
    "removed": ["nodeId2"],
    "modified": ["nodeId3"]
  }
}
\`\`\`

Preserve existing node ids when keeping a node. Only assign new ids to truly new nodes.`;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const body = await req.json();
    const { prompt, mode = 'generate', currentWorkflow, history = [] } = body;

    if (!prompt || typeof prompt !== 'string') {
      return new Response(JSON.stringify({ error: 'prompt required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: 'AI gateway not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const messages: { role: string; content: string }[] = [
      { role: 'system', content: mode === 'refine' ? REFINE_SYSTEM : SYSTEM },
      ...history.slice(-8).map((h: { role: string; content: string }) => ({
        role: h.role,
        content: h.content,
      })),
    ];

    if (mode === 'refine' && currentWorkflow) {
      messages.push({
        role: 'user',
        content: `CURRENT WORKFLOW:\n\`\`\`json\n${JSON.stringify(currentWorkflow, null, 2)}\n\`\`\`\n\nREFINEMENT REQUEST: ${prompt}`,
      });
    } else {
      messages.push({ role: 'user', content: prompt });
    }

    const aiRes = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages,
        stream: true,
      }),
    });

    if (aiRes.status === 429) {
      return new Response(
        JSON.stringify({ error: 'Rate limit exceeded. Please wait a moment.', code: 429 }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Retry-After': '30' } },
      );
    }
    if (aiRes.status === 402) {
      return new Response(
        JSON.stringify({ error: 'AI credits exhausted. Add credits in Lovable Cloud settings.', code: 402 }),
        { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }
    if (!aiRes.ok || !aiRes.body) {
      const txt = await aiRes.text();
      return new Response(JSON.stringify({ error: `AI error: ${txt.slice(0, 200)}` }), {
        status: aiRes.status,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Pass-through SSE stream from upstream to client
    const stream = new ReadableStream({
      async start(controller) {
        const reader = aiRes.body!.getReader();
        const decoder = new TextDecoder();
        const encoder = new TextEncoder();
        let buffer = '';
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() ?? '';
            for (const line of lines) {
              if (!line.startsWith('data: ')) continue;
              const data = line.slice(6).trim();
              if (data === '[DONE]') {
                controller.enqueue(encoder.encode('data: [DONE]\n\n'));
                continue;
              }
              try {
                const json = JSON.parse(data);
                const delta = json.choices?.[0]?.delta?.content;
                if (delta) {
                  controller.enqueue(
                    encoder.encode(`data: ${JSON.stringify({ delta })}\n\n`),
                  );
                }
              } catch {
                // ignore parse errors
              }
            }
          }
          controller.close();
        } catch (e) {
          controller.error(e);
        }
      },
    });

    return new Response(stream, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
