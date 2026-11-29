/** Response of `GET /v1/health`. `queue` is added with the job queue (roadmap step 9). */
export interface HealthResponse {
  ok: boolean;
  version: string;
  queue?: { waiting: number; active: number };
}
