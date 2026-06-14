# backend/analysis/ast_analyzer.py
"""
Static AST analysis engine for Python code.
Never executes user code — purely structural analysis.
"""
import ast
import textwrap
from typing import Any
from loguru import logger


class ASTAnalyzer:
    def __init__(self, code: str, filename: str = "<string>"):
        self.code = code
        self.filename = filename
        self.tree: ast.AST | None = None
        self.parse_errors: list[dict] = []
        self._parse()

    def _parse(self):
        try:
            self.tree = ast.parse(self.code, filename=self.filename)
        except SyntaxError as e:
            self.parse_errors.append(
                {
                    "error_type": "SyntaxError",
                    "root_cause": str(e.msg),
                    "line_number": e.lineno,
                    "explanation": f"Syntax error at line {e.lineno}: {e.msg}",
                    "suggested_fix": "Check for missing colons, brackets, or incorrect indentation.",
                    "code_snippet": e.text or "",
                }
            )
        except Exception as e:
            logger.error(f"AST parse error: {e}")

    def is_valid(self) -> bool:
        return self.tree is not None

    def get_functions(self) -> list[dict]:
        if not self.tree:
            return []
        functions = []
        for node in ast.walk(self.tree):
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                args = [arg.arg for arg in node.args.args]
                returns = ""
                if node.returns:
                    try:
                        returns = ast.unparse(node.returns)
                    except Exception:
                        returns = "unknown"
                docstring = ast.get_docstring(node) or ""
                functions.append(
                    {
                        "name": node.name,
                        "args": args,
                        "returns": returns,
                        "docstring": docstring,
                        "line_start": node.lineno,
                        "line_end": node.end_lineno or node.lineno,
                        "is_async": isinstance(node, ast.AsyncFunctionDef),
                        "decorator_list": [
                            ast.unparse(d) for d in node.decorator_list
                        ],
                    }
                )
        return functions

    def get_classes(self) -> list[dict]:
        if not self.tree:
            return []
        classes = []
        for node in ast.walk(self.tree):
            if isinstance(node, ast.ClassDef):
                bases = []
                for b in node.bases:
                    try:
                        bases.append(ast.unparse(b))
                    except Exception:
                        bases.append("unknown")
                docstring = ast.get_docstring(node) or ""
                methods = [
                    n.name
                    for n in ast.walk(node)
                    if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))
                ]
                classes.append(
                    {
                        "name": node.name,
                        "bases": bases,
                        "docstring": docstring,
                        "methods": methods,
                        "line_start": node.lineno,
                        "line_end": node.end_lineno or node.lineno,
                    }
                )
        return classes

    def get_imports(self) -> list[dict]:
        if not self.tree:
            return []
        imports = []
        for node in ast.walk(self.tree):
            if isinstance(node, ast.Import):
                for alias in node.names:
                    imports.append(
                        {
                            "module": alias.name,
                            "alias": alias.asname,
                            "line": node.lineno,
                            "type": "import",
                        }
                    )
            elif isinstance(node, ast.ImportFrom):
                module = node.module or ""
                for alias in node.names:
                    imports.append(
                        {
                            "module": f"{module}.{alias.name}",
                            "alias": alias.asname,
                            "line": node.lineno,
                            "type": "from_import",
                        }
                    )
        return imports

    def get_variables(self) -> list[dict]:
        if not self.tree:
            return []
        variables = []
        for node in ast.walk(self.tree):
            if isinstance(node, ast.Assign):
                for target in node.targets:
                    if isinstance(target, ast.Name):
                        variables.append(
                            {
                                "name": target.id,
                                "line": node.lineno,
                                "type": "assignment",
                            }
                        )
            elif isinstance(node, ast.AnnAssign):
                if isinstance(node.target, ast.Name):
                    ann = ""
                    try:
                        ann = ast.unparse(node.annotation)
                    except Exception:
                        pass
                    variables.append(
                        {
                            "name": node.target.id,
                            "line": node.lineno,
                            "type": "annotated",
                            "annotation": ann,
                        }
                    )
        return variables

    def get_complexity_hints(self) -> dict:
        """Structural hints for complexity analysis."""
        if not self.tree:
            return {}
        loop_count = 0
        nested_loops = 0
        recursion_calls: list[str] = []
        func_names = {
            n.name
            for n in ast.walk(self.tree)
            if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))
        }

        for node in ast.walk(self.tree):
            if isinstance(node, (ast.For, ast.While)):
                loop_count += 1
                for child in ast.walk(node):
                    if child is not node and isinstance(child, (ast.For, ast.While)):
                        nested_loops += 1
            if isinstance(node, ast.Call):
                if isinstance(node.func, ast.Name) and node.func.id in func_names:
                    recursion_calls.append(node.func.id)

        return {
            "loop_count": loop_count,
            "nested_loops": nested_loops,
            "has_recursion": len(recursion_calls) > 0,
            "recursion_calls": list(set(recursion_calls)),
            "function_count": len(func_names),
        }

    def detect_unused_variables(self) -> list[dict]:
        if not self.tree:
            return []
        assigned: dict[str, int] = {}
        used: set[str] = set()

        for node in ast.walk(self.tree):
            if isinstance(node, ast.Assign):
                for target in node.targets:
                    if isinstance(target, ast.Name):
                        assigned[target.id] = node.lineno
            elif isinstance(node, ast.Name) and isinstance(
                node.ctx, (ast.Load, ast.Del)
            ):
                used.add(node.id)

        unused = []
        for name, line in assigned.items():
            if name not in used and not name.startswith("_"):
                unused.append(
                    {
                        "name": name,
                        "line": line,
                        "type": "unused_variable",
                        "severity": "low",
                    }
                )
        return unused

    def detect_dead_code(self) -> list[dict]:
        if not self.tree:
            return []
        dead = []
        for node in ast.walk(self.tree):
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                body = node.body
                found_return = False
                for i, stmt in enumerate(body):
                    if found_return and i > 0:
                        dead.append(
                            {
                                "type": "dead_code",
                                "description": f"Unreachable code after return in '{node.name}'",
                                "line": getattr(stmt, "lineno", node.lineno),
                                "severity": "medium",
                            }
                        )
                    if isinstance(stmt, ast.Return):
                        found_return = True
        return dead

    def summary(self) -> dict:
        return {
            "is_valid": self.is_valid(),
            "parse_errors": self.parse_errors,
            "function_count": len(self.get_functions()),
            "class_count": len(self.get_classes()),
            "import_count": len(self.get_imports()),
            "functions": self.get_functions(),
            "classes": self.get_classes(),
            "imports": self.get_imports(),
            "complexity_hints": self.get_complexity_hints(),
            "unused_variables": self.detect_unused_variables(),
            "dead_code": self.detect_dead_code(),
        }
