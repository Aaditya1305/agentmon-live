import { expect, test } from 'claude-code/testing'

import { notifyRequest } from '../hooks/notify'
import { applyOptions } from '../hooks/options'
import { cfg } from '../hooks/state'

test('a Slack hook gets JSON, any other address the plain text', () => {
  expect(notifyRequest('https://hooks.slack.com/services/T/B/x', 'hi').body).toBe('{"text":"hi"}')
  expect(notifyRequest('https://ntfy.sh/mine', 'hi')).toEqual({ headers: { 'content-type': 'text/plain' }, body: 'hi' })
  expect(notifyRequest('https://discord.com/api/webhooks/1/x/slack', 'hi').body).toBe('{"text":"hi"}')
  expect(notifyRequest('https://ntfy.sh/slack-alerts', 'hi').body).toBe('hi')
})

test('only an http address is taken as the webhook', () => {
  applyOptions({ notifyUrl: ' https://ntfy.sh/mine ' }, undefined)
  expect(cfg.notifyUrl).toBe('https://ntfy.sh/mine')
  applyOptions({ notifyUrl: 'file:///etc/passwd' }, undefined)
  expect(cfg.notifyUrl).toBe('')
  applyOptions({}, undefined)
  expect(cfg.notifyUrl).toBe('')
})
