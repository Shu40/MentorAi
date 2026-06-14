// extension/src/commands/interviewQuestions.ts
import * as vscode from "vscode";
import { SidePanelProvider } from "../panels/SidePanelProvider";
import { backendClient } from "../api/backendClient";
import { requireContext } from "../utils/codeContext";

export function registerInterviewQuestions(
  context: vscode.ExtensionContext,
  panel: SidePanelProvider
): vscode.Disposable {
  return vscode.commands.registerCommand("bitmeex.interviewQuestions", async () => {
    const editor = vscode.window.activeTextEditor;
    const ctx = await requireContext(editor);
    if (!ctx) return;

    const isWorkspace = ctx.filename === "workspace";
    const msg = isWorkspace ? "Scanning entire project for interview questions..." : "Generating interview questions...";

    panel.show();
    panel.postMessage({ type: "loading", feature: "interviewQuestions", message: msg });

    await vscode.window.withProgress(
      { location: vscode.ProgressLocation.Notification, title: "Bitmeex Mentor: Generating questions...", cancellable: false },
      async () => {
        try {
          const result = await backendClient.interviewQuestions(ctx.code, ctx.language);
          panel.postMessage({ type: "result", feature: "interviewQuestions", data: result });
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          vscode.window.showErrorMessage(`Bitmeex Mentor: ${msg}`);
          panel.postMessage({ type: "error", feature: "interviewQuestions", message: msg });
        }
      }
    );
  });
}
