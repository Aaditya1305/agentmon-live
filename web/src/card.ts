import type { WebSnapshot } from '../../types/index'
import { usdText } from './format.ts'
import type { Page } from './labels.ts'

export type SessionCard = { headline?: string; isGood: boolean; rows: { label: string; value: string }[] }

// Numbers only: no path, prompt or command, so the picture is safe to post.
export function cardOf(s: Pick<WebSnapshot, 'turnCount' | 'agents' | 'files' | 'checks' | 'usage' | 'gate'>, p: Page): SessionCard {
  const ended = s.checks.filter(c => c.result === 'ok' || c.result === 'failed')
  const rows = [
    { label: p.turns, value: String(s.turnCount) },
    { label: p.subagents, value: s.agents.length ? String(s.agents.length) : '' },
    { label: p.files, value: String(s.files.edited.length) },
    { label: p.verification, value: ended.length ? `${ended.filter(c => c.result === 'ok').length}/${ended.length}` : '' },
    { label: p.cost, value: s.usage.usd > 0 ? usdText(s.usage.usd) : '' },
    { label: p.attention, value: s.gate?.score === undefined ? '' : `${s.gate.score}%` },
  ].filter(r => r.value)
  const g = s.gate
  return { headline: g ? (g.ok ? p.gatePassed : g.isSent ? p.gateSent : p.gateOpen) : undefined, isGood: g?.ok ?? true, rows }
}

const W = 1200
const H = 630
const FONT = 'system-ui, sans-serif'

export function saveCard(card: SessionCard): void {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const c = canvas.getContext('2d')
  if (!c) return
  c.fillStyle = '#0d1117'
  c.fillRect(0, 0, W, H)
  c.fillStyle = '#8b949e'
  c.font = `28px ${FONT}`
  c.fillText('AgentMon Live', 64, 84)
  c.fillStyle = card.isGood ? '#3fb950' : '#d29922'
  c.font = `600 60px ${FONT}`
  c.fillText(card.headline ?? '', 64, 176, W - 128)
  const colW = (W - 128) / 3
  card.rows.forEach((r, i) => {
    const x = 64 + (i % 3) * colW
    const y = 300 + Math.floor(i / 3) * 150
    c.fillStyle = '#e6edf3'
    c.font = `600 64px ${FONT}`
    c.fillText(r.value, x, y, colW - 24)
    c.fillStyle = '#8b949e'
    c.font = `26px ${FONT}`
    c.fillText(r.label, x, y + 42, colW - 24)
  })
  c.fillStyle = '#8b949e'
  c.font = `24px ${FONT}`
  c.fillText('github.com/codenotary/agentmon-live', 64, H - 44)
  canvas.toBlob(blob => {
    if (!blob) return
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'agentmon-session.png'
    a.click()
    URL.revokeObjectURL(a.href)
  })
}
