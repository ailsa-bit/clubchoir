import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { buildPaymentReceivedEmail, SESSION_LABEL } from "../_shared/session-emails.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const resendKey = Deno.env.get("RESEND_API_KEY");

    // Verify caller is an admin
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    const callerClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user: caller } } = await callerClient.auth.getUser();
    if (!caller) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: roleData } = await adminClient
      .from("user_roles")
      .select("role")
      .eq("user_id", caller.id)
      .eq("role", "admin")
      .maybeSingle();
    if (!roleData) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const { email, first_name, location } = await req.json();
    if (!email || !email.includes("@")) {
      return new Response(JSON.stringify({ error: "Missing or invalid email" }), {
        status: 400, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    if (!resendKey) {
      return new Response(JSON.stringify({ error: "Email not configured" }), {
        status: 500, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Greeting, location and language come from the member's Winter/Spring 2027 registration.
    const { data: regs } = await adminClient
      .from("session_registrations")
      .select("first_name, location, is_returning_member, language")
      .ilike("email", String(email).trim())
      .eq("session_label", SESSION_LABEL)
      .order("created_at", { ascending: false });
    const reg = regs?.find((r: any) => !location || r.location === location) ?? regs?.[0];
    const emailLocation = reg?.location || location;
    if (!emailLocation) {
      return new Response(JSON.stringify({ error: "No Winter/Spring 2027 registration found" }), {
        status: 404, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const { subject, html } = buildPaymentReceivedEmail({
      firstName: reg?.first_name || first_name || "",
      location: emailLocation,
      isReturning: !!reg?.is_returning_member,
      lang: reg?.language === "fr" || reg?.language === "en" ? reg.language : null,
    });
    const resend = new Resend(resendKey);
    const { error: sendError } = await resend.emails.send({
      from: "Club Choir <noreply@clubchoir.ca>",
      to: [email],
      replyTo: "ailsa@clubchoir.ca",
      subject,
      html,
    });

    if (sendError) throw new Error(sendError.message);
    return new Response(JSON.stringify({ success: true }), {
      status: 200, headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in notify-payment-confirmed:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500, headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

serve(handler);
