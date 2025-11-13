import { apiClient } from "@/core/lib/api-client";
import { env } from "@/core/config/env";
import type { LoginRequest, LoginResponse } from "../types/auth";
import type { ApiResult } from "@/shared/types/common";

export const authService = {
  async login(credentials: LoginRequest): Promise<ApiResult<LoginResponse>> {
    return apiClient.post<LoginResponse>(env.ENDPOINTS.AUTH.LOGIN, credentials);
  },
};

