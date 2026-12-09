const vscode = require('vscode')
const { execFile } = require('node:child_process')
const { existsSync } = require('node:fs')
const { join } = require('node:path')

const PORT = '47311'
let panel

// The server prints its port and this run's key; a session on another machine account gets a one-time code for the page.
const start = () => new Promise((resolve, reject) => {
  const packed = join(__dirname, 'server', 'web.mjs')
  const file = existsSync(packed) ? packed : join(__dirname, '..', 'server', 'web.mjs')
  // shortcut: needs node on PATH, use VS Code's own runtime if users report it missing
  execFile('node', [file, 'ensure', PORT], (err, out) => {
    if (err) return reject(err)
    try { resolve(JSON.parse(out.trim().split('\n').pop())) } catch (e) { reject(e) }
  })
})

const ticket = ({ port, key }) => fetch(`http://127.0.0.1:${port}/ticket`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-agentmon-key': key ?? '' }, body: '{}' })
  .then(r => r.json()).then(t => (t.code ? `?c=${t.code}` : ''), () => '')

const open = async () => {
  if (panel) return panel.reveal()
  const run = await start()
  const port = Number(run.port)
  const src = `http://localhost:${port}/${await ticket(run)}`
  panel = vscode.window.createWebviewPanel('agentmonLive', 'AgentMon Live', vscode.ViewColumn.Beside, { enableScripts: true, retainContextWhenHidden: true, portMapping: [{ webviewPort: port, extensionHostPort: port }] })
  panel.onDidDispose(() => (panel = undefined))
  panel.webview.html = `<!doctype html><html><head><meta http-equiv="content-security-policy" content="default-src 'none'; frame-src http://localhost:${port}; style-src 'unsafe-inline'"><style>html,body,iframe{margin:0;padding:0;border:0;width:100%;height:100vh;display:block}</style></head><body><iframe src="${src}" title="AgentMon Live"></iframe></body></html>`
}

exports.activate = context => context.subscriptions.push(vscode.commands.registerCommand('agentmonLive.open', () => open().catch(e => vscode.window.showErrorMessage(`AgentMon Live: ${e.message}`))))
