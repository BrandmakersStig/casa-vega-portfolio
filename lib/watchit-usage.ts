import { after } from 'next/server'

/**
 * Melder tokenforbruget fra et AI-kald til WATCHIT, så månedens Anthropic-
 * regning kan følges uden en admin-nøgle. Sender kun modelnavn og antal
 * tokens, aldrig indholdet. Fejler altid stille: overvågningen må aldrig få
 * appen til at fejle. Uden WATCHIT_USAGE_URL/-TOKEN sker der ingenting.
 */
export type AiUsage = { model: string; feature?: string; input: number; cacheRead?: number; cacheWrite?: number; output: number }

export async function sendAiUsage(u: AiUsage): Promise<void> {
  const url = process.env.WATCHIT_USAGE_URL
  const token = process.env.WATCHIT_USAGE_TOKEN
  if (!url || !token) return
  try {
    await fetch(url, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify(u),
      signal: AbortSignal.timeout(3000),
    })
  } catch {
    // Bevidst tavs.
  }
}

/** Sender efter svaret er gået til brugeren, så det ikke gør appen langsommere. */
export function reportAiUsage(u: AiUsage): void {
  try {
    after(() => sendAiUsage(u))
  } catch {
    void sendAiUsage(u) // uden for en request, fx i et script
  }
}
