/**
 * Wrapper fetch centralisé.
 * - Toujours credentials: "include" pour transmettre le cookie httpOnly.
 * - Lance une ApiError typée avec un message lisible en cas d'échec HTTP.
 * - Supporte JSON et FormData (multipart upload).
 */

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
};

export const BASE_URL = process.env["NEXT_PUBLIC_API_URL"] ?? "http://localhost:5001";

async function extractErrorMessage(response: Response): Promise<string> {
  try {
    const text = await response.text();
    if (!text) return response.statusText || `Erreur HTTP ${response.status}`;
    try {
      const parsed = JSON.parse(text) as {
        message?: string;
        details?: Array<{ message: string }>;
      };
      if (parsed.details && parsed.details.length > 0) {
        return parsed.details.map((d) => d.message).join(" ");
      }
      if (parsed.message) return parsed.message;
    } catch {
      // pas du JSON
    }
    return text;
  } catch {
    return response.statusText || `Erreur HTTP ${response.status}`;
  }
}

export async function apiClient<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, headers, ...rest } = options;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  const requestHeaders: HeadersInit = isFormData
    ? { ...headers }
    : { "Content-Type": "application/json", ...headers };

  const requestBody: BodyInit | undefined = isFormData
    ? (body as FormData)
    : body !== undefined
      ? JSON.stringify(body)
      : undefined;

  const response = await fetch(`${BASE_URL}${path}`, {
    ...rest,
    credentials: "include",
    headers: requestHeaders,
    body: requestBody,
  });

  if (!response.ok) {
    const message = await extractErrorMessage(response);
    throw new ApiError(response.status, message);
  }

  // 204 No Content : on retourne undefined casté en T
  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

/**
 * Helper pour les Server Components Next.js :
 * transmet explicitement le cookie de session vers l'API backend.
 */
export async function serverApiFetch<T>(path: string, sessionCookie: string): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    cache: "no-store",
    headers: {
      Cookie: `session=${sessionCookie}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const message = await extractErrorMessage(response);
    throw new ApiError(response.status, message);
  }

  return response.json() as Promise<T>;
}
