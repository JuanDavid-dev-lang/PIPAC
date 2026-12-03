export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");

const REQUEST_TIMEOUT_MS = 12_000;

export class ApiError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function withTimeout(signal?: AbortSignal): AbortSignal {
  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  return signal ? AbortSignal.any([signal, timeout]) : timeout;
}

async function parseError(response: Response): Promise<ApiError> {
  let detail = `La API respondió con estado ${response.status}.`;
  try {
    const payload = await response.json();
    if (typeof payload?.detail === "string") detail = payload.detail;
  } catch {
    // Cuerpo no JSON: se conserva el mensaje genérico con el código de estado.
  }
  return new ApiError(detail, response.status);
}

export async function apiGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { signal: withTimeout(signal) });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError("No hay conexión con la API de PIPAC.");
  }
  if (!response.ok) throw await parseError(response);
  return (await response.json()) as T;
}

export async function apiPost<TResponse, TBody>(path: string, body: TBody): Promise<TResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: withTimeout(),
    });
  } catch {
    throw new ApiError("No hay conexión con la API de PIPAC.");
  }
  if (!response.ok) throw await parseError(response);
  return (await response.json()) as TResponse;
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof DOMException && error.name === "TimeoutError") {
    return "La API tardó demasiado en responder.";
  }
  return "Ocurrió un error inesperado al consultar la API.";
}
