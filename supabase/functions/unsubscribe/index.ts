import { serve } from 'https://deno.land/std@0.190.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3.23.8';
import { emailFromUnsubscribeToken } from '../_shared/unsubscribe.ts';

const TokenSchema = z.object({ token: z.string().min(20).max(2000) });
const responseHeaders = { ...corsHeaders, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...responseHeaders, 'Content-Type': 'application/json' },
});

const successHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>You're unsubscribed — Club Choir</title></head><body style="margin:0;background:#f8fafc;font-family:Arial,sans-serif;color:#24324a"><main style="max-width:560px;margin:12vh auto;padding:36px 28px;background:#fff;border-top:6px solid #db2777;border-radius:12px"><h1 style="margin:0 0 18px;color:#db2777">You're unsubscribed</h1><p style="font-size:17px;line-height:1.6">You will no longer receive these Club Choir campaign emails.</p><p style="font-size:15px;line-height:1.6">If this was a mistake, please contact <a style="color:#db2777" href="mailto:ailsa@clubchoir.ca">ailsa@clubchoir.ca</a>.</p></main></body></html>`;

async function recordOptOut(email: string) {
  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { error } = await supabase.from('email_unsubscribes').upsert({ email }, { onConflict: 'email' });
  if (error) throw error;

  // Keep the member record informative for Ailsa, while the private table also
  // covers prospects, trial guests and other contacts without member accounts.
  const { data: members, error: memberError } = await supabase.from('members').select('id,email,crm_tags').ilike('email', email);
  if (memberError) return;
  for (const member of (members || []).filter((m: any) => String(m.email || '').trim().toLowerCase() === email)) {
    const tags = Array.isArray(member.crm_tags) ? member.crm_tags : [];
    if (tags.includes('unsubscribed')) continue;
    await supabase.from('members').update({ crm_tags: [...tags, 'unsubscribed'] }).eq('id', member.id);
  }
}

serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: responseHeaders });
  if (req.method !== 'GET' && req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  try {
    const url = new URL(req.url);
    let token = url.searchParams.get('token') || '';
    if (req.method === 'POST' && !token && req.headers.get('content-type')?.includes('application/json')) {
      const parsedBody = TokenSchema.safeParse(await req.json().catch(() => null));
      if (!parsedBody.success) return json({ error: 'A valid unsubscribe token is required.' }, 400);
      token = parsedBody.data.token;
    }
    const parsed = TokenSchema.safeParse({ token });
    if (!parsed.success) return json({ error: 'A valid unsubscribe token is required.' }, 400);

    const secret = Deno.env.get('UNSUBSCRIBE_SECRET');
    if (!secret) return json({ error: 'Unsubscribe is not configured.' }, 500);
    const email = await emailFromUnsubscribeToken(parsed.data.token, secret);
    if (!email) return json({ error: 'This unsubscribe link is invalid or incomplete.' }, 400);

    await recordOptOut(email);
    if (req.method === 'GET') {
      return new Response(successHtml, { status: 200, headers: { ...responseHeaders, 'Content-Type': 'text/html; charset=utf-8' } });
    }
    return json({ ok: true });
  } catch (error) {
    console.error('unsubscribe error:', error);
    return json({ error: 'We could not complete the unsubscribe request. Please contact ailsa@clubchoir.ca.' }, 500);
  }
});
