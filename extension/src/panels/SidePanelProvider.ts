// extension/src/panels/SidePanelProvider.ts
import * as vscode from "vscode";
import * as path from "path";
import * as fs from "fs";

export class SidePanelProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = "bitmeex.sidePanel";
  private _view?: vscode.WebviewView;
  private _extensionUri: vscode.Uri;

  constructor(extensionUri: vscode.Uri) {
    this._extensionUri = extensionUri;
  }

  public resolveWebviewView(
    webviewView: vscode.WebviewView,
    _context: vscode.WebviewViewResolveContext,
    _token: vscode.CancellationToken
  ): void {
    this._view = webviewView;

    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [this._extensionUri],
    };

    webviewView.webview.html = this._getHtmlContent(webviewView.webview);

    webviewView.webview.onDidReceiveMessage((message) => {
      switch (message.type) {
        case "copyToClipboard":
          vscode.env.clipboard.writeText(message.text);
          vscode.window.showInformationMessage("Bitmeex Mentor: Copied to clipboard!");
          break;
        case "openSettings":
          vscode.commands.executeCommand("workbench.action.openSettings", "bitmeex");
          break;
        case "runCommand":
          vscode.commands.executeCommand(message.command);
          break;
      }
    });
  }

  public show(): void {
    if (this._view) {
      this._view.show(true);
    } else {
      vscode.commands.executeCommand("bitmeex.sidePanel.focus");
    }
  }

  public postMessage(message: object): void {
    if (this._view) {
      this._view.webview.postMessage(message);
    }
  }

  private _getHtmlContent(webview: vscode.Webview): string {
    // Try to load the external HTML file; fall back to inline
    const htmlPath = path.join(this._extensionUri.fsPath, "src", "panels", "webview", "index.html");
    if (fs.existsSync(htmlPath)) {
      let html = fs.readFileSync(htmlPath, "utf-8");
      // Replace any local resource URIs if needed
      return html;
    }
    return this._getInlineHtml();
  }

  private _getInlineHtml(): string {
    return getSidePanelHtml();
  }
}

function getSidePanelHtml(): string {
  return /* html */ `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1.0"/>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline';"/>
<title>Bitmeex Mentor</title>
<style>
  :root {
    --bg: var(--vscode-sideBar-background, #0d1117);
    --surface: var(--vscode-editor-background, #161b22);
    --border: var(--vscode-panel-border, #30363d);
    --text: var(--vscode-foreground, #e6edf3);
    --text-muted: var(--vscode-descriptionForeground, #8b949e);
    --accent: #58a6ff;
    --accent2: #3fb950;
    --danger: #f85149;
    --warning: #d29922;
    --purple: #a371f7;
    --radius: 8px;
    --font: var(--vscode-font-family, 'Segoe UI', system-ui, sans-serif);
    --mono: var(--vscode-editor-font-family, 'Cascadia Code', 'Fira Code', monospace);
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: var(--font);
    background: var(--bg);
    color: var(--text);
    font-size: 13px;
    line-height: 1.6;
    overflow-x: hidden;
    min-height: 100vh;
  }

  /* ── Header ─────────────────────────────── */
  .header {
    background: linear-gradient(135deg, #1a2332 0%, #0d1117 100%);
    border-bottom: 1px solid var(--border);
    padding: 14px 16px 10px;
    position: sticky;
    top: 0;
    z-index: 100;
  }
  .header-top { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
  .logo {
    width: 28px; height: 28px;
    background: linear-gradient(135deg, var(--accent), var(--purple));
    border-radius: 6px;
    display: flex; align-items: center; justify-content: center;
    font-size: 14px; flex-shrink: 0;
  }
  .title { font-size: 14px; font-weight: 700; color: var(--text); letter-spacing: -0.3px; }
  .subtitle { font-size: 10px; color: var(--text-muted); }
  .status-dot {
    width: 7px; height: 7px;
    border-radius: 50%;
    background: var(--accent2);
    margin-left: auto;
    box-shadow: 0 0 6px var(--accent2);
    animation: pulse 2s infinite;
  }
  .status-dot.offline { background: var(--warning); box-shadow: 0 0 6px var(--warning); }
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.5} }

  /* ── Tabs ────────────────────────────────── */
  .tabs {
    display: flex;
    gap: 2px;
    background: var(--surface);
    border-radius: var(--radius);
    padding: 3px;
  }
  .tab {
    flex: 1; text-align: center;
    padding: 5px 4px;
    border-radius: 6px;
    cursor: pointer;
    font-size: 10px;
    font-weight: 600;
    color: var(--text-muted);
    transition: all .15s ease;
    white-space: nowrap;
  }
  .tab:hover { color: var(--text); background: rgba(255,255,255,.05); }
  .tab.active { background: var(--accent); color: #fff; }

  /* ── Main Content ────────────────────────── */
  .content { padding: 12px; }

  /* ── Welcome ─────────────────────────────── */
  .welcome {
    text-align: center;
    padding: 24px 16px;
  }
  .welcome-icon { font-size: 36px; margin-bottom: 10px; }
  .welcome h2 { font-size: 15px; font-weight: 700; margin-bottom: 6px; color: var(--accent); }
  .welcome p { color: var(--text-muted); font-size: 12px; line-height: 1.6; margin-bottom: 14px; }
  .quick-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
  .qa-btn {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 8px 6px;
    cursor: pointer;
    color: var(--text);
    font-size: 11px;
    font-weight: 500;
    text-align: center;
    transition: all .15s ease;
    display: flex; flex-direction: column; align-items: center; gap: 3px;
  }
  .qa-btn:hover { border-color: var(--accent); color: var(--accent); transform: translateY(-1px); }
  .qa-btn .icon { font-size: 16px; }

  /* ── Loading ─────────────────────────────── */
  .loading {
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    padding: 32px 16px;
    gap: 14px;
  }
  .spinner {
    width: 36px; height: 36px;
    border: 3px solid var(--border);
    border-top-color: var(--accent);
    border-radius: 50%;
    animation: spin .7s linear infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }
  .loading-text { color: var(--text-muted); font-size: 12px; text-align: center; }

  /* ── Error ───────────────────────────────── */
  .error-card {
    background: rgba(248,81,73,.1);
    border: 1px solid rgba(248,81,73,.3);
    border-radius: var(--radius);
    padding: 12px;
    color: var(--danger);
    font-size: 12px;
    display: flex; gap: 8px; align-items: flex-start;
  }

  /* ── Cards ───────────────────────────────── */
  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 12px;
    margin-bottom: 10px;
  }
  .card-title {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: .6px;
    color: var(--accent);
    margin-bottom: 8px;
    display: flex; align-items: center; gap: 6px;
  }
  .card-body { color: var(--text); font-size: 12px; line-height: 1.7; }

  /* ── Badge ───────────────────────────────── */
  .badge {
    display: inline-flex; align-items: center;
    padding: 2px 8px;
    border-radius: 20px;
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: .5px;
  }
  .badge-high { background: rgba(248,81,73,.15); color: var(--danger); border: 1px solid rgba(248,81,73,.3); }
  .badge-medium { background: rgba(210,153,34,.15); color: var(--warning); border: 1px solid rgba(210,153,34,.3); }
  .badge-low { background: rgba(63,185,80,.15); color: var(--accent2); border: 1px solid rgba(63,185,80,.3); }
  .badge-info { background: rgba(88,166,255,.15); color: var(--accent); border: 1px solid rgba(88,166,255,.3); }
  .badge-purple { background: rgba(163,113,247,.15); color: var(--purple); border: 1px solid rgba(163,113,247,.3); }

  /* ── Code Block ──────────────────────────── */
  .code-block {
    background: #0d1117;
    border: 1px solid var(--border);
    border-radius: 6px;
    padding: 10px 12px;
    font-family: var(--mono);
    font-size: 11px;
    line-height: 1.6;
    color: #c9d1d9;
    overflow-x: auto;
    white-space: pre-wrap;
    word-break: break-word;
    position: relative;
  }
  .copy-btn {
    position: absolute; top: 6px; right: 6px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 4px;
    padding: 2px 8px;
    font-size: 10px;
    cursor: pointer;
    color: var(--text-muted);
    transition: all .15s;
  }
  .copy-btn:hover { color: var(--accent); border-color: var(--accent); }

  /* ── Step ────────────────────────────────── */
  .step {
    display: flex; gap: 10px;
    padding: 8px 0;
    border-bottom: 1px solid var(--border);
  }
  .step:last-child { border-bottom: none; }
  .step-num {
    width: 22px; height: 22px;
    background: linear-gradient(135deg, var(--accent), var(--purple));
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 10px; font-weight: 700;
    flex-shrink: 0; color: #fff;
  }
  .step-content { flex: 1; }
  .step-title { font-weight: 600; font-size: 12px; margin-bottom: 2px; }
  .step-desc { color: var(--text-muted); font-size: 11px; }

  /* ── Bug Item ────────────────────────────── */
  .bug-item {
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 10px;
    margin-bottom: 8px;
    transition: border-color .15s;
  }
  .bug-item:hover { border-color: var(--accent); }
  .bug-header { display: flex; align-items: center; gap: 6px; margin-bottom: 6px; }
  .bug-title { font-weight: 600; font-size: 12px; flex: 1; }
  .bug-line { font-size: 10px; color: var(--text-muted); }
  .bug-desc { font-size: 11px; color: var(--text-muted); margin-bottom: 6px; }
  .bug-fix {
    font-size: 11px;
    background: rgba(63,185,80,.07);
    border-left: 2px solid var(--accent2);
    padding: 4px 8px;
    border-radius: 0 4px 4px 0;
    color: var(--text);
  }

  /* ── Complexity ──────────────────────────── */
  .complexity-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 10px; }
  .complexity-item {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 12px;
    text-align: center;
  }
  .complexity-notation {
    font-size: 22px;
    font-weight: 800;
    font-family: var(--mono);
    background: linear-gradient(135deg, var(--accent), var(--purple));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin-bottom: 4px;
  }
  .complexity-label { font-size: 10px; text-transform: uppercase; letter-spacing: .5px; color: var(--text-muted); }

  /* ── Doc Tabs ────────────────────────────── */
  .doc-tabs { display: flex; gap: 4px; margin-bottom: 8px; }
  .doc-tab {
    padding: 4px 10px;
    border-radius: 4px;
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    border: 1px solid var(--border);
    color: var(--text-muted);
    transition: all .15s;
  }
  .doc-tab.active { background: var(--accent); color: #fff; border-color: var(--accent); }

  /* ── Q&A ─────────────────────────────────── */
  .question-item {
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 10px;
    margin-bottom: 6px;
    transition: border-color .15s;
  }
  .question-item:hover { border-color: var(--accent); }
  .question-text { font-size: 12px; font-weight: 500; margin-bottom: 4px; }
  .question-hint {
    font-size: 11px;
    color: var(--text-muted);
    background: rgba(88,166,255,.07);
    border-left: 2px solid var(--accent);
    padding: 3px 8px;
    border-radius: 0 4px 4px 0;
  }
  .section-header {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: .6px;
    margin: 10px 0 6px;
    display: flex; align-items: center; gap: 6px;
  }
  .section-header.beginner { color: var(--accent2); }
  .section-header.intermediate { color: var(--warning); }
  .section-header.advanced { color: var(--danger); }

  /* ── Hindi ───────────────────────────────── */
  .hindi-text {
    font-size: 13px;
    line-height: 1.8;
    background: linear-gradient(135deg, rgba(163,113,247,.05), rgba(88,166,255,.05));
    border: 1px solid rgba(163,113,247,.2);
    border-radius: var(--radius);
    padding: 14px;
    color: var(--text);
  }
  .hindi-term {
    display: flex; gap: 8px;
    padding: 5px 0;
    border-bottom: 1px solid var(--border);
    font-size: 11px;
  }
  .hindi-term:last-child { border-bottom: none; }
  .hindi-term strong { color: var(--purple); min-width: 80px; }

  /* ── Compare ─────────────────────────────── */
  .compare-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .compare-item { }
  .compare-label {
    font-size: 10px; font-weight: 700; text-transform: uppercase;
    letter-spacing: .5px; margin-bottom: 4px;
    color: var(--text-muted);
  }

  /* ── Scrollbar ───────────────────────────── */
  ::-webkit-scrollbar { width: 5px; height: 5px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 10px; }

  /* ── Chip list ───────────────────────────── */
  .chip-list { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 6px; }
  .chip {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 20px;
    padding: 2px 10px;
    font-size: 11px;
    color: var(--text-muted);
  }

  /* ── Divider ─────────────────────────────── */
  .divider { border: none; border-top: 1px solid var(--border); margin: 10px 0; }

  /* ── Cache badge ─────────────────────────── */
  .cache-note {
    font-size: 10px; color: var(--accent2);
    text-align: right; margin-top: 6px;
    display: flex; align-items: center; justify-content: flex-end; gap: 4px;
  }
</style>
</head>
<body>

<div class="header">
  <div class="header-top">
    <div class="logo">🤖</div>
    <div>
      <div class="title">Bitmeex Mentor</div>
      <div class="subtitle">AI-Powered Programming Assistant</div>
    </div>
    <div class="status-dot" id="statusDot" title="Backend status"></div>
  </div>
  <div class="tabs">
    <div class="tab active" onclick="switchTab('analysis')" id="tab-analysis">Analysis</div>
    <div class="tab" onclick="switchTab('errors')" id="tab-errors">Errors</div>
    <div class="tab" onclick="switchTab('optimizations')" id="tab-optimizations">Optimize</div>
    <div class="tab" onclick="switchTab('documentation')" id="tab-documentation">Docs</div>
  </div>
</div>

<div class="content" id="mainContent">
  <!-- Welcome screen shown by default -->
  <div id="welcomeScreen" class="welcome">
    <div class="welcome-icon">🚀</div>
    <h2>Welcome to Bitmeex Mentor</h2>
    <p>Select any code in your editor, then right-click or use the shortcuts below to analyze it instantly.</p>
    <div class="quick-actions">
      <button class="qa-btn" onclick="runCmd('bitmeex.explainCode')">
        <span class="icon">💡</span>Explain Code
      </button>
      <button class="qa-btn" onclick="runCmd('bitmeex.findBugs')">
        <span class="icon">🐛</span>Find Bugs
      </button>
      <button class="qa-btn" onclick="runCmd('bitmeex.optimizeCode')">
        <span class="icon">⚡</span>Optimize
      </button>
      <button class="qa-btn" onclick="runCmd('bitmeex.complexityAnalysis')">
        <span class="icon">📊</span>Complexity
      </button>
      <button class="qa-btn" onclick="runCmd('bitmeex.generateDocs')">
        <span class="icon">📖</span>Generate Docs
      </button>
      <button class="qa-btn" onclick="runCmd('bitmeex.hindiExplain')">
        <span class="icon">🇮🇳</span>Hindi Explain
      </button>
      <button class="qa-btn" onclick="runCmd('bitmeex.suggestFix')">
        <span class="icon">🔧</span>Suggest Fix
      </button>
      <button class="qa-btn" onclick="runCmd('bitmeex.interviewQuestions')">
        <span class="icon">🎓</span>Interview Q&A
      </button>
    </div>
    <hr class="divider" style="margin-top:16px"/>
    <div style="margin-top:8px;font-size:11px;color:var(--text-muted)">
      <strong style="color:var(--accent)">Ctrl+Shift+E</strong> Explain &nbsp;
      <strong style="color:var(--accent)">Ctrl+Shift+B</strong> Bugs &nbsp;
      <strong style="color:var(--accent)">Ctrl+Shift+M</strong> Panel
    </div>
  </div>

  <!-- Loading screen -->
  <div id="loadingScreen" class="loading" style="display:none">
    <div class="spinner"></div>
    <div class="loading-text" id="loadingText">Analyzing your code...</div>
  </div>

  <!-- Result screens -->
  <div id="resultContainer" style="display:none"></div>
</div>

<script>
const vscode = acquireVsCodeApi();
let currentTab = 'analysis';
let lastResult = null;

function switchTab(tab) {
  currentTab = tab;
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.getElementById('tab-' + tab).classList.add('active');
  if (lastResult) {
    renderResult(lastResult.feature, lastResult.data);
  } else {
    showWelcome();
  }
}

function runCmd(cmd) {
  vscode.postMessage({ type: 'runCommand', command: cmd });
}

function showWelcome() {
  lastResult = null;
  document.getElementById('welcomeScreen').style.display = 'block';
  document.getElementById('loadingScreen').style.display = 'none';
  document.getElementById('resultContainer').style.display = 'none';
}

function showLoading(msg) {
  document.getElementById('welcomeScreen').style.display = 'none';
  document.getElementById('loadingScreen').style.display = 'flex';
  document.getElementById('resultContainer').style.display = 'none';
  document.getElementById('loadingText').textContent = msg || 'Analyzing your code...';
}

function showResult(html) {
  document.getElementById('welcomeScreen').style.display = 'none';
  document.getElementById('loadingScreen').style.display = 'none';
  document.getElementById('resultContainer').style.display = 'block';
  const backBtn = '<button class="qa-btn" style="margin-bottom:12px;width:100%;flex-direction:row;justify-content:center" onclick="showWelcome()">🔙 Back to Menu</button>';
  document.getElementById('resultContainer').innerHTML = backBtn + html;
}

function escHtml(str) {
  return String(str || '')
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}

function copyText(text) {
  vscode.postMessage({ type: 'copyToClipboard', text });
}

function codeBlock(code, id) {
  const escaped = escHtml(code);
  const bid = id || 'cb' + Math.random().toString(36).slice(2);
  return \`<div class="code-block" id="\${bid}">\${escaped}<button class="copy-btn" onclick="copyText(document.getElementById('\${bid}').innerText.replace(/Copy$/,'').trim())">Copy</button></div>\`;
}

function cacheNote(fromCache) {
  if (!fromCache) return '';
  return \`<div class="cache-note">⚡ Served from cache</div>\`;
}

// ─── RENDERERS ───────────────────────────────────────────────────────────────

function renderExplainCode(data) {
  let html = '';
  html += \`<div class="card">
    <div class="card-title">🎯 Purpose</div>
    <div class="card-body">\${escHtml(data.purpose)}</div>
  </div>\`;

  html += \`<div class="card">
    <div class="card-title">💬 Simple Explanation</div>
    <div class="card-body">\${escHtml(data.simple_explanation)}</div>
  </div>\`;

  if (data.steps && data.steps.length > 0) {
    html += \`<div class="card">
      <div class="card-title">📋 Step-by-Step Breakdown</div>
      \${data.steps.map(s => \`
        <div class="step">
          <div class="step-num">\${s.index}</div>
          <div class="step-content">
            <div class="step-title">\${escHtml(s.title)}</div>
            <div class="step-desc">\${escHtml(s.description)}</div>
          </div>
        </div>
      \`).join('')}
    </div>\`;
  }

  if (data.inputs && data.inputs.length > 0) {
    html += \`<div class="card">
      <div class="card-title">⬇️ Inputs</div>
      <div class="chip-list">\${data.inputs.map(i => \`<span class="chip">\${escHtml(i)}</span>\`).join('')}</div>
    </div>\`;
  }

  if (data.outputs && data.outputs.length > 0) {
    html += \`<div class="card">
      <div class="card-title">⬆️ Outputs</div>
      <div class="chip-list">\${data.outputs.map(o => \`<span class="chip">\${escHtml(o)}</span>\`).join('')}</div>
    </div>\`;
  }

  html += cacheNote(data.from_cache);
  return html;
}

function renderExplainError(data) {
  if (!data.errors || data.errors.length === 0) {
    return \`<div class="card">
      <div class="card-title" style="color:var(--accent2)">✅ No Errors Found</div>
      <div class="card-body">Great! No syntax or detectable errors found in the selected code.</div>
    </div>\`;
  }

  let html = \`<div class="card">
    <div class="card-title">🚨 \${data.errors.length} Error\${data.errors.length > 1 ? 's' : ''} Detected</div>
  </div>\`;

  data.errors.forEach((err, i) => {
    html += \`<div class="bug-item">
      <div class="bug-header">
        <span class="badge badge-high">\${escHtml(err.error_type || 'Error')}</span>
        \${err.line_number ? \`<span class="bug-line">Line \${err.line_number}</span>\` : ''}
      </div>
      <div class="bug-title">\${escHtml(err.root_cause)}</div>
      <div class="bug-desc" style="margin-top:4px">\${escHtml(err.explanation)}</div>
      \${err.code_snippet ? \`<div style="margin:6px 0">\${codeBlock(err.code_snippet)}</div>\` : ''}
      <div class="bug-fix">💡 Fix: \${escHtml(err.suggested_fix)}</div>
    </div>\`;
  });

  html += cacheNote(data.from_cache);
  return html;
}

function renderSuggestFix(data) {
  let html = \`<div class="card">
    <div class="card-title">📝 Explanation</div>
    <div class="card-body">\${escHtml(data.explanation)}</div>
  </div>\`;

  html += \`<div class="card">
    <div class="card-title">✅ Corrected Code</div>
    \${codeBlock(data.corrected_code)}
  </div>\`;

  if (data.best_practices && data.best_practices.length > 0) {
    html += \`<div class="card">
      <div class="card-title">⭐ Best Practices</div>
      \${data.best_practices.map(bp => \`<div class="step" style="padding:5px 0">
        <div style="color:var(--accent2);font-size:14px">✓</div>
        <div class="step-content" style="font-size:12px">\${escHtml(bp)}</div>
      </div>\`).join('')}
    </div>\`;
  }

  if (data.safer_alternative) {
    html += \`<div class="card">
      <div class="card-title">🛡️ Safer Alternative</div>
      \${codeBlock(data.safer_alternative)}
    </div>\`;
  }

  html += cacheNote(data.from_cache);
  return html;
}

function renderOptimizeCode(data) {
  let html = \`<div class="card">
    <div class="card-title">⚡ Optimized Code</div>
    \${codeBlock(data.optimized_code)}
  </div>\`;

  if (data.performance_improvements && data.performance_improvements.length > 0) {
    html += \`<div class="card">
      <div class="card-title">🚀 Performance Improvements</div>
      \${data.performance_improvements.map(p => \`<div class="step" style="padding:5px 0">
        <div style="color:var(--accent);font-size:13px">↑</div>
        <div class="step-content" style="font-size:12px">\${escHtml(p)}</div>
      </div>\`).join('')}
    </div>\`;
  }

  if (data.memory_improvements && data.memory_improvements.length > 0) {
    html += \`<div class="card">
      <div class="card-title">🧠 Memory Improvements</div>
      \${data.memory_improvements.map(m => \`<div class="step" style="padding:5px 0">
        <div style="color:var(--purple);font-size:13px">↓</div>
        <div class="step-content" style="font-size:12px">\${escHtml(m)}</div>
      </div>\`).join('')}
    </div>\`;
  }

  if (data.before_after_comparison) {
    const cmp = data.before_after_comparison;
    html += \`<div class="card">
      <div class="card-title">🔄 Before vs After</div>
      <div class="compare-grid">
        <div>
          <div class="compare-label" style="color:var(--danger)">Before</div>
          <div style="font-size:11px;color:var(--text-muted)">\${escHtml(cmp.before)}</div>
        </div>
        <div>
          <div class="compare-label" style="color:var(--accent2)">After</div>
          <div style="font-size:11px">\${escHtml(cmp.after)}</div>
        </div>
      </div>
      \${cmp.summary ? \`<div style="margin-top:8px;font-size:11px;color:var(--text-muted);border-top:1px solid var(--border);padding-top:8px">\${escHtml(cmp.summary)}</div>\` : ''}
    </div>\`;
  }

  html += cacheNote(data.from_cache);
  return html;
}

function renderFindBugs(data) {
  if (!data.bugs || data.bugs.length === 0) {
    return \`<div class="card">
      <div class="card-title" style="color:var(--accent2)">✅ No Bugs Found</div>
      <div class="card-body">Clean code! No bugs detected in the analysis.</div>
    </div>\`;
  }

  const sev = { high: 0, medium: 0, low: 0 };
  data.bugs.forEach(b => sev[b.severity] = (sev[b.severity] || 0) + 1);

  let html = \`<div class="card">
    <div class="card-title">🐛 \${data.total_bugs} Bug\${data.total_bugs > 1 ? 's' : ''} Found</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      \${sev.high ? \`<span class="badge badge-high">\${sev.high} High</span>\` : ''}
      \${sev.medium ? \`<span class="badge badge-medium">\${sev.medium} Medium</span>\` : ''}
      \${sev.low ? \`<span class="badge badge-low">\${sev.low} Low</span>\` : ''}
    </div>
  </div>\`;

  data.bugs.forEach(bug => {
    const badgeClass = \`badge-\${bug.severity}\`;
    html += \`<div class="bug-item">
      <div class="bug-header">
        <span class="badge \${badgeClass}">\${bug.severity}</span>
        <span class="bug-title">\${escHtml(bug.type)}</span>
        \${bug.line_number ? \`<span class="bug-line">L\${bug.line_number}</span>\` : ''}
        <span class="badge badge-info" style="margin-left:auto">\${escHtml(bug.category)}</span>
      </div>
      <div class="bug-desc">\${escHtml(bug.description)}</div>
      <div class="bug-fix">💡 \${escHtml(bug.suggestion)}</div>
    </div>\`;
  });

  html += cacheNote(data.from_cache);
  return html;
}

function renderComplexity(data) {
  let html = \`<div class="complexity-grid">
    <div class="complexity-item">
      <div class="complexity-label">Time Complexity</div>
      <div class="complexity-notation">\${escHtml(data.time_complexity?.notation || '?')}</div>
    </div>
    <div class="complexity-item">
      <div class="complexity-label">Space Complexity</div>
      <div class="complexity-notation">\${escHtml(data.space_complexity?.notation || '?')}</div>
    </div>
  </div>\`;

  html += \`<div class="card">
    <div class="card-title">⏱️ Time Complexity</div>
    <div class="card-body">
      <p>\${escHtml(data.time_complexity?.explanation || '')}</p>
      \${data.time_complexity?.best_case ? \`<div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">
        <span class="badge badge-low">Best: \${escHtml(data.time_complexity.best_case)}</span>
        <span class="badge badge-medium">Avg: \${escHtml(data.time_complexity.average_case || '?')}</span>
        <span class="badge badge-high">Worst: \${escHtml(data.time_complexity.worst_case || '?')}</span>
      </div>\` : ''}
    </div>
  </div>\`;

  html += \`<div class="card">
    <div class="card-title">🧠 Space Complexity</div>
    <div class="card-body">\${escHtml(data.space_complexity?.explanation || '')}</div>
  </div>\`;

  if (data.functions && data.functions.length > 0) {
    html += \`<div class="card">
      <div class="card-title">📋 Per-Function Complexity</div>
      \${data.functions.map(fn => \`
        <div class="step">
          <div class="step-content">
            <div class="step-title" style="font-family:var(--mono)">\${escHtml(fn.name)}()</div>
            <div style="margin-top:3px;display:flex;gap:5px">
              <span class="badge badge-info">T: \${escHtml(fn.time_complexity)}</span>
              <span class="badge badge-purple">S: \${escHtml(fn.space_complexity)}</span>
            </div>
          </div>
        </div>
      \`).join('')}
    </div>\`;
  }

  if (data.overall_assessment) {
    html += \`<div class="card">
      <div class="card-title">📊 Overall Assessment</div>
      <div class="card-body">\${escHtml(data.overall_assessment)}</div>
    </div>\`;
  }

  html += cacheNote(data.from_cache);
  return html;
}

let docStyle = 'google';
let docData = null;
function renderDocs(data) {
  docData = data;
  const selStyle = data.selectedStyle || 'google';
  docStyle = selStyle;

  let html = \`<div class="card">
    <div class="card-title">📖 Generated Documentation</div>
    <div class="card-body" style="font-size:11px;color:var(--text-muted)">\${escHtml(data.summary || '')}</div>
  </div>\`;

  html += \`<div class="doc-tabs">
    <div class="doc-tab \${docStyle==='google'?'active':''}" onclick="switchDocStyle('google')">Google</div>
    <div class="doc-tab \${docStyle==='numpy'?'active':''}" onclick="switchDocStyle('numpy')">NumPy</div>
    <div class="doc-tab \${docStyle==='markdown'?'active':''}" onclick="switchDocStyle('markdown')">Markdown</div>
  </div>
  <div id="docContent">\${codeBlock(getDocContent(docStyle, data))}</div>\`;

  html += cacheNote(data.from_cache);
  return html;
}

function getDocContent(style, data) {
  if (!data) return '';
  if (style === 'google') return data.google_style || '';
  if (style === 'numpy') return data.numpy_style || '';
  return data.markdown_style || '';
}

function switchDocStyle(style) {
  docStyle = style;
  document.querySelectorAll('.doc-tab').forEach(t => t.classList.remove('active'));
  const tabs = document.querySelectorAll('.doc-tab');
  if (style === 'google') tabs[0]?.classList.add('active');
  if (style === 'numpy') tabs[1]?.classList.add('active');
  if (style === 'markdown') tabs[2]?.classList.add('active');
  document.getElementById('docContent').innerHTML = codeBlock(getDocContent(style, docData));
}

function renderHindi(data) {
  let html = \`<div class="card">
    <div class="card-title">🇮🇳 Hindi Explanation</div>
    <div class="hindi-text">\${escHtml(data.hindi_explanation)}</div>
  </div>\`;

  if (data.summary) {
    html += \`<div class="card">
      <div class="card-title">📝 सारांश (Summary)</div>
      <div class="card-body">\${escHtml(data.summary)}</div>
    </div>\`;
  }

  if (data.key_terms && data.key_terms.length > 0) {
    html += \`<div class="card">
      <div class="card-title">📚 Key Terms</div>
      \${data.key_terms.map(t => \`<div class="hindi-term">
        <strong>\${escHtml(t.term)}</strong>
        <span>\${escHtml(t.hindi_meaning)}</span>
      </div>\`).join('')}
    </div>\`;
  }

  html += cacheNote(data.from_cache);
  return html;
}

function renderInterviewQuestions(data) {
  const sections = [
    { key: 'beginner', label: 'Beginner', icon: '🟢', cls: 'beginner' },
    { key: 'intermediate', label: 'Intermediate', icon: '🟡', cls: 'intermediate' },
    { key: 'advanced', label: 'Advanced', icon: '🔴', cls: 'advanced' },
  ];

  let html = \`<div class="card">
    <div class="card-title">🎓 Interview Questions</div>
    <div class="card-body" style="font-size:11px;color:var(--text-muted)">Language: <strong style="color:var(--accent)">\${escHtml(data.language)}</strong></div>
  </div>\`;

  sections.forEach(sec => {
    const questions = data[sec.key] || [];
    if (!questions.length) return;
    html += \`<div class="section-header \${sec.cls}">\${sec.icon} \${sec.label} (\${questions.length})</div>\`;
    questions.forEach((q, i) => {
      html += \`<div class="question-item">
        <div class="question-text">Q\${i+1}. \${escHtml(q.question)}</div>
        \${q.topic ? \`<div style="margin:3px 0"><span class="badge badge-info">\${escHtml(q.topic)}</span></div>\` : ''}
        \${q.hint ? \`<div class="question-hint">💡 Hint: \${escHtml(q.hint)}</div>\` : ''}
      </div>\`;
    });
  });

  html += cacheNote(data.from_cache);
  return html;
}

function renderError(msg) {
  return \`<div class="error-card">⚠️ <div>\${escHtml(msg)}</div></div>
  <div style="margin-top:10px;font-size:11px;color:var(--text-muted)">
    Make sure the Bitmeex Mentor backend is running:<br/>
    <code style="font-family:var(--mono);color:var(--accent)">cd backend && python -m uvicorn backend.main:app --port 8765</code>
  </div>\`;
}

function renderResult(feature, data) {
  let html = '';
  try {
    switch (feature) {
      case 'explainCode': html = renderExplainCode(data); break;
      case 'explainError': html = renderExplainError(data); break;
      case 'suggestFix': html = renderSuggestFix(data); break;
      case 'optimizeCode': html = renderOptimizeCode(data); break;
      case 'findBugs': html = renderFindBugs(data); break;
      case 'complexityAnalysis': html = renderComplexity(data); break;
      case 'generateDocs': html = renderDocs(data); break;
      case 'hindiExplain': html = renderHindi(data); break;
      case 'interviewQuestions': html = renderInterviewQuestions(data); break;
      default: html = \`<div class="card"><div class="card-body"><pre>\${escHtml(JSON.stringify(data, null, 2))}</pre></div></div>\`;
    }
  } catch(e) {
    html = renderError('Render error: ' + e.message);
  }
  showResult(html);
}

// Auto-switch tabs based on feature
function autoSwitchTab(feature) {
  const tabMap = {
    explainCode: 'analysis', explainError: 'errors', suggestFix: 'errors',
    optimizeCode: 'optimizations', findBugs: 'errors',
    complexityAnalysis: 'analysis', generateDocs: 'documentation',
    hindiExplain: 'analysis', interviewQuestions: 'analysis',
  };
  const tab = tabMap[feature] || 'analysis';
  switchTab(tab);
}

// ─── MESSAGE HANDLER ──────────────────────────────────────────────────────────
window.addEventListener('message', event => {
  const msg = event.data;
  switch (msg.type) {
    case 'loading':
      showLoading(msg.message);
      autoSwitchTab(msg.feature);
      break;
    case 'result':
      lastResult = { feature: msg.feature, data: msg.data };
      autoSwitchTab(msg.feature);
      renderResult(msg.feature, msg.data);
      break;
    case 'error':
      showResult(renderError(msg.message));
      break;
    case 'statusUpdate':
      const dot = document.getElementById('statusDot');
      if (dot) {
        dot.className = 'status-dot' + (msg.online ? '' : ' offline');
        dot.title = msg.online ? 'Backend online' : 'Backend offline';
      }
      break;
  }
});
</script>
</body>
</html>`;
}
