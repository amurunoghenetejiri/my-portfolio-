# Telegram live alerts (Hire Me + Contact)

## Values (from your bot)

- **Bot token:** `9283926488:AAFbh4jjHcTaDT5zoJwQP22-MApKioPC_5M`
- **Chat ID:** `6993734958` (your User ID from userinfobot)

## What to add in Lovable / Supabase

1. Open your **Supabase project** linked to this portfolio (Lovable Cloud).
2. Go to **Edge Functions** → deploy / create function named exactly:
   - `notify-telegram`
   - Source is in this repo: `supabase/functions/notify-telegram/index.ts`
3. Set **function secrets** (Project Settings → Edge Functions → Secrets, or CLI):
   - `TELEGRAM_BOT_TOKEN` = `9283926488:AAFbh4jjHcTaDT5zoJwQP22-MApKioPC_5M`
   - `TELEGRAM_CHAT_ID` = `6993734958`
4. Ensure the function is **publicly invokable** from the website (JWT verification can be off for this public lead form, or keep verify_jwt true if your anon key is used — `supabase.functions.invoke` sends the anon key).

### CLI alternative

```bash
supabase functions deploy notify-telegram
supabase secrets set TELEGRAM_BOT_TOKEN="9283926488:AAFbh4jjHcTaDT5zoJwQP22-MApKioPC_5M"
supabase secrets set TELEGRAM_CHAT_ID="6993734958"
```

## What happens

When someone submits **Hire Me** or **Contact** on the site:
1. Row is saved in your database (leads / messages).
2. Edge function sends you a Telegram message with name, email, phone, message, and links to the website + dashboard.

No bot token is stored in frontend code.
