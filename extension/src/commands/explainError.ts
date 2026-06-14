// extension/src/commands/explainError.ts
import * as vscode from "vscode";
import { SidePanelProvider } from "../panels/SidePanelProvider";
import { backendClient } from "../api/backendClient";
import { requireContext } from "../utils/codeContext";

export function registerExplainError(
  context: vscode.ExtensionContext,
  panel: SidePanelProvider
): vscode.Disposable {
  return vscode.commands.registerCommand("bitmeex.explainError", async () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      vscode.window.showWarningMessage("Bitmeex Mentor: No active editor.");
      return;
    }

    const ctx = await requireContext(editor);
    if (!ctx) return;

    panel.show();
    panel.postMessage({ type: "loading", feature: "explainError", message: "Detecting errors..." });

    await vscode.window.withProgress(
      {
        location: vscode.ProgressLocation.Notification,
        title: "Bitmeex Mentor: Analyzing errors...",
        cancellable: false,
      },
      async () => {
        try {
          const result = await backendClient.explainError(ctx.code, ctx.language);
          panel.postMessage({ type: "result", feature: "explainError", data: result });
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          vscode.window.showErrorMessage(`Bitmeex Mentor: ${msg}`);
          panel.postMessage({ type: "error", feature: "explainError", message: msg });
        }
      }
    );
  });
}
