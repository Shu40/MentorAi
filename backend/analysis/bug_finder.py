# backend/analysis/bug_finder.py
"""
Static bug detection using Pylint + Ruff + AST.
Never executes user code.
"""
import subprocess
import tempfile
import os
import json
from loguru import logger
from backend.analysis.ast_analyzer import ASTAnalyzer


SEVERITY_MAP = {
    "E": "high",
    "W": "medium",
    "C": "low",
    "R": "low",
    "F": "high",
}

CATEGORY_MAP = {
    "unused": "unused_variable",
    "undefined": "logic",
    "unreachable": "dead_code",
    "exception": "exception",
    "error": "logic",
    "warning": "common_mistake",
}


class BugFinder:
    def __init__(self, code: str, language: str = "python"):
        self.code = code
        self.language = language
        self.ast_analyzer = ASTAnalyzer(code) if language == "python" else None

    def _run_pylint(self) -> list[dict]:
        bugs = []
        try:
            with tempfile.NamedTemporaryFile(
                mode="w",
                suffix=".py",
                delete=False,
                encoding="utf-8",
            ) as f:
                f.write(self.code)
                tmp_path = f.name

            result = subprocess.run(
                [
                    "python",
                    "-m",
                    "pylint",
                    tmp_path,
                    "--output-format=json",
                    "--disable=C0114,C0115,C0116,C0301,C0303",
                    "--score=no",
                ],
                capture_output=True,
                text=True,
                timeout=15,
            )
            os.unlink(tmp_path)

            if result.stdout.strip():
                messages = json.loads(result.stdout)
                for msg in messages:
                    msg_id = msg.get("message-id", "")
                    sev_char = msg_id[0] if msg_id else "W"
                    severity = SEVERITY_MAP.get(sev_char, "low")
                    cat_lower = msg.get("type", "warning").lower()
                    category = "common_mistake"
                    for key, val in CATEGORY_MAP.items():
                        if key in msg.get("message", "").lower() or key in cat_lower:
                            category = val
                            break
                    bugs.append(
                        {
                            "severity": severity,
                            "type": msg.get("symbol", "pylint-issue"),
                            "description": msg.get("message", ""),
                            "line_number": msg.get("line"),
                            "suggestion": f"Fix: {msg.get('message', '')}",
                            "category": category,
                        }
                    )
        except Exception as e:
            logger.warning(f"Pylint analysis failed: {e}")
        return bugs

    def _run_ruff(self) -> list[dict]:
        bugs = []
        try:
            with tempfile.NamedTemporaryFile(
                mode="w",
                suffix=".py",
                delete=False,
                encoding="utf-8",
            ) as f:
                f.write(self.code)
                tmp_path = f.name

            result = subprocess.run(
                [
                    "python",
                    "-m",
                    "ruff",
                    "check",
                    tmp_path,
                    "--output-format=json",
                    "--select=E,W,F,B,S",
                ],
                capture_output=True,
                text=True,
                timeout=15,
            )
            os.unlink(tmp_path)

            if result.stdout.strip():
                messages = json.loads(result.stdout)
                for msg in messages:
                    code_char = msg.get("code", "W")[0]
                    severity = SEVERITY_MAP.get(code_char, "low")
                    bugs.append(
                        {
                            "severity": severity,
                            "type": msg.get("code", "ruff-issue"),
                            "description": msg.get("message", ""),
                            "line_number": msg.get("location", {}).get("row"),
                            "suggestion": msg.get("fix", {}).get("message", "Review this issue.") if msg.get("fix") else "Review this issue.",
                            "category": "common_mistake",
                        }
                    )
        except Exception as e:
            logger.warning(f"Ruff analysis failed: {e}")
        return bugs

    def _ast_bugs(self) -> list[dict]:
        if not self.ast_analyzer:
            return []
        bugs = []

        # Syntax errors
        for err in self.ast_analyzer.parse_errors:
            bugs.append(
                {
                    "severity": "high",
                    "type": "SyntaxError",
                    "description": err["explanation"],
                    "line_number": err.get("line_number"),
                    "suggestion": err["suggested_fix"],
                    "category": "logic",
                }
            )

        # Unused variables
        for uv in self.ast_analyzer.detect_unused_variables():
            bugs.append(
                {
                    "severity": "low",
                    "type": "UnusedVariable",
                    "description": f"Variable '{uv['name']}' assigned but never used.",
                    "line_number": uv["line"],
                    "suggestion": f"Remove or use the variable '{uv['name']}'.",
                    "category": "unused_variable",
                }
            )

        # Dead code
        for dc in self.ast_analyzer.detect_dead_code():
            bugs.append(
                {
                    "severity": "medium",
                    "type": "DeadCode",
                    "description": dc["description"],
                    "line_number": dc["line"],
                    "suggestion": "Remove unreachable code after return statement.",
                    "category": "dead_code",
                }
            )

        return bugs

    def find_bugs(self) -> dict:
        bugs = []

        if self.language == "python":
            bugs.extend(self._ast_bugs())
            bugs.extend(self._run_ruff())
            bugs.extend(self._run_pylint())

        # Deduplicate by line + description
        seen = set()
        unique_bugs = []
        for bug in bugs:
            key = (bug.get("line_number"), bug.get("type"), bug.get("description")[:40])
            if key not in seen:
                seen.add(key)
                unique_bugs.append(bug)

        # Sort by severity
        sev_order = {"high": 0, "medium": 1, "low": 2}
        unique_bugs.sort(key=lambda b: sev_order.get(b["severity"], 2))

        return {"bugs": unique_bugs, "total_bugs": len(unique_bugs)}
