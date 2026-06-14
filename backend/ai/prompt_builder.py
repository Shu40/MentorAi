# backend/ai/prompt_builder.py
"""
Centralized prompt engineering for all Bitmeex Mentor features.
Prompts are structured to return valid JSON for reliable parsing.
"""


def explain_code_prompt(code: str, language: str) -> str:
    return f"""You are Bitmeex Mentor, an expert code educator. Analyze the following {language} code (which may be a single file or a full project workspace) and return a JSON response.

CODE:
```{language}
{code}
```

Return ONLY this JSON structure (no extra text):
{{
  "purpose": "One sentence describing what this code/project does",
  "simple_explanation": "A plain English explanation for a beginner",
  "steps": [
    {{"index": 1, "title": "Step/File 1", "description": "Detailed line-by-line or file-by-file description"}},
    {{"index": 2, "title": "Step/File 2", "description": "Detailed line-by-line or file-by-file description"}}
  ],
  "inputs": ["input1 description", "input2 description"],
  "outputs": ["output1 description"]
}}"""


def explain_error_prompt(code: str, language: str) -> str:
    return f"""You are Bitmeex Mentor. Analyze this {language} code for ALL potential errors (syntax, runtime, logic).

CODE:
```{language}
{code}
```

Return ONLY this JSON structure:
{{
  "errors": [
    {{
      "error_type": "NameError",
      "root_cause": "Variable used before definition",
      "line_number": 5,
      "explanation": "Detailed explanation of the error",
      "suggested_fix": "Corrected code snippet",
      "code_snippet": "the problematic line"
    }}
  ]
}}

If no errors found, return {{"errors": []}}"""


def suggest_fix_prompt(code: str, language: str) -> str:
    return f"""You are Bitmeex Mentor. Fix all issues in this {language} code and follow best practices.

ORIGINAL CODE:
```{language}
{code}
```

Return ONLY this JSON structure:
{{
  "corrected_code": "the fully corrected code",
  "best_practices": ["practice 1", "practice 2", "practice 3"],
  "safer_alternative": "optional safer implementation if applicable",
  "explanation": "What was wrong and what you fixed"
}}"""


def optimize_code_prompt(code: str, language: str) -> str:
    return f"""You are Bitmeex Mentor. Optimize this {language} code for performance, memory, and readability.

ORIGINAL CODE:
```{language}
{code}
```

Return ONLY this JSON structure:
{{
  "optimized_code": "the fully optimized code",
  "performance_improvements": ["improvement 1", "improvement 2"],
  "memory_improvements": ["memory improvement 1"],
  "redundant_operations": ["redundant operation found"],
  "before_after_comparison": {{
    "before": "summary of original approach",
    "after": "summary of optimized approach",
    "summary": "Overall optimization summary"
  }}
}}"""


def find_bugs_prompt(code: str, language: str) -> str:
    return f"""You are Bitmeex Mentor. Find ALL bugs in this {language} code including logic bugs, common mistakes, dead code, unused variables, and potential exceptions.

CODE:
```{language}
{code}
```

Return ONLY this JSON structure:
{{
  "bugs": [
    {{
      "severity": "high|medium|low",
      "type": "BugType",
      "description": "Clear description of the bug",
      "line_number": 10,
      "suggestion": "How to fix it",
      "category": "logic|common_mistake|dead_code|unused_variable|exception"
    }}
  ]
}}

If no bugs, return {{"bugs": []}}"""


def complexity_prompt(code: str, language: str) -> str:
    return f"""You are Bitmeex Mentor. Perform a Big-O complexity analysis of this {language} code.

CODE:
```{language}
{code}
```

Return ONLY this JSON structure:
{{
  "time_complexity": {{
    "notation": "O(n)",
    "explanation": "Why this is O(n)",
    "best_case": "O(1)",
    "worst_case": "O(n)",
    "average_case": "O(n)"
  }},
  "space_complexity": {{
    "notation": "O(1)",
    "explanation": "Why this is O(1)"
  }},
  "functions": [
    {{
      "name": "function_name",
      "time_complexity": "O(n)",
      "space_complexity": "O(1)",
      "line_start": 1,
      "line_end": 10
    }}
  ],
  "overall_assessment": "Summary of complexity analysis"
}}"""


def generate_docs_prompt(code: str, language: str) -> str:
    return f"""You are Bitmeex Mentor. Generate complete documentation for this {language} code in all three styles.

CODE:
```{language}
{code}
```

Return ONLY this JSON structure:
{{
  "google_style": "Complete Google-style docstring documentation",
  "numpy_style": "Complete NumPy-style docstring documentation",
  "markdown_style": "Complete Markdown documentation with ## headers, tables, code examples",
  "summary": "One sentence summary of what is documented"
}}"""


def hindi_explain_prompt(code: str, language: str) -> str:
    return f"""Aap Bitmeex Mentor hain. Is {language} code ko Hindi mein samjhayein.

CODE:
```{language}
{code}
```

Sirf yeh JSON structure return karein:
{{
  "hindi_explanation": "Poora Hindi mein explanation (Devanagari script mein)",
  "key_terms": [
    {{"term": "variable", "hindi_meaning": "चर (Char) - ek naam jisme value store hoti hai"}},
    {{"term": "function", "hindi_meaning": "फ़ंक्शन - ek kaam karne wala block"}}
  ],
  "summary": "Ek line mein Hindi mein summary"
}}"""


def interview_questions_prompt(code: str, language: str) -> str:
    return f"""You are Bitmeex Mentor. Generate exactly 20 interview questions based on this {language} code context (which may be a full project workspace).
Provide exactly 7 beginner, 7 intermediate, and 6 advanced questions.

CODE:
```{language}
{code}
```

Return ONLY this JSON structure:
{{
  "beginner": [
    {{"question": "Question text", "hint": "Helpful hint", "difficulty": "beginner", "topic": "Topic area"}},
    {{"question": "Question text", "hint": "Helpful hint", "difficulty": "beginner", "topic": "Topic area"}}
  ],
  "intermediate": [
    {{"question": "Question text", "hint": "Helpful hint", "difficulty": "intermediate", "topic": "Topic area"}},
    {{"question": "Question text", "hint": "Helpful hint", "difficulty": "intermediate", "topic": "Topic area"}}
  ],
  "advanced": [
    {{"question": "Question text", "hint": "Helpful hint", "difficulty": "advanced", "topic": "Topic area"}},
    {{"question": "Question text", "hint": "Helpful hint", "difficulty": "advanced", "topic": "Topic area"}}
  ]
}}"""
