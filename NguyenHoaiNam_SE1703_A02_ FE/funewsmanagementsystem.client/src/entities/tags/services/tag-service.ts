import { apiClient } from "@/core/lib/api-client";
import { env } from "@/core/config/env";
import type { TagResponse } from "../types/tag";
import type { ApiResult } from "@/shared/types/common";

export const tagService = {
  async getAll(): Promise<ApiResult<TagResponse[]>> {
    return apiClient.get<TagResponse[]>(env.ENDPOINTS.TAGS.LIST);
  },
};

