import { env } from "@/core/config/env";
import type { ApiResult, PaginationResponse, ODataParams } from "@/shared/types/common";

// Type guard for API response
function isApiResponse(data: unknown): data is {
  isSuccess?: boolean;
  data?: unknown;
  message?: string;
  statusCode?: string;
} {
  return typeof data === 'object' && data !== null;
}

interface RequestOptions extends RequestInit {
  timeout?: number;
  retries?: number;
}

export interface PaginationParams {
  pageNumber?: number;
  pageSize?: number;
  searchTerm?: string;
  sortBy?: string;
  isAscending?: boolean;
  [key: string]: string | number | boolean | undefined;
}

class ApiClient {
  private token: string | null = null;
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;

    // Load token from localStorage if available
    if (typeof window !== "undefined") {
      this.token = localStorage.getItem("auth_token");
    }
  }

  // Token management
  setToken(token: string): void {
    this.token = token;
    if (typeof window !== "undefined") {
      localStorage.setItem("auth_token", token);
    }
  }

  clearToken(): void {
    this.token = null;
    if (typeof window !== "undefined") {
      localStorage.removeItem("auth_token");
    }
  }

  getToken(): string | null {
    return this.token;
  }

  // Header with token management
  private getHeaders() {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    return headers;
  }

  // Core request method with error handling
  private async request<T>(
    endpoint: string,
    options: RequestOptions = {}
  ): Promise<ApiResult<T>> {
    const { timeout = 30000, retries = 1, ...fetchOptions } = options;
    const url = `${this.baseURL}${endpoint}`;

    // Debug log for URL construction
    if (env.IS_DEVELOPMENT) {
      console.log('🔗 API Request:', { baseURL: this.baseURL, endpoint, finalURL: url });
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        ...fetchOptions,
        headers: {
          ...this.getHeaders(),
          ...fetchOptions.headers,
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // Parse response
      let responseData: unknown;
      const contentType = response.headers.get("content-type");

      if (contentType && contentType.includes("application/json")) {
        responseData = await response.json();
      } else {
        responseData = { message: await response.text() };
      }

      // Handle token expiration
      if (response.status === 401 && this.token) {
        this.clearToken();
        // Redirect to login or dispatch logout event
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("auth:unauthorized"));
        }
      }

      // Success response
      if (response.ok) {
        const apiData = isApiResponse(responseData) ? responseData : { data: responseData };
        return {
          isSuccess: true,
          data: (apiData.data || responseData) as T,
          message: apiData.message || "Success",
          statusCode: apiData.statusCode,
        };
      }

      // Error response
      const apiError = isApiResponse(responseData) ? responseData : {};
      return {
        isSuccess: false,
        message: apiError.message || `HTTP ${response.status}: ${response.statusText}`,
        statusCode: apiError.statusCode || response.status.toString(),
      };
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof DOMException && error.name === "AbortError") {
        return {
          isSuccess: false,
          message: "Request timeout",
          statusCode: "TIMEOUT",
        };
      }

      return {
        isSuccess: false,
        message: "Network error occurred",
        statusCode: "NETWORK_ERROR",
      };
    }
  }

  // HTTP Methods
  async get<T>(endpoint: string, options?: RequestOptions): Promise<ApiResult<T>> {
    return this.request<T>(endpoint, { ...options, method: "GET" });
  }

  async post<T>(endpoint: string, data?: unknown, options?: RequestOptions): Promise<ApiResult<T>> {
    return this.request<T>(endpoint, {
      ...options,
      method: "POST",
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: unknown, options?: RequestOptions): Promise<ApiResult<T>> {
    return this.request<T>(endpoint, {
      ...options,
      method: "PUT",
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string, options?: RequestOptions): Promise<ApiResult<T>> {
    return this.request<T>(endpoint, { ...options, method: "DELETE" });
  }

  // Paginated request with Filter pattern (replaced OData)
  async paginate<T>(
    endpoint: string,
    params?: PaginationParams,
    options?: RequestOptions
  ): Promise<ApiResult<PaginationResponse<T>>> {
    const searchParams = new URLSearchParams();

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, value.toString());
        }
      });
    }

    const url = searchParams.toString() ? `${endpoint}?${searchParams.toString()}` : endpoint;
    const result = await this.get<PaginationResponse<T>>(url, options);

    return result;
  }

  // Legacy OData support (deprecated - use paginate instead)
  async getOData<T>(
    endpoint: string,
    params?: ODataParams,
    options?: RequestOptions
  ): Promise<ApiResult<PaginationResponse<T>>> {
    console.warn('getOData is deprecated. Use paginate() instead.');
    
    // Convert OData params to standard pagination params
    const paginationParams: PaginationParams = {};
    
    if (params?.$top) paginationParams.pageSize = parseInt(params.$top.toString());
    if (params?.$skip) {
      const skip = parseInt(params.$skip.toString());
      const pageSize = paginationParams.pageSize || 10;
      paginationParams.pageNumber = Math.floor(skip / pageSize) + 1;
    }
    if (params?.$filter) {
      // Basic filter conversion - you may need to enhance this
      console.warn('$filter conversion may be incomplete. Consider using paginate() directly.');
    }
    if (params?.$orderby) {
      // Parse "$orderby=CreatedDate desc" -> sortBy, isAscending
      const orderByStr = params.$orderby.toString();
      const parts = orderByStr.split(' ');
      paginationParams.sortBy = parts[0];
      paginationParams.isAscending = parts[1]?.toLowerCase() !== 'desc';
    }

    return this.paginate<T>(endpoint, paginationParams, options);
  }

  // Health check
  async healthCheck(): Promise<boolean> {
    try {
      const result = await this.get("/health", { timeout: 5000 });
      return result.isSuccess ?? false;
    } catch {
      return false;
    }
  }
}

// Create instance
export const apiClient = new ApiClient(env.BASE_URL);

export default apiClient;

