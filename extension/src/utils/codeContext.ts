// extension/src/utils/codeContext.ts
import * as vscode from "vscode";

export interface CodeContext {
  code: string;
  language: string;
  filename: string;
  cursorLine: number;
  isSelection: boolean;
}

const LANGUAGE_MAP: Record<string, string> = {
  python: "python",
  javascript: "javascript",
  typescript: "typescript",
  java: "java",
  cpp: "cpp",
  "c++": "cpp",
  sql: "sql",
};

export function getLanguage(doc: vscode.TextDocument): string {
  const langId = doc.languageId.toLowerCase();
  return LANGUAGE_MAP[langId] || "python";
}

export function getCodeContext(editor: vscode.TextEditor): CodeContext {
  const doc = editor.document;
  const selection = editor.selection;
  const isSelection = !selection.isEmpty;

  const code = isSelection
    ? doc.getText(selection)
    : doc.getText();

  return {
    code,
    language: getLanguage(doc),
    filename: doc.fileName,
    cursorLine: selection.active.line + 1,
    isSelection,
  };
}

export async function getWorkspaceCode(): Promise<CodeContext | null> {
  const workspaceFolders = vscode.workspace.workspaceFolders;
  if (!workspaceFolders || workspaceFolders.length === 0) {
    return null;
  }

  const files = await vscode.workspace.findFiles(
    "**/*.{ts,js,py,java,cpp,c,h,cs,php,rb,go,rs,sql,html,css}",
    "**/{node_modules,.git,out,build,dist,venv,.venv,__pycache__}/**"
  );

  if (files.length === 0) return null;

  let combinedCode = "";
  let totalLength = 0;
  const MAX_LEN = 480000;

  for (const file of files) {
    try {
      const doc = await vscode.workspace.openTextDocument(file);
      const text = doc.getText();
      const relativePath = vscode.workspace.asRelativePath(file);
      const snippet = `\n--- ${relativePath} ---\n${text}\n`;
      
      if (totalLength + snippet.length > MAX_LEN) {
        combinedCode += `\n--- [TRUNCATED] Max code length reached ---\n`;
        break;
      }
      
      combinedCode += snippet;
      totalLength += snippet.length;
    } catch (e) {
      // Ignore files that can't be opened
    }
  }

  if (!combinedCode.trim()) return null;

  return {
    code: combinedCode,
    language: "auto",
    filename: "workspace",
    cursorLine: 0,
    isSelection: false,
  };
}

export async function requireContext(editor: vscode.TextEditor | undefined): Promise<CodeContext | null> {
  if (editor) {
    const context = getCodeContext(editor);
    if (context.code.trim()) {
      return context;
    }
  }

  // If no editor or no code in editor, try workspace code
  const workspaceCtx = await getWorkspaceCode();
  if (workspaceCtx) {
    const consent = await vscode.window.showWarningMessage(
      "No file selected. Do you want to send the entire workspace to Bitmeex AI for analysis?",
      "Yes", "No"
    );
    if (consent === "Yes") {
      return workspaceCtx;
    }
    return null;
  }

  vscode.window.showWarningMessage(
    "Bitmeex Mentor: Please select some code, open a file, or open a workspace folder."
  );
  return null;
}
