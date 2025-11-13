import { apiClient } from "@/core/lib/api-client";
import { env } from "@/core/config/env";
import type {
  SystemAccountResponse,
  CreateSystemAccountRequest,
  SystemAccountRequest,
  SystemAccountFilter,
} from "../types/system-account";
import type { ProfileResponse, UpdateProfileRequest } from "@/entities/auth/types/profile";
import type { ApiResult, PaginationResponse } from "@/shared/types/common";

export const systemAccountService = {
  async getList(filter?: SystemAccountFilter): Promise<ApiResult<PaginationResponse<SystemAccountResponse>>> {
    return apiClient.paginate<SystemAccountResponse>(env.ENDPOINTS.SYSTEM_ACCOUNTS.LIST, filter);
  },

  async getById(id: number): Promise<ApiResult<SystemAccountResponse>> {
    return apiClient.get<SystemAccountResponse>(env.ENDPOINTS.SYSTEM_ACCOUNTS.DETAIL(id));
  },

  async create(data: CreateSystemAccountRequest): Promise<ApiResult<void>> {
    return apiClient.post<void>(env.ENDPOINTS.SYSTEM_ACCOUNTS.CREATE, data);
  },

  async update(id: number, data: SystemAccountRequest): Promise<ApiResult<void>> {
    return apiClient.put<void>(env.ENDPOINTS.SYSTEM_ACCOUNTS.UPDATE(id), data);
  },

  async delete(id: number): Promise<ApiResult<void>> {
    return apiClient.delete<void>(env.ENDPOINTS.SYSTEM_ACCOUNTS.DELETE(id));
  },

  // Profile management (for current authenticated user)
  async getMyProfile(): Promise<ApiResult<ProfileResponse>> {
    return apiClient.get<ProfileResponse>("/api/system-accounts/profile/me");
  },

  async updateMyProfile(data: UpdateProfileRequest): Promise<ApiResult<void>> {
    return apiClient.put<void>("/api/system-accounts/profile/me", data);
  },

  // Admin password reset
  async resetPassword(userId: number, newPassword: string): Promise<ApiResult<void>> {
    return apiClient.put<void>(`/api/system-accounts/${userId}/reset-password`, {
      newPassword,
    });
  },
};

