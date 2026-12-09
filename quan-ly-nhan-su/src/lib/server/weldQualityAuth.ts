import "server-only";

export class QualityApiError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

const MOCK_ACTOR = "demo@local";

function guardWrite(request: Request, allowForm = false) {
  if (request.method === "GET") return;
  const origin = request.headers.get("origin");
  if ((origin && origin !== new URL(request.url).origin) || request.headers.get("sec-fetch-site") === "cross-site") {
    throw new QualityApiError("Cross-origin requests are not allowed in demo mode.", 403);
  }
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.startsWith("application/json") && !(allowForm && contentType.startsWith("multipart/form-data"))) {
    throw new QualityApiError("Request must use JSON.", 415);
  }
}

/** Demo mode has no login; API writes are handled by the in-memory mock client. */
export function requireWeldQualityAuth(request: Request, allowForm = false): string {
  guardWrite(request, allowForm);
  return MOCK_ACTOR;
}

export async function authenticateWeldQualityLimited(request: Request, allowForm = false) {
  guardWrite(request, allowForm);
  return { email: MOCK_ACTOR, limited: false };
}

export async function authenticateWeldQuality(request: Request, allowForm = false) {
  guardWrite(request, allowForm);
  return MOCK_ACTOR;
}
