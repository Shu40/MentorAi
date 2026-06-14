// extension/src/commands/hindiExplain.ts
import * as vscode from "vscode";
import { SidePanelProvider } from "../panels/SidePanelProvider";
import { backendClient } from "../api/backendClient";
import { requireContext } from "../utils/codeContext";

export function registerHindiExplain(
  context: vscode.ExtensionContext,
  panel: SidePanelProvider
): vscode.Disposable {
  return vscode.commands.registerCommand("bitmeex.hindiExplain", async () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    const ctx = await requireContext(editor);
    if (!ctx) return;

    panel.show();
    panel.postMessage({ type: "loading", feature: "hindiExplain", message: "हिंदी में समझा रहे हैं..." });

    await vscode.window.withProgress(
      { location: vscode.ProgressLocation.Notification, title: "Bitmeex Mentor: Explaining in Hindi...", cancellable: false },
      async () => {
        try {
          const result = await backendClient.hindiExplain(ctx.code, ctx.language);
          panel.postMessage({ type: "result", feature: "hindiExplain", data: result });
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          vscode.window.showErrorMessage(`Bitmeex Mentor: ${msg}`);
          panel.postMessage({ type: "error", feature: "hindiExplain", message: msg });
        }
      }
    );
  });
}
