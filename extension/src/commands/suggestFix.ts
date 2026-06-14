// extension/src/commands/suggestFix.ts
import * as vscode from "vscode";
import { SidePanelProvider } from "../panels/SidePanelProvider";
import { backendClient } from "../api/backendClient";
import { requireContext } from "../utils/codeContext";

export function registerSuggestFix(
  context: vscode.ExtensionContext,
  panel: SidePanelProvider
): vscode.Disposable {
  return vscode.commands.registerCommand("bitmeex.suggestFix", async () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    const ctx = await requireContext(editor);
    if (!ctx) return;

    panel.show();
    panel.postMessage({ type: "loading", feature: "suggestFix", message: "Generating fix..." });

    await vscode.window.withProgress(
      { location: vscode.ProgressLocation.Notification, title: "Bitmeex Mentor: Suggesting fix...", cancellable: false },
      async () => {
        try {
          const result = await backendClient.suggestFix(ctx.code, ctx.language);
          panel.postMessage({ type: "result", feature: "suggestFix", data: result });
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          vscode.window.showErrorMessage(`Bitmeex Mentor: ${msg}`);
          panel.postMessage({ type: "error", feature: "suggestFix", message: msg });
        }
      }
    );
  });
}
