// Telegram Bot API helper.
// Own Supabase: set the TELEGRAM_BOT_TOKEN secret -> calls api.telegram.org directly.
// Lovable Cloud (no TELEGRAM_BOT_TOKEN): falls back to the Lovable connector gateway.
const GATEWAY_URL = "https://connector-gateway.lovable.dev/telegram";

export function telegramConfigured(): boolean {
  return Boolean(
    Deno.env.get("TELEGRAM_BOT_TOKEN") ||
      (Deno.env.get("LOVABLE_API_KEY") && Deno.env.get("TELEGRAM_API_KEY")),
  );
}

export async function telegramRequest(method: string, body: Record<string, unknown> = {}): Promise<Response> {
  const botToken = Deno.env.get("TELEGRAM_BOT_TOKEN");
  if (botToken) {
    return await fetch(`https://api.telegram.org/bot${botToken}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  }
  const lovableKey = Deno.env.get("LOVABLE_API_KEY");
  const telegramKey = Deno.env.get("TELEGRAM_API_KEY");
  if (!lovableKey || !telegramKey) throw new Error("Telegram is not configured (set TELEGRAM_BOT_TOKEN)");
  return await fetch(`${GATEWAY_URL}/${method}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": telegramKey, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export async function telegramApi(method: string, body: Record<string, unknown> = {}) {
  const res = await telegramRequest(method, body);
  const data = await res.json();
  if (!res.ok || data?.ok === false) {
    throw new Error(`Telegram ${method} failed [${res.status}]: ${JSON.stringify(data)}`);
  }
  return data;
}
