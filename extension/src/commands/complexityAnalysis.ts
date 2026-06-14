// extension/src/commands/complexityAnalysis.ts
import * as vscode from "vscode";
import { SidePanelProvider } from "../panels/SidePanelProvider";
import { backendClient } from "../api/backendClient";
import { requireContext } from "../utils/codeContext";

export function registerComplexityAnalysis(
  context: vscode.ExtensionContext,
  panel: SidePanelProvider
): vscode.Disposable {
  return vscode.commands.registerCommand("bitmeex.complexityAnalysis", async () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    const ctx = await requireContext(editor);
    if (!ctx) return;

    panel.show();
    panel.postMessage({ type: "loading", feature: "complexityAnalysis", message: "Calculating complexity..." });

    await vscode.window.withProgress(
      { location: vscode.ProgressLocation.Notification, title: "Bitmeex Mentor: Analyzing complexity...", cancellable: false },
      async () => {
        try {
          const result = await backendClient.complexityAnalysis(ctx.code, ctx.language);
          panel.postMessage({ type: "result", feature: "complexityAnalysis", data: result });
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          vscode.window.showErrorMessage(`Bitmeex Mentor: ${msg}`);
          panel.postMessage({ type: "error", feature: "complexityAnalysis", message: msg });
        }
      }
    );
  });
}
