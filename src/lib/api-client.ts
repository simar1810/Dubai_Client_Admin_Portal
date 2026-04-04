import axios, {
  AxiosError,
  isAxiosError,
  type AxiosRequestHeaders,
  type AxiosRequestTransformer,
  type InternalAxiosRequestConfig,
} from "axios";
import { useAuthStore } from "@/stores/auth-store";
import { useTenantStore } from "@/stores/tenant-store";
import type { ApiResponse } from "@/types/api";

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const { accessToken } = useAuthStore.getState();
  const { tenantId } = useTenantStore.getState();

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  if (tenantId) {
    config.headers["X-Tenant-Id"] = tenantId;
  }
  return config;
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token!);
  });
  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token: string) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              resolve(apiClient(originalRequest));
            },
            reject,
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const { refreshToken } = useAuthStore.getState();
        if (!refreshToken) throw new Error("No refresh token");

        const base =
          apiClient.defaults.baseURL ?? process.env.NEXT_PUBLIC_API_URL ?? "";
        const refreshUrl = `${String(base).replace(/\/$/, "")}/api/v1/auth/refresh`;
        const { data } = await axios.post(refreshUrl, { refreshToken });
        // const { data } = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/refresh`, { refreshToken });
        const newAccess = data.data.accessToken;
        const newRefresh = data.data.refreshToken;
        useAuthStore.getState().setTokens(newAccess, newRefresh);

        processQueue(null, newAccess);
        originalRequest.headers.Authorization = `Bearer ${newAccess}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        useAuthStore.getState().logout();
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);


export const multipartAxiosConfig: Pick<
  InternalAxiosRequestConfig,
  "transformRequest"
> = {
  transformRequest: [
    ((data: unknown, headers?: AxiosRequestHeaders) => {
      if (typeof FormData !== "undefined" && data instanceof FormData) {
        if (headers && typeof headers.delete === "function") {
          headers.delete("Content-Type");
        } else if (headers && typeof headers === "object") {
          delete (headers as Record<string, unknown>)["Content-Type"];
        }
      }
      return data;
    }) as AxiosRequestTransformer,
  ],
};

export async function api<T>(
  promise: Promise<{ data: ApiResponse<T> }>
): Promise<T> {
  const { data: envelope } = await promise;
  if (envelope.status_code >= 400) {
    throw new Error(envelope.message || "API Error");
  }
  return envelope.data;
}

/** Prefer server `message` from JSON body; fall back to Error.message or a generic string. */
export function getApiErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const data = error.response?.data;
    if (
      data &&
      typeof data === "object" &&
      "message" in data &&
      typeof (data as ApiResponse).message === "string" &&
      (data as ApiResponse).message
    ) {
      return (data as ApiResponse).message;
    }
  }
  if (error instanceof Error && error.message) return error.message;
  return "Something went wrong";
}

export default apiClient;
