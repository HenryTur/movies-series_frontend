const BASE_URL: string = import.meta.env.VITE_API_URL ?? "";
const TOKEN_KEY = "kinokaari.token";

export const tokenStore = {
  get(): string | null {
    try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
  },
  set(token: string) {
    try { localStorage.setItem(TOKEN_KEY, token); } catch { /* ei tallennusta */ }
  },
  clear() {
    try { localStorage.removeItem(TOKEN_KEY); } catch { /* ei tallennusta */ }
  },
};

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

let unauthorizedHandler: (() => void) | null = null;
export function onUnauthorized(handler: (() => void) | null) {
  unauthorizedHandler = handler;
}

const defaultMessages: Record<number, string> = {
  400: "Tarkista lomakkeen tiedot ja yritä uudelleen.",
  401: "Istunto vanheni, kirjaudu uudelleen.",
  403: "Sinulla ei ole oikeutta tähän toimintoon.",
  404: "Hakemaasi ei löytynyt.",
  409: "Toiminto on ristiriidassa olemassa olevan tiedon kanssa.",
  422: "Toimintoa ei voi tehdä nykyisillä tiedoilla.",
};

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
}

function messageFromProblem(status: number, problem: any): string {
  if (typeof problem?.detail === "string") return problem.detail;

  // Automaattinen validointivirhe (400): { errors: { Kenttä: ["viesti"] } }
  const errors = problem?.errors;
  if (errors && typeof errors === "object") {
    const first = Object.values(errors).flat()[0];
    if (typeof first === "string") return first;
  }

  return defaultMessages[status] ?? "Tapahtui odottamaton virhe. Yritä uudelleen.";
}

export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {};
  const hasBody = options.body !== undefined;
  if (hasBody) headers["Content-Type"] = "application/json";

  const token = tokenStore.get();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(BASE_URL + path, {
      method: options.method ?? "GET",
      headers,
      body: hasBody ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Palvelimeen ei saatu yhteyttä. Yritä myöhemmin uudelleen.");
  }

  if (response.ok) {
    if (response.status === 204) return undefined as T;
    return (await response.json()) as T;
  }

  let problem: unknown = null;
  try { problem = await response.json(); } catch { /* ei vastausrunkoa */ }

  // 401 tokenin kanssa = istunto vanhentunut. Väärä salasana kirjautumisessa ei laukaise tätä.
  if (response.status === 401 && token) unauthorizedHandler?.();

  throw new ApiError(response.status, messageFromProblem(response.status, problem));
}

export function errorMessage(err: unknown): string {
  return err instanceof ApiError ? err.message : "Tapahtui odottamaton virhe. Yritä uudelleen.";
}