# backend/ai/fallback.py
"""
Offline fallback engine using pure static analysis.
Used when Gemini API is unavailable.
"""
from backend.analysis.ast_analyzer import ASTAnalyzer
from backend.analysis.complexity_analyzer import ComplexityAnalyzer
from backend.analysis.bug_finder import BugFinder
from backend.analysis.doc_generator import DocGenerator
from loguru import logger


def fallback_explain_code(code: str, language: str) -> dict:
    analyzer = ASTAnalyzer(code)
    summary = analyzer.summary()
    functions = summary.get("functions", [])
    classes = summary.get("classes", [])
    imports = summary.get("imports", [])

    steps = []
    if imports:
        steps.append({"index": 1, "title": "Import Dependencies", "description": f"Imports: {', '.join(i['module'] for i in imports[:5])}"})
    for i, fn in enumerate(functions[:5]):
        steps.append({
            "index": len(steps) + 1,
            "title": f"Function: {fn['name']}",
            "description": fn.get("docstring") or f"Defines function '{fn['name']}' with args: {', '.join(fn['args'])}",
        })

    return {
        "purpose": f"Code containing {len(functions)} function(s) and {len(classes)} class(es) in {language}.",
        "simple_explanation": f"This {language} code defines {len(functions)} function(s): {', '.join(f['name'] for f in functions[:3])}.",
        "steps": steps or [{"index": 1, "title": "Code Block", "description": "Single code block without named functions."}],
        "inputs": [f"{arg}" for fn in functions[:2] for arg in fn.get("args", []) if arg not in ("self", "cls")],
        "outputs": ["Return value depends on function implementation."],
        "language": language,
    }


def fallback_explain_error(code: str, language: str) -> dict:
    analyzer = ASTAnalyzer(code)
    errors = analyzer.parse_errors
    if not errors:
        return {"errors": []}
    return {"errors": errors}


def fallback_suggest_fix(code: str, language: str) -> dict:
    return {
        "original_code": code,
        "corrected_code": code,
        "best_practices": [
            "Add type hints to function signatures.",
            "Write docstrings for all public functions.",
            "Handle exceptions explicitly.",
            "Use meaningful variable names.",
        ],
        "safer_alternative": None,
        "explanation": "Offline mode: Gemini API unavailable. Static analysis only — enable Gemini for AI-powered fixes.",
    }


def fallback_optimize(code: str, language: str) -> dict:
    return {
        "optimized_code": code,
        "performance_improvements": ["Enable Gemini API for AI-powered optimization suggestions."],
        "memory_improvements": ["Use generators instead of lists for large datasets."],
        "redundant_operations": [],
        "before_after_comparison": {
            "before": "Original code",
            "after": "No changes in offline mode",
            "summary": "Offline mode: Gemini API unavailable.",
        },
    }


def fallback_find_bugs(code: str, language: str) -> dict:
    finder = BugFinder(code, language)
    return finder.find_bugs()


def fallback_complexity(code: str, language: str) -> dict:
    analyzer = ComplexityAnalyzer(code, language)
    return analyzer.analyze()


def fallback_generate_docs(code: str, language: str) -> dict:
    generator = DocGenerator(code, language)
    return generator.generate()


def fallback_hindi_explain(code: str, language: str) -> dict:
    analyzer = ASTAnalyzer(code)
    functions = analyzer.get_functions()
    fn_names = [f["name"] for f in functions[:5]]
    return {
        "hindi_explanation": (
            f"यह {language} कोड है जिसमें {len(functions)} फ़ंक्शन हैं: {', '.join(fn_names) or 'कोई नहीं'}। "
            "पूर्ण हिंदी व्याख्या के लिए Gemini API key सेट करें।"
        ),
        "key_terms": [
            {"term": "function", "hindi_meaning": "फ़ंक्शन - एक कार्य करने वाला ब्लॉक"},
            {"term": "variable", "hindi_meaning": "चर - एक नाम जिसमें मान संग्रहीत होता है"},
        ],
        "summary": f"Offline mode में {language} code का basic विश्लेषण।",
    }


def fallback_interview_questions(code: str, language: str) -> dict:
    analyzer = ASTAnalyzer(code)
    functions = analyzer.get_functions()
    fn_name = functions[0]["name"] if functions else "this code"

    return {
        "beginner": [
            {"question": f"What does the `{fn_name}` function do?", "hint": "Look at the function body.", "difficulty": "beginner", "topic": "Understanding"},
            {"question": "What are the inputs and outputs?", "hint": "Check the function signature.", "difficulty": "beginner", "topic": "I/O"},
            {"question": "What language is this code written in?", "hint": f"It's {language}.", "difficulty": "beginner", "topic": "Language Basics"},
        ],
        "intermediate": [
            {"question": "What is the time complexity of this code?", "hint": "Count the loops.", "difficulty": "intermediate", "topic": "Complexity"},
            {"question": "How would you handle edge cases?", "hint": "Think about empty inputs, None values.", "difficulty": "intermediate", "topic": "Edge Cases"},
            {"question": "How could this code be optimized?", "hint": "Look for redundant operations.", "difficulty": "intermediate", "topic": "Optimization"},
        ],
        "advanced": [
            {"question": "How would you make this code thread-safe?", "hint": "Think about locks and synchronization.", "difficulty": "advanced", "topic": "Concurrency"},
            {"question": "How would you test this function with pytest?", "hint": "Write unit tests for happy path and edge cases.", "difficulty": "advanced", "topic": "Testing"},
            {"question": "How would you extend this for large-scale datasets?", "hint": "Consider generators, async, or distributed processing.", "difficulty": "advanced", "topic": "Scalability"},
        ],
        "language": language,
    }
