# backend/analysis/doc_generator.py
"""
Generates Google, NumPy, and Markdown documentation
from AST-parsed function/class signatures.
"""
from backend.analysis.ast_analyzer import ASTAnalyzer
from loguru import logger


class DocGenerator:
    def __init__(self, code: str, language: str = "python"):
        self.code = code
        self.language = language
        self.ast_analyzer = ASTAnalyzer(code) if language == "python" else None

    def _google_style(self, fn: dict) -> str:
        name = fn["name"]
        args = fn["args"]
        returns = fn.get("returns", "")
        docstring = fn.get("docstring", "")

        lines = [f'def {name}({", ".join(args)}):']
        lines.append('    """')
        lines.append(f'    {docstring or "TODO: Add description."}')
        lines.append("")
        if args:
            lines.append("    Args:")
            for arg in args:
                if arg != "self" and arg != "cls":
                    lines.append(f"        {arg}: Description of {arg}.")
        if returns:
            lines.append("")
            lines.append("    Returns:")
            lines.append(f"        {returns}: Description of return value.")
        lines.append("")
        lines.append("    Raises:")
        lines.append("        ValueError: If input is invalid.")
        lines.append('    """')
        lines.append("    ...")
        return "\n".join(lines)

    def _numpy_style(self, fn: dict) -> str:
        name = fn["name"]
        args = fn["args"]
        returns = fn.get("returns", "")
        docstring = fn.get("docstring", "")

        lines = [f'def {name}({", ".join(args)}):']
        lines.append('    """')
        lines.append(f'    {docstring or "TODO: Add description."}')
        lines.append("")
        if args:
            lines.append("    Parameters")
            lines.append("    ----------")
            for arg in args:
                if arg != "self" and arg != "cls":
                    lines.append(f"    {arg} : type")
                    lines.append(f"        Description of {arg}.")
        if returns:
            lines.append("")
            lines.append("    Returns")
            lines.append("    -------")
            lines.append(f"    {returns}")
            lines.append("        Description of return value.")
        lines.append("")
        lines.append("    Raises")
        lines.append("    ------")
        lines.append("    ValueError")
        lines.append("        If input is invalid.")
        lines.append('    """')
        lines.append("    ...")
        return "\n".join(lines)

    def _markdown_style(self, fn: dict) -> str:
        name = fn["name"]
        args = fn["args"]
        returns = fn.get("returns", "Any")
        docstring = fn.get("docstring", "")

        lines = [f"## `{name}`"]
        lines.append("")
        lines.append(docstring or "_No description available._")
        lines.append("")
        lines.append("### Signature")
        lines.append("")
        lines.append(f"```python")
        lines.append(f"def {name}({', '.join(args)}) -> {returns or 'Any'}:")
        lines.append(f"    ...")
        lines.append("```")
        if args:
            lines.append("")
            lines.append("### Parameters")
            lines.append("")
            lines.append("| Parameter | Type | Description |")
            lines.append("|-----------|------|-------------|")
            for arg in args:
                if arg not in ("self", "cls"):
                    lines.append(f"| `{arg}` | `Any` | Description of `{arg}` |")
        if returns:
            lines.append("")
            lines.append("### Returns")
            lines.append("")
            lines.append(f"- **Type**: `{returns}`")
            lines.append(f"- **Description**: Description of return value.")
        lines.append("")
        lines.append("### Raises")
        lines.append("")
        lines.append("- `ValueError`: If input is invalid.")
        return "\n".join(lines)

    def generate(self) -> dict:
        google_parts = []
        numpy_parts = []
        markdown_parts = []
        summary_parts = []

        if self.ast_analyzer:
            functions = self.ast_analyzer.get_functions()
            classes = self.ast_analyzer.get_classes()

            for fn in functions:
                google_parts.append(self._google_style(fn))
                numpy_parts.append(self._numpy_style(fn))
                markdown_parts.append(self._markdown_style(fn))
                summary_parts.append(f"Function `{fn['name']}` with {len(fn['args'])} parameter(s).")

            for cls in classes:
                markdown_parts.append(f"## Class `{cls['name']}`\n\n{cls.get('docstring', '_No description._')}")
                summary_parts.append(f"Class `{cls['name']}` with methods: {', '.join(cls.get('methods', []))}.")

        if not google_parts:
            placeholder = "# No documentable functions or classes found."
            return {
                "google_style": placeholder,
                "numpy_style": placeholder,
                "markdown_style": placeholder,
                "summary": "No functions or classes detected for documentation.",
            }

        return {
            "google_style": "\n\n".join(google_parts),
            "numpy_style": "\n\n".join(numpy_parts),
            "markdown_style": "\n\n".join(markdown_parts),
            "summary": " ".join(summary_parts),
        }
