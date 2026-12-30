// A small client for the Automatio API: https://automatio.ai/api-docs
const BASE_URL = "https://automatio.ai/api/v1";

export type Task = {
  jobId: string;
  status: "running" | "awaiting_input" | "completed" | "failed" | "cancelled";
  result?: string | null;
  creditsSpent?: number;
};

export class AutomatioError extends Error {
  readonly status: number | undefined;
  constructor(message: string, status?: number) {
    super(message);
    this.name = "AutomatioError";
    this.status = status;
  }
}

export const automatio = (apiKey: string, fetcher: typeof fetch = fetch) => {
  const call = async <T>(path: string, body?: unknown): Promise<T> => {
    let response: Response;
    try {
      response = await fetcher(BASE_URL + path, {
        method: body ? "POST" : "GET",
        headers: {
          authorization: `Bearer ${apiKey}`,
          accept: "application/json",
          ...(body ? { "content-type": "application/json" } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
        signal: AbortSignal.timeout(30_000),
      });
    } catch {
      throw new AutomatioError("Could not reach Automatio.");
    }
    const answer = (await response.json().catch(() => null)) as Record<string, any> | null;
    if (!response.ok || !answer) {
      const said = typeof answer?.error === "string" ? answer.error : "The call was refused.";
      const fix = typeof answer?.remedy?.action === "string" ? ` ${answer.remedy.action}` : "";
      throw new AutomatioError(`Automatio (${response.status}): ${said}${fix}`, response.status);
    }
    return answer as T;
  };

  return {
    me: () => call<Record<string, unknown>>("/me"),
    /** The same idempotencyKey returns the same task and never starts a second one. */
    start: (goal: string, idempotencyKey: string) =>
      call<{ jobId: string }>("/agent", { goal, idempotencyKey }),
    get: (jobId: string) => call<Task>(`/agent/${encodeURIComponent(jobId)}`),
  };
};
