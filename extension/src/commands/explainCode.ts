// extension/src/commands/explainCode.ts
import * as vscode from "vscode";
import { SidePanelProvider } from "../panels/SidePanelProvider";
import { backendClient } from "../api/backendClient";
import { requireContext } from "../utils/codeContext";

export function registerExplainCode(
  context: vscode.ExtensionContext,
  panel: SidePanelProvider
): vscode.Disposable {
  return vscode.commands.registerCommand("bitmeex.explainCode", async () => {
    const editor = vscode.window.activeTextEditor;
    const ctx = await requireContext(editor);
    if (!ctx) return;

    const isWorkspace = ctx.filename === "workspace";
    const msg = isWorkspace ? "Analyzing entire project code..." : "Analyzing your code...";

    panel.show();
    panel.postMessage({ type: "loading", feature: "explainCode", message: msg });

    await vscode.window.withProgress(
      {
        location: vscode.ProgressLocation.Notification,
        title: "Bitmeex Mentor: Explaining code...",
        cancellable: false,
      },
      async () => {
        try {
          const result = await backendClient.explainCode(ctx.code, ctx.language);
          panel.postMessage({ type: "result", feature: "explainCode", data: result });
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          vscode.window.showErrorMessage(`Bitmeex Mentor: ${msg}`);
          panel.postMessage({ type: "error", feature: "explainCode", message: msg });
        }
      }
    );
  });
}
