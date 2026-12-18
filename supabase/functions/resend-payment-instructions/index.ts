import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { buildRegistrationEmail, SESSION_LABEL } from "../_shared/session-emails.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    // Admin check: accept either an admin user JWT or the service role key
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const authHeader = req.headers.get("Authorization") || "";
    const bearer = authHeader.replace(/^Bearer\s+/i, "");
    const admin = createClient(supabaseUrl, serviceKey);
    let authorized = bearer === serviceKey;
    if (!authorized && authHeader) {
      const caller = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: authHeader } } });
      const { data: { user } } = await caller.auth.getUser();
      if (user) {
        const { data: role } = await admin.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").maybeSingle();
        authorized = !!role;
      }
    }
    if (!authorized) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });


    const { email, language } = await req.json();
    const targetEmail = String(email || "").trim().toLowerCase();
    if (!targetEmail) return new Response(JSON.stringify({ error: "Missing email" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    // Re-sends the Winter/Spring 2027 "registration received" email (session details + payment instructions).
    const { data: regs } = await admin.from("session_registrations")
      .select("first_name, location, is_returning_member, language")
      .ilike("email", targetEmail)
      .eq("session_label", SESSION_LABEL)
      .order("created_at", { ascending: false })
      .limit(1);
    const reg = regs?.[0];
    if (!reg) return new Response(JSON.stringify({ error: "No Winter/Spring 2027 registration found" }), { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const lang = language === "fr" || language === "en" ? language : (reg.language === "fr" ? "fr" : "en");
    const { subject, html } = buildRegistrationEmail({ firstName: reg.first_name, location: reg.location, isReturning: !!reg.is_returning_member, lang });
    const resend = new Resend(Deno.env.get("RESEND_API_KEY")!);
    const { error: sendError } = await resend.emails.send({
      from: "Club Choir <noreply@clubchoir.ca>",
      to: [targetEmail],
      replyTo: "ailsa@clubchoir.ca",
      subject,
      html,
    });
    if (sendError) throw new Error(sendError.message);

    return new Response(JSON.stringify({ success: true }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e: any) {
    console.error(e);
    return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
