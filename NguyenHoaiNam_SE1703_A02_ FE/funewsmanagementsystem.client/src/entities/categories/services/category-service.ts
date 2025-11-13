import { apiClient } from "@/core/lib/api-client";
import { env } from "@/core/config/env";
import type { 
  CategoryResponse, 
  CategoryRequest, 
  CategoryItem, 
  CategoryFilter 
} from "../types/category";
import type { ApiResult, PaginationResponse } from "@/shared/types/common";

export const categoryService = {
  async getList(filter?: CategoryFilter): Promise<ApiResult<PaginationResponse<CategoryResponse>>> {
    return apiClient.paginate<CategoryResponse>(env.ENDPOINTS.CATEGORIES.LIST, filter);
  },

  async getById(id: number): Promise<ApiResult<CategoryResponse>> {
    return apiClient.get<CategoryResponse>(env.ENDPOINTS.CATEGORIES.DETAIL(id));
  },

  async getDropdown(): Promise<ApiResult<CategoryItem[]>> {
    return apiClient.get<CategoryItem[]>(env.ENDPOINTS.CATEGORIES.DROPDOWN);
  },

  async create(data: CategoryRequest): Promise<ApiResult<void>> {
    return apiClient.post<void>(env.ENDPOINTS.CATEGORIES.CREATE, data);
  },

  async update(id: number, data: CategoryRequest): Promise<ApiResult<void>> {
    return apiClient.put<void>(env.ENDPOINTS.CATEGORIES.UPDATE(id), data);
  },

  async delete(id: number): Promise<ApiResult<void>> {
    return apiClient.delete<void>(env.ENDPOINTS.CATEGORIES.DELETE(id));
  },
};

