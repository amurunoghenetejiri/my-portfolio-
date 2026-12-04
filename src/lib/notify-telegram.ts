/**
 * Live Telegram alerts for portfolio leads (Hire Me, Contact, etc.).
 * Uses Supabase Edge Function so the bot token is NEVER exposed in the browser.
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
  extra?: Record<string, string | null | undefined>;
};

const SITE_URL =
  (typeof window !== "undefined" && window.location?.origin) ||
  "https://murundestiny.vercel.app";

export async function notifyTelegramLead(payload: TelegramLeadPayload): Promise<void> {
  try {
    const { error } = await supabase.functions.invoke("notify-telegram", {
      body: {
        ...payload,
        site_url: SITE_URL,
        admin_url: `${SITE_URL}/dashboard`,
        received_at: new Date().toISOString(),
      },
    });
    if (error) console.warn("[telegram] notify failed", error.message);
  } catch (e) {
    console.warn("[telegram] notify error", e);
  }
}
