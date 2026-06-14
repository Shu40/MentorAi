# backend/analysis/complexity_analyzer.py
"""
Radon-based cyclomatic complexity + Big-O estimation engine.
"""
import re
from loguru import logger

try:
    from radon.complexity import cc_visit, ComplexityVisitor
    from radon.metrics import mi_visit
    from radon.raw import analyze

    RADON_AVAILABLE = True
except ImportError:
    RADON_AVAILABLE = False
    logger.warning("Radon not available, using fallback complexity analysis.")

from backend.analysis.ast_analyzer import ASTAnalyzer


BIG_O_PATTERNS = [
    (r"nested.*loop|loop.*nested", "O(n²)", "Nested loops cause quadratic time growth."),
    (r"recursion|recursive", "O(log n) or O(n)", "Recursive calls depend on branching factor."),
    (r"sort|sorted|heapq", "O(n log n)", "Sorting algorithms are typically O(n log n)."),
    (r"binary.?search", "O(log n)", "Binary search halves the search space each step."),
    (r"dict\[|\.get\(|hash", "O(1)", "Dictionary/hash lookups are O(1) amortized."),
    (r"\.append\(|list\[", "O(1) amortized", "List append is O(1) amortized."),
    (r"in\s+list|list.*in", "O(n)", "Linear search through a list is O(n)."),
]


class ComplexityAnalyzer:
    def __init__(self, code: str, language: str = "python"):
        self.code = code
        self.language = language
        self.ast_analyzer = ASTAnalyzer(code) if language == "python" else None

    def _estimate_big_o_from_hints(self, hints: dict) -> tuple[str, str]:
        nested = hints.get("nested_loops", 0)
        has_recursion = hints.get("has_recursion", False)
        loops = hints.get("loop_count", 0)

        if nested > 0:
            if nested >= 2:
                return "O(n³)", "Three or more nested loops detected, causing cubic complexity."
            return "O(n²)", "Nested loops detected, causing quadratic time complexity."
        if has_recursion:
            return "O(log n) or O(n)", "Recursive calls found; complexity depends on recursion depth and branching."
        if loops > 0:
            return "O(n)", "Single loop iterates over input, causing linear time complexity."
        return "O(1)", "No loops or recursion found, suggesting constant time complexity."

    def _get_radon_complexity(self) -> list[dict]:
        if not RADON_AVAILABLE or self.language != "python":
            return []
        try:
            results = cc_visit(self.code)
            return [
                {
                    "name": r.name,
                    "complexity": r.complexity,
                    "rank": r.rank,
                    "line_start": r.lineno,
                    "line_end": getattr(r, "endline", r.lineno),
                }
                for r in results
            ]
        except Exception as e:
            logger.warning(f"Radon CC failed: {e}")
            return []

    def _get_space_complexity(self, hints: dict) -> tuple[str, str]:
        has_recursion = hints.get("has_recursion", False)
        func_count = hints.get("function_count", 0)

        if has_recursion:
            return "O(n)", "Recursive call stack can grow to O(n) depth in the worst case."
        if func_count > 5:
            return "O(n)", "Multiple function scopes may hold O(n) data collectively."
        return "O(1) to O(n)", "Space depends on data structures used; typically linear."

    def analyze(self) -> dict:
        hints = {}
        functions_info = []

        if self.ast_analyzer:
            hints = self.ast_analyzer.get_complexity_hints()
            functions = self.ast_analyzer.get_functions()
            radon_data = {r["name"]: r for r in self._get_radon_complexity()}

            for fn in functions:
                fn_name = fn["name"]
                rd = radon_data.get(fn_name, {})
                cc = rd.get("complexity", 1)
                if cc <= 5:
                    t_complexity = "O(1) or O(n)"
                elif cc <= 10:
                    t_complexity = "O(n) or O(n log n)"
                else:
                    t_complexity = "O(n²) or worse"

                functions_info.append(
                    {
                        "name": fn_name,
                        "time_complexity": t_complexity,
                        "space_complexity": "O(1) to O(n)",
                        "line_start": fn["line_start"],
                        "line_end": fn["line_end"],
                    }
                )

        time_notation, time_explanation = self._estimate_big_o_from_hints(hints)
        space_notation, space_explanation = self._get_space_complexity(hints)

        return {
            "time_complexity": {
                "notation": time_notation,
                "explanation": time_explanation,
                "best_case": "O(1)" if "O(1)" in time_notation else "O(log n)",
                "worst_case": time_notation,
                "average_case": time_notation,
            },
            "space_complexity": {
                "notation": space_notation,
                "explanation": space_explanation,
            },
            "functions": functions_info,
            "overall_assessment": (
                f"The code has {'nested loops' if hints.get('nested_loops') else 'linear or constant'} "
                f"time behavior with {hints.get('loop_count', 0)} loop(s) and "
                f"{'recursion present' if hints.get('has_recursion') else 'no recursion'}."
            ),
        }
