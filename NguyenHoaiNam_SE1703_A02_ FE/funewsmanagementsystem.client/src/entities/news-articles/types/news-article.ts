import { Status } from "@/shared/types/common";
import type { CategoryItem } from "@/entities/categories/types/category";
import type { TagResponse } from "@/entities/tags/types/tag";
import type { PaginationParams } from "@/core/lib/api-client";

// Author Info (minimal for security)
export interface NewsArticleAuthorInfo {
  accountID: number;
  accountName: string;
  accountEmail: string;
}

// News Article List Item (lightweight for list views)
export interface NewsArticleListItem {
  newsArticleID: number;
  newsTitle: string;
  headline: string;
  createdDate?: string | null;
  modifiedDate?: string | null;
  newsStatus: Status;
  createdBy?: NewsArticleAuthorInfo | null;
  category?: CategoryItem | null;
}

// News Article Response (full detail for GetById)
export interface NewsArticleResponse extends NewsArticleListItem {
  newsContent: string;
  newsSource: string;
  categoryID: number;
  createdByID?: number | null;
  updatedByID?: number | null;
  tags: TagResponse[];
}

// News Article Request matching backend
export interface NewsArticleRequest {
  newsTitle: string;
  headline: string;
  newsContent: string;
  newsSource: string;
  categoryID: number;
  newsStatus: Status;
  tagIDs?: number[] | null;
}

// News Article Filter matching backend
export interface NewsArticleFilter extends PaginationParams {
  categoryID?: number;
  createdByID?: number;
  newsStatus?: Status;
  createdFrom?: string; // ISO date string
  createdTo?: string; // ISO date string
  tagID?: number; // Filter by tag
}

