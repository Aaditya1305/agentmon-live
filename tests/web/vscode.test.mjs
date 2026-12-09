import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..')
const json = path => JSON.parse(readFileSync(join(ROOT, path), 'utf8'))

test('the VS Code extension names files that exist, carries the plugin version and has its text in all six languages', () => {
  const ext = json('vscode/package.json')
  assert.equal(ext.version, json('.claude-plugin/plugin.json').version)
  assert.ok(existsSync(join(ROOT, 'vscode', ext.main)), ext.main)
  const source = readFileSync(join(ROOT, 'vscode', ext.main), 'utf8')
  for (const { command } of ext.contributes.commands) assert.ok(source.includes(`'${command}'`), command)
  const files = readdirSync(join(ROOT, 'vscode')).filter(f => f.startsWith('package.nls')).sort()
  assert.deepEqual(files, ['package.nls.de.json', 'package.nls.es.json', 'package.nls.fr.json', 'package.nls.ja.json', 'package.nls.json', 'package.nls.zh-cn.json'])
  const keys = [...JSON.stringify(ext).matchAll(/%([\w.]+)%/g)].map(m => m[1]).sort()
  for (const f of files) assert.deepEqual(Object.keys(json(`vscode/${f}`)).sort(), keys, f)
})
