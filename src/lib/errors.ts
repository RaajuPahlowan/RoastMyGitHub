export class GitHubError extends Error {
  constructor(public kind: "invalid" | "missing" | "rate-limit" | "configuration" | "unavailable", public status: number, message: string, public retryAfter?: number) {
    super(message); this.name = "GitHubError";
  }
}
