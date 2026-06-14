// extension/src/commands/generateDocs.ts
import * as vscode from "vscode";
import { SidePanelProvider } from "../panels/SidePanelProvider";
import { backendClient } from "../api/backendClient";
import { requireContext } from "../utils/codeContext";

export function registerGenerateDocs(
  context: vscode.ExtensionContext,
  panel: SidePanelProvider
): vscode.Disposable {
  return vscode.commands.registerCommand("bitmeex.generateDocs", async () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    const ctx = await requireContext(editor);
    if (!ctx) return;

    const style = await vscode.window.showQuickPick(
      [
        { label: "$(book) Google Style", value: "google" },
        { label: "$(beaker) NumPy Style", value: "numpy" },
        { label: "$(markdown) Markdown", value: "markdown" },
      ],
      { placeHolder: "Select documentation style", title: "Bitmeex Mentor: Choose Doc Style" }
    );

    if (!style) return;

    panel.show();
    panel.postMessage({ type: "loading", feature: "generateDocs", message: `Generating ${style.value} documentation...` });

    await vscode.window.withProgress(
      { location: vscode.ProgressLocation.Notification, title: "Bitmeex Mentor: Generating docs...", cancellable: false },
      async () => {
        try {
          const result = await backendClient.generateDocs(ctx.code, ctx.language, style.value);
          panel.postMessage({ type: "result", feature: "generateDocs", data: { ...(result as any), selectedStyle: style.value } });
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          vscode.window.showErrorMessage(`Bitmeex Mentor: ${msg}`);
          panel.postMessage({ type: "error", feature: "generateDocs", message: msg });
        }
      }
    );
  });
}
