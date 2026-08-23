import axios, {
  AxiosError,
  InternalAxiosRequestConfig,
} from "axios";

// In the browser, hit the same-origin `/api` proxy (see next.config.ts rewrites)
// so requests aren't blocked by CORS. On the server, call the backend directly.
const baseURL =
  typeof window === "undefined" ? process.env.NEXT_PUBLIC_API_URL : "/api";

const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Endpoints where a 401 is expected (bad creds, no refresh cookie) and must NOT
// trigger a refresh — prevents loops and spurious refresh calls on failed login.
const AUTH_PATHS = [
  "/v1/auth/login",
  "/v1/auth/register",
  "/v1/auth/refresh",
  "/v1/auth/password",
];

// Single-flight: concurrent 401s share one in-flight refresh.
let refreshPromise: Promise<string | null> | null = null;

// Exchange the httpOnly refresh cookie for a new access token. Goes through the
// same `api` instance (same-origin, so the cookie is sent automatically); the
// AUTH_PATHS guard below stops the refresh call itself from recursing.
async function refreshAccessToken(): Promise<string | null> {
  try {
    const res = await api.post<{ data?: { access_token?: string } }>(
      "/v1/auth/refresh",
    );
    const token = res.data?.data?.access_token ?? null;
    if (token) localStorage.setItem("token", token);
    return token;
  } catch {
    return null;
  }
}

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;
    const url = original?.url ?? "";

    const shouldRefresh =
      typeof window !== "undefined" &&
      error.response?.status === 401 &&
      !!original &&
      !original._retry &&
      !AUTH_PATHS.some((p) => url.includes(p));

    if (shouldRefresh && original) {
      original._retry = true;
      const newToken = await (refreshPromise ??= refreshAccessToken().finally(
        () => {
          refreshPromise = null;
        },
      ));

      if (newToken) {
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      }

      // Refresh failed — the session is over.
      localStorage.removeItem("token");
    }

    return Promise.reject(error);
  },
);

export default api;
