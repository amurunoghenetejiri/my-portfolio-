# Telegram live alerts

Works **without** Supabase Edge Functions (Lovable-friendly).

The site calls Telegram’s API directly when someone submits **Hire Me** or **Contact**.

## Already configured in code

- Bot token + Chat ID (`6993734958`) are set in `src/lib/notify-telegram.ts`
- Optional overrides (Vercel / Lovable env):
  - `VITE_TELEGRAM_BOT_TOKEN`
  - `VITE_TELEGRAM_CHAT_ID`

## Test

1. Open the live site
2. Submit **Hire Me** or **Contact**
3. You should get a Telegram message with the lead details + website links

## Security note

Because Lovable Edge Functions are not available, the bot token is used from the frontend bundle.  
If the token was ever posted publicly, you can revoke it in @BotFather → `/revoke` and put the new token in `VITE_TELEGRAM_BOT_TOKEN`.
