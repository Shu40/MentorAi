// shared/types.ts
// Shared contract between VS Code Extension and FastAPI backend

export interface CodeRequest {
  code: string;
  language: string;
  filename?: string;
  cursorLine?: number;
}

export interface ExplainCodeResponse {
  purpose: string;
  simpleExplanation: string;
  steps: StepItem[];
  inputs: string[];
  outputs: string[];
  language: string;
  fromCache: boolean;
}

export interface StepItem {
  index: number;
  title: string;
  description: string;
}

export interface ExplainErrorResponse {
  errors: ErrorItem[];
  fromCache: boolean;
}

export interface ErrorItem {
  errorType: string;
  rootCause: string;
  lineNumber: number | null;
  explanation: string;
  suggestedFix: string;
  codeSnippet?: string;
}

export interface SuggestFixResponse {
  originalCode: string;
  correctedCode: string;
  bestPractices: string[];
  saferAlternative?: string;
  explanation: string;
  fromCache: boolean;
}

export interface OptimizeCodeResponse {
  optimizedCode: string;
  performanceImprovements: string[];
  memoryImprovements: string[];
  redundantOperations: string[];
  beforeAfterComparison: BeforeAfter;
  fromCache: boolean;
}

export interface BeforeAfter {
  before: string;
  after: string;
  summary: string;
}

export interface FindBugsResponse {
  bugs: BugItem[];
  totalBugs: number;
  fromCache: boolean;
}

export interface BugItem {
  severity: "low" | "medium" | "high";
  type: string;
  description: string;
  lineNumber: number | null;
  suggestion: string;
  category:
    | "logic"
    | "common_mistake"
    | "dead_code"
    | "unused_variable"
    | "exception";
}

export interface ComplexityAnalysisResponse {
  timeComplexity: ComplexityItem;
  spaceComplexity: ComplexityItem;
  functions: FunctionComplexity[];
  overallAssessment: string;
  fromCache: boolean;
}

export interface ComplexityItem {
  notation: string;
  explanation: string;
  bestCase?: string;
  worstCase?: string;
  averageCase?: string;
}

export interface FunctionComplexity {
  name: string;
  timeComplexity: string;
  spaceComplexity: string;
  lineStart: number;
  lineEnd: number;
}

export interface GenerateDocsResponse {
  googleStyle: string;
  numpyStyle: string;
  markdownStyle: string;
  summary: string;
  fromCache: boolean;
}

export interface HindiExplainResponse {
  hindiExplanation: string;
  keyTerms: HindiTerm[];
  summary: string;
  fromCache: boolean;
}

export interface HindiTerm {
  term: string;
  hindiMeaning: string;
}

export interface InterviewQuestionsResponse {
  beginner: Question[];
  intermediate: Question[];
  advanced: Question[];
  language: string;
  fromCache: boolean;
}

export interface Question {
  question: string;
  hint: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  topic: string;
}

export interface ApiError {
  error: string;
  detail: string;
  code: number;
}

export type FeatureTab =
  | "analysis"
  | "errors"
  | "optimizations"
  | "documentation";
export type DocStyle = "google" | "numpy" | "markdown";
export type InterviewLevel = "beginner" | "intermediate" | "advanced";
export type Language =
  | "python"
  | "javascript"
  | "typescript"
  | "java"
  | "cpp"
  | "sql";
