import type { EngineInterface } from 'claude-code'

import { mask } from './format'
import { cfg } from './state'

const QUIET_MS = 30_000
let lastAt = -QUIET_MS

// A Slack-shaped hook takes JSON; ntfy and the like take the text as the body.
export const notifyRequest = (url: string, text: string) => (/slack/i.test(url) ? { headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text }) } : { headers: { 'content-type': 'text/plain' }, body: text })

// Tells the person's own webhook that the session needs them. Never throws and never waits for the answer's meaning.
export async function notify($: EngineInterface, text: string): Promise<void> {
  if (!cfg.notifyUrl) return
  const now = await $.clock.now()
  if (now - lastAt < QUIET_MS) return
  lastAt = now
  await $.http.fetch(cfg.notifyUrl, { method: 'POST', ...notifyRequest(cfg.notifyUrl, mask(`AgentMon · ${text}`)) }).catch(() => undefined)
}
