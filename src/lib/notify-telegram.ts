/**
 * Live Telegram alerts for Hire Me / Contact.
 * Works WITHOUT Supabase Edge Functions (Lovable-friendly).
 *
 * NOTE: Bot token is used from the browser. Prefer rotating the token if it was shared publicly.
 * Chat ID is your Telegram user id from @userinfobot.
 */
import { supabase } from "@/integrations/supabase/client";

export type TelegramLeadPayload = {
  action: string;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  company?: string | null;
  country?: string | null;
  project_type?: string | null;
  budget?: string | null;
  preferred_contact?: string | null;
  subject?: string | null;
  message?: string | null;
};

// Defaults from your bot setup — can override with VITE_ env on Vercel/Lovable
const BOT_TOKEN =
  (import.meta as any).env?.VITE_TELEGRAM_BOT_TOKEN ||
  "9283926488:AAFbh4jjHcTaDT5zoJwQP22-MApKioPC_5M";
const CHAT_ID =
  (import.meta as any).env?.VITE_TELEGRAM_CHAT_ID || "6993734958";

const SITE_URL =
  (typeof window !== "undefined" && window.location?.origin) ||
  "https://murundestiny.vercel.app";

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export async function notifyTelegramLead(payload: TelegramLeadPayload): Promise<void> {
  const name = payload.name || "—";
  const email = payload.email || "—";
  const phone = payload.phone || "—";
  const company = payload.company || "—";
  const country = payload.country || "—";
  const project = payload.project_type || "—";
  const budget = payload.budget || "—";
  const preferred = payload.preferred_contact || "—";
  const subject = payload.subject || "—";
  const message = payload.message || "—";
  const when = new Date().toLocaleString();

  const text = [
    `<b>🔔 ${escapeHtml(payload.action)}</b>`,
    ``,
    `<b>Name:</b> ${escapeHtml(String(name))}`,
    `<b>Email:</b> ${escapeHtml(String(email))}`,
    `<b>Phone:</b> ${escapeHtml(String(phone))}`,
    `<b>Company:</b> ${escapeHtml(String(company))}`,
    `<b>Country:</b> ${escapeHtml(String(country))}`,
    `<b>Project:</b> ${escapeHtml(String(project))}`,
    `<b>Budget:</b> ${escapeHtml(String(budget))}`,
    `<b>Prefer:</b> ${escapeHtml(String(preferred))}`,
    `<b>Subject:</b> ${escapeHtml(String(subject))}`,
    ``,
    `<b>Message:</b>`,
    escapeHtml(String(message)),
    ``,
    `<i>${escapeHtml(when)}</i>`,
    ``,
    `🌐 <a href="${SITE_URL}">Open website</a>`,
    `📊 <a href="${SITE_URL}/dashboard">Open dashboard</a>`,
  ].join("\n");

  // 1) Direct Telegram API (works without Edge Functions)
  try {
    const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text,
        parse_mode: "HTML",
        disable_web_page_preview: false,
      }),
    });
    if (res.ok) return;
    const err = await res.text();
    console.warn("[telegram] direct send failed", err);
  } catch (e) {
    console.warn("[telegram] direct send error", e);
  }

  // 2) Optional: try edge function if you deploy it later
  try {
    await supabase.functions.invoke("notify-telegram", {
      body: { ...payload, site_url: SITE_URL, admin_url: `${SITE_URL}/dashboard` },
    });
  } catch {
    /* ignore */
  }
}
