import { apiClient } from "@/core/lib/api-client";
import { env } from "@/core/config/env";
import type { 
  NewsArticleResponse, 
  NewsArticleRequest, 
  NewsArticleListItem,
  NewsArticleFilter 
} from "../types/news-article";
import type { ApiResult, PaginationResponse } from "@/shared/types/common";
import type { NewsArticleStatistics, ODataResponse } from "../types/news-statistics";

export const newsArticleService = {
  async getList(filter?: NewsArticleFilter): Promise<ApiResult<PaginationResponse<NewsArticleListItem>>> {
    return apiClient.paginate<NewsArticleListItem>(env.ENDPOINTS.NEWS_ARTICLES.LIST, filter);
  },

  async getById(id: number): Promise<ApiResult<NewsArticleResponse>> {
    return apiClient.get<NewsArticleResponse>(env.ENDPOINTS.NEWS_ARTICLES.DETAIL(id));
  },

  async create(data: NewsArticleRequest): Promise<ApiResult<void>> {
    return apiClient.post<void>(env.ENDPOINTS.NEWS_ARTICLES.CREATE, data);
  },

  async update(id: number, data: NewsArticleRequest): Promise<ApiResult<void>> {
    return apiClient.put<void>(env.ENDPOINTS.NEWS_ARTICLES.UPDATE(id), data);
  },

  async delete(id: number): Promise<ApiResult<void>> {
    return apiClient.delete<void>(env.ENDPOINTS.NEWS_ARTICLES.DELETE(id));
  },

  // OData Statistics endpoint for Admin reporting with full OData support
  // Note: OData [EnableQuery] returns RAW JSON (not wrapped in ApiResult)
  async getStatisticsRaw(odataParams: string): Promise<ODataResponse<NewsArticleStatistics>> {
    const url = `${env.ENDPOINTS.NEWS_ARTICLES.BASE}/statistics?${odataParams}`;
    
    // Make raw fetch call (bypass apiClient wrapper for OData endpoints)
    const baseURL = env.BASE_URL;
    const token = localStorage.getItem("auth_token");
    
    const response = await fetch(`${baseURL}${url}`, {
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    
    // OData returns either array or object with @odata properties
    if (Array.isArray(data)) {
      // Simple array response (no $count)
      return { value: data } as ODataResponse<NewsArticleStatistics>;
    } else {
      // OData response with @odata.context, @odata.count, etc.
      return data as ODataResponse<NewsArticleStatistics>;
    }
  },

  // Get recent statistics list (top 5 most recent) with date range filter
  async getStatistics(startDate: string, endDate: string): Promise<ODataResponse<NewsArticleStatistics>> {
    const filter = `CreatedDate ge ${startDate}T00:00:00Z and CreatedDate le ${endDate}T23:59:59Z`;
    const params = `$filter=${encodeURIComponent(filter)}&$orderby=CreatedDate desc&$top=5&$count=true`;
    return this.getStatisticsRaw(params);
  },

  // OData Statistics grouped by category
  async getStatisticsByCategory(startDate: string, endDate: string): Promise<ODataResponse<any>> {
    const filter = `CreatedDate ge ${startDate}T00:00:00Z and CreatedDate le ${endDate}T23:59:59Z`;
    // OData $apply with groupby and aggregate
    const apply = `filter(${filter})/groupby((CategoryName),aggregate(NewsArticleID with countdistinct as TotalArticles))`;
    const params = `$apply=${encodeURIComponent(apply)}`;
    return this.getStatisticsRaw(params) as Promise<ODataResponse<any>>;
  },

  // OData Statistics grouped by author
  async getStatisticsByAuthor(startDate: string, endDate: string): Promise<ODataResponse<any>> {
    const filter = `CreatedDate ge ${startDate}T00:00:00Z and CreatedDate le ${endDate}T23:59:59Z`;
    // OData $apply with groupby and aggregate
    const apply = `filter(${filter})/groupby((AuthorName),aggregate(NewsArticleID with countdistinct as TotalArticles))`;
    const params = `$apply=${encodeURIComponent(apply)}`;
    return this.getStatisticsRaw(params) as Promise<ODataResponse<any>>;
  },

  // Get statistics summary (counts by status within date range)
  async getStatisticsSummary(startDate: string, endDate: string): Promise<ODataResponse<any>> {
    const filter = `CreatedDate ge ${startDate}T00:00:00Z and CreatedDate le ${endDate}T23:59:59Z`;
    // Group by status and count
    const apply = `filter(${filter})/groupby((NewsStatus),aggregate(NewsArticleID with countdistinct as Count))`;
    const params = `$apply=${encodeURIComponent(apply)}`;
    return this.getStatisticsRaw(params) as Promise<ODataResponse<any>>;
  },
};

