// extension/src/api/backendClient.ts
import * as vscode from "vscode";
import axios, { AxiosInstance, AxiosError } from "axios";

export class BackendClient {
  private client: AxiosInstance;
  private baseUrl: string;

  constructor() {
    this.baseUrl = this.getBaseUrl();
    this.client = this.createClient();
  }

  private getBaseUrl(): string {
    // The production backend URL is hardcoded so users don't need to configure it
    return "https://api.bitmeex.com";
  }

  private getTimeout(): number {
    const config = vscode.workspace.getConfiguration("bitmeex");
    return config.get<number>("timeoutMs", 30000);
  }

  private createClient(): AxiosInstance {
    return axios.create({
      baseURL: this.baseUrl,
      timeout: this.getTimeout(),
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "Bitmeex-AI-Extension/1.0.0",
      },
    });
  }

  private handleError(error: unknown): never {
    if (axios.isAxiosError(error)) {
      const axErr = error as AxiosError<{ detail: string; error: string }>;
      if (axErr.code === "ECONNREFUSED" || axErr.code === "ERR_NETWORK") {
        throw new Error(
          "Cannot connect to Bitmeex Mentor backend. Please check your network connection or verify the backend URL in settings."
        );
      }
      const msg = axErr.response?.data?.detail || axErr.response?.data?.error || axErr.message;
      throw new Error(`Backend error: ${msg}`);
    }
    throw error;
  }

  async post<TReq, TRes>(endpoint: string, data: TReq): Promise<TRes> {
    // Refresh URL from config each call (user may change it)
    this.client.defaults.baseURL = this.getBaseUrl();
    this.client.defaults.timeout = this.getTimeout();

    try {
      const response = await this.client.post<TRes>(endpoint, data);
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async health(): Promise<{ status: string; ai_available: boolean }> {
    try {
      const response = await this.client.get("/health");
      return response.data;
    } catch {
      throw new Error("Backend is not reachable.");
    }
  }

  async explainCode(code: string, language: string) {
    return this.post("/api/explain/code", { code, language });
  }

  async explainError(code: string, language: string) {
    return this.post("/api/explain/error", { code, language });
  }

  async suggestFix(code: string, language: string) {
    return this.post("/api/fix", { code, language });
  }

  async optimizeCode(code: string, language: string) {
    return this.post("/api/optimize", { code, language });
  }

  async findBugs(code: string, language: string) {
    return this.post("/api/bugs", { code, language });
  }

  async complexityAnalysis(code: string, language: string) {
    return this.post("/api/complexity", { code, language });
  }

  async generateDocs(code: string, language: string, style: string = "google") {
    return this.post("/api/docs", { code, language, style });
  }

  async hindiExplain(code: string, language: string) {
    return this.post("/api/hindi", { code, language });
  }

  async interviewQuestions(code: string, language: string) {
    return this.post("/api/interview", { code, language });
  }
}

export const backendClient = new BackendClient();
