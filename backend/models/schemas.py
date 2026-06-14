# backend/models/schemas.py
from pydantic import BaseModel, Field
from typing import Optional, List
from enum import Enum


class LanguageEnum(str, Enum):
    python = "python"
    javascript = "javascript"
    typescript = "typescript"
    java = "java"
    cpp = "cpp"
    sql = "sql"
    auto = "auto"


class DocStyleEnum(str, Enum):
    google = "google"
    numpy = "numpy"
    markdown = "markdown"


class SeverityEnum(str, Enum):
    low = "low"
    medium = "medium"
    high = "high"


class CodeRequest(BaseModel):
    code: str = Field(..., min_length=1, max_length=500_000)
    language: LanguageEnum = LanguageEnum.python
    filename: Optional[str] = None
    cursor_line: Optional[int] = None


class StepItem(BaseModel):
    index: int
    title: str
    description: str


class ExplainCodeResponse(BaseModel):
    purpose: str
    simple_explanation: str
    steps: List[StepItem]
    inputs: List[str]
    outputs: List[str]
    language: str
    from_cache: bool = False


class ErrorItem(BaseModel):
    error_type: str
    root_cause: str
    line_number: Optional[int] = None
    explanation: str
    suggested_fix: str
    code_snippet: Optional[str] = None


class ExplainErrorResponse(BaseModel):
    errors: List[ErrorItem]
    from_cache: bool = False


class SuggestFixResponse(BaseModel):
    original_code: str
    corrected_code: str
    best_practices: List[str]
    safer_alternative: Optional[str] = None
    explanation: str
    from_cache: bool = False


class BeforeAfter(BaseModel):
    before: str
    after: str
    summary: str


class OptimizeCodeResponse(BaseModel):
    optimized_code: str
    performance_improvements: List[str]
    memory_improvements: List[str]
    redundant_operations: List[str]
    before_after_comparison: BeforeAfter
    from_cache: bool = False


class BugItem(BaseModel):
    severity: SeverityEnum
    type: str
    description: str
    line_number: Optional[int] = None
    suggestion: str
    category: str


class FindBugsResponse(BaseModel):
    bugs: List[BugItem]
    total_bugs: int
    from_cache: bool = False


class ComplexityItem(BaseModel):
    notation: str
    explanation: str
    best_case: Optional[str] = None
    worst_case: Optional[str] = None
    average_case: Optional[str] = None


class FunctionComplexity(BaseModel):
    name: str
    time_complexity: str
    space_complexity: str
    line_start: int
    line_end: int


class ComplexityAnalysisResponse(BaseModel):
    time_complexity: ComplexityItem
    space_complexity: ComplexityItem
    functions: List[FunctionComplexity]
    overall_assessment: str
    from_cache: bool = False


class GenerateDocsRequest(BaseModel):
    code: str = Field(..., min_length=1, max_length=500_000)
    language: LanguageEnum = LanguageEnum.python
    style: DocStyleEnum = DocStyleEnum.google
    filename: Optional[str] = None


class GenerateDocsResponse(BaseModel):
    google_style: str
    numpy_style: str
    markdown_style: str
    summary: str
    from_cache: bool = False


class HindiExplainResponse(BaseModel):
    hindi_explanation: str
    key_terms: List[dict]
    summary: str
    from_cache: bool = False


class InterviewQuestionsRequest(BaseModel):
    code: str = Field(..., min_length=1, max_length=500_000)
    language: LanguageEnum = LanguageEnum.python
    filename: Optional[str] = None


class Question(BaseModel):
    question: str
    hint: str
    difficulty: str
    topic: str


class InterviewQuestionsResponse(BaseModel):
    beginner: List[Question]
    intermediate: List[Question]
    advanced: List[Question]
    language: str
    from_cache: bool = False


class HealthResponse(BaseModel):
    status: str
    version: str
    cache_stats: dict
    ai_available: bool


class ErrorResponse(BaseModel):
    error: str
    detail: str
    code: int
