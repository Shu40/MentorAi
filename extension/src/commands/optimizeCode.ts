// extension/src/commands/optimizeCode.ts
import * as vscode from "vscode";
import { SidePanelProvider } from "../panels/SidePanelProvider";
import { backendClient } from "../api/backendClient";
import { requireContext } from "../utils/codeContext";

export function registerOptimizeCode(
  context: vscode.ExtensionContext,
  panel: SidePanelProvider
): vscode.Disposable {
  return vscode.commands.registerCommand("bitmeex.optimizeCode", async () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    const ctx = await requireContext(editor);
    if (!ctx) return;

    panel.show();
    panel.postMessage({ type: "loading", feature: "optimizeCode", message: "Optimizing code..." });

    await vscode.window.withProgress(
      { location: vscode.ProgressLocation.Notification, title: "Bitmeex Mentor: Optimizing...", cancellable: false },
      async () => {
        try {
          const result = await backendClient.optimizeCode(ctx.code, ctx.language);
          panel.postMessage({ type: "result", feature: "optimizeCode", data: result });
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          vscode.window.showErrorMessage(`Bitmeex Mentor: ${msg}`);
          panel.postMessage({ type: "error", feature: "optimizeCode", message: msg });
        }
      }
    );
  });
}
