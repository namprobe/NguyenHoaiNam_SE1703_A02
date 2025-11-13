import { Status } from "@/shared/types/common";
import type { PaginationParams } from "@/core/lib/api-client";

// Category Item (minimal info for dropdown)
export interface CategoryItem {
  categoryID: number;
  categoryName: string;
}

// Category Response matching backend
export interface CategoryResponse extends CategoryItem {
  isActive: Status;
  categoryDescription?: string | null;
  parentCategoryID?: number | null;
  parentCategory?: CategoryItem | null;
  subCategories?: CategoryItem[] | null;
}

// Category Request matching backend
export interface CategoryRequest {
  categoryName: string;
  categoryDescription?: string | null;
  parentCategoryID?: number | null;
  isActive: Status;
}

// Category Filter matching backend
export interface CategoryFilter extends PaginationParams {
  parentCategoryID?: number;
  isActive?: Status;
}

