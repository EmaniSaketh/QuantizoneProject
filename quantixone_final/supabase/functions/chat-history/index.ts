import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
};

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const url = new URL(req.url);
  const workflowId = url.searchParams.get('workflow_id') ?? 'default';

  try {
    if (req.method === 'GET') {
      const limit = Math.min(parseInt(url.searchParams.get('limit') ?? '100'), 500);
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('workflow_id', workflowId)
        .order('created_at', { ascending: true })
        .limit(limit);
      if (error) throw error;
      return new Response(JSON.stringify({ messages: data ?? [] }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (req.method === 'POST') {
      const body = await req.json();
      const { role, content, confidence_score, workflow_diff } = body;
      if (!role || typeof content !== 'string') {
        return new Response(JSON.stringify({ error: 'role and content required' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const { data, error } = await supabase
        .from('chat_messages')
        .insert({
          workflow_id: workflowId,
          role,
          content,
          confidence_score: confidence_score ?? null,
          workflow_diff: workflow_diff ?? null,
        })
        .select()
        .single();
      if (error) throw error;
      return new Response(JSON.stringify({ message: data }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (req.method === 'DELETE') {
      const { error } = await supabase
        .from('chat_messages')
        .delete()
        .eq('workflow_id', workflowId);
      if (error) throw error;
      return new Response(JSON.stringify({ ok: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response('Method not allowed', { status: 405, headers: corsHeaders });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
