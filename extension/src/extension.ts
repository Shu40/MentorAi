// extension/src/extension.ts
import * as vscode from "vscode";
import { SidePanelProvider } from "./panels/SidePanelProvider";
import { registerExplainCode } from "./commands/explainCode";
import { registerExplainError } from "./commands/explainError";
import { registerSuggestFix } from "./commands/suggestFix";
import { registerOptimizeCode } from "./commands/optimizeCode";
import { registerFindBugs } from "./commands/findBugs";
import { registerComplexityAnalysis } from "./commands/complexityAnalysis";
import { registerGenerateDocs } from "./commands/generateDocs";
import { registerHindiExplain } from "./commands/hindiExplain";
import { registerInterviewQuestions } from "./commands/interviewQuestions";
import { backendClient } from "./api/backendClient";

let statusBarItem: vscode.StatusBarItem;
let healthCheckInterval: ReturnType<typeof setInterval>;

export function activate(context: vscode.ExtensionContext): void {
  console.log("Bitmeex Mentor: Extension activating...");

  // ── Side Panel ─────────────────────────────────────────────────────────────
  const sidePanelProvider = new SidePanelProvider(context.extensionUri);
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(
      SidePanelProvider.viewType,
      sidePanelProvider,
      { webviewOptions: { retainContextWhenHidden: true } }
    )
  );

  // ── Open Panel Command ─────────────────────────────────────────────────────
  context.subscriptions.push(
    vscode.commands.registerCommand("bitmeex.openPanel", () => {
      sidePanelProvider.show();
    })
  );

  // ── Feature Commands ───────────────────────────────────────────────────────
  context.subscriptions.push(registerExplainCode(context, sidePanelProvider));
  context.subscriptions.push(registerExplainError(context, sidePanelProvider));
  context.subscriptions.push(registerSuggestFix(context, sidePanelProvider));
  context.subscriptions.push(registerOptimizeCode(context, sidePanelProvider));
  context.subscriptions.push(registerFindBugs(context, sidePanelProvider));
  context.subscriptions.push(registerComplexityAnalysis(context, sidePanelProvider));
  context.subscriptions.push(registerGenerateDocs(context, sidePanelProvider));
  context.subscriptions.push(registerHindiExplain(context, sidePanelProvider));
  context.subscriptions.push(registerInterviewQuestions(context, sidePanelProvider));

  // ── Status Bar ─────────────────────────────────────────────────────────────
  statusBarItem = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Right,
    100
  );
  statusBarItem.command = "bitmeex.openPanel";
  statusBarItem.text = "$(robot) Bitmeex";
  statusBarItem.tooltip = "Open Bitmeex Mentor Panel";
  statusBarItem.show();
  context.subscriptions.push(statusBarItem);

  // ── Backend Health Check ───────────────────────────────────────────────────
  const checkHealth = async () => {
    try {
      const health = await backendClient.health();
      const aiAvailable = health.ai_available;
      statusBarItem.text = aiAvailable
        ? "$(robot) Bitmeex Mentor"
        : "$(robot) Bitmeex (offline AI)";
      statusBarItem.backgroundColor = undefined;
      sidePanelProvider.postMessage({ type: "statusUpdate", online: true });
    } catch {
      statusBarItem.text = "$(robot) Bitmeex (backend offline)";
      statusBarItem.backgroundColor = new vscode.ThemeColor(
        "statusBarItem.warningBackground"
      );
      sidePanelProvider.postMessage({ type: "statusUpdate", online: false });
    }
  };

  // Initial health check after 2s
  setTimeout(checkHealth, 2000);

  // Periodic health check every 30s
  healthCheckInterval = setInterval(checkHealth, 30_000);

  console.log("Bitmeex Mentor: Extension activated successfully.");
}

export function deactivate(): void {
  if (healthCheckInterval) {
    clearInterval(healthCheckInterval);
  }
  console.log("Bitmeex Mentor: Extension deactivated.");
}
