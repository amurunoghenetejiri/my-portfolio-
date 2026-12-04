// Supabase Edge Function — send portfolio leads to Telegram
// Secrets (set in Lovable / Supabase dashboard):
//   TELEGRAM_BOT_TOKEN
//   TELEGRAM_CHAT_ID

import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: cors });
  }

  try {
    const token = Deno.env.get("TELEGRAM_BOT_TOKEN") || "";
    const chatId = Deno.env.get("TELEGRAM_CHAT_ID") || "";
    if (!token || !chatId) {
      return new Response(JSON.stringify({ ok: false, error: "Telegram secrets not configured" }), {
        status: 500,
        headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const action = String(body.action || "New lead");
    const name = body.name || body.full_name || "—";
    const email = body.email || "—";
    const phone = body.phone || "—";
    const company = body.company || "—";
    const country = body.country || "—";
    const project = body.project_type || "—";
    const budget = body.budget || "—";
    const preferred = body.preferred_contact || "—";
    const subject = body.subject || "—";
    const message = body.message || body.description || "—";
    const site = body.site_url || "https://murundestiny.vercel.app";
    const admin = body.admin_url || `${site}/dashboard`;
    const when = body.received_at || new Date().toISOString();

    const text = [
      `🔔 *${escapeMd(action)}*`,
      ``,
      `👤 *Name:* ${escapeMd(String(name))}`,
      `✉️ *Email:* ${escapeMd(String(email))}`,
      `📱 *Phone:* ${escapeMd(String(phone))}`,
      `🏢 *Company:* ${escapeMd(String(company))}`,
      `🌍 *Country:* ${escapeMd(String(country))}`,
      `🧩 *Project:* ${escapeMd(String(project))}`,
      `💰 *Budget:* ${escapeMd(String(budget))}`,
      `📞 *Prefer:* ${escapeMd(String(preferred))}`,
      `📝 *Subject:* ${escapeMd(String(subject))}`,
      ``,
      `💬 *Message:*`,
      escapeMd(String(message)),
      ``,
      `🕒 ${escapeMd(String(when))}`,
      ``,
      `🌐 [Open website](${site})`,
      `📊 [Open dashboard](${admin})`,
    ].join("\n");

    const tg = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "Markdown",
        disable_web_page_preview: false,
      }),
    });
    const tgJson = await tg.json();
    if (!tg.ok || !tgJson.ok) {
      return new Response(JSON.stringify({ ok: false, error: tgJson }), {
        status: 502,
        headers: { ...cors, "Content-Type": "application/json" },
      });
    }
    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...cors, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: String(e) }), {
      status: 500,
      headers: { ...cors, "Content-Type": "application/json" },
    });
  }
});

function escapeMd(s: string) {
  return s.replace(/([_*\[\]()~`>#+=|{}.!-])/g, "\\$1");
}
