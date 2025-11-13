// News Statistics for Admin Report (matches backend DTO)
export interface NewsArticleStatistics {
  newsArticleID: number;
  newsTitle: string;
  createdDate: string; // ISO date string
  categoryName: string;
  authorName: string;
  newsStatus: string;
}

// Grouped statistics by category
export interface CategoryStatistics {
  categoryName: string;
  totalArticles: number;
  activeArticles: number;
  inactiveArticles: number;
}

// Grouped statistics by author
export interface AuthorStatistics {
  authorName: string;
  totalArticles: number;
  activeArticles: number;
  inactiveArticles: number;
}

// OData response wrapper
export interface ODataResponse<T> {
  "@odata.context"?: string;
  "@odata.count"?: number;
  value: T[];
}

