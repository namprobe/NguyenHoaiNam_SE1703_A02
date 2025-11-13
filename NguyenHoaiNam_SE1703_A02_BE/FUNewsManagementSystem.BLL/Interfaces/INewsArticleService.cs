using FUNewsManagementSystem.BLL.DTOs.NewsArticle;
using FUNewsManagementSystem.BLL.Models;

namespace FUNewsManagementSystem.BLL.Interfaces;

public interface INewsArticleService
{
    Task<ApiResult<PaginationResponse<NewsArticleListItem>>> GetPagedAsync(NewsArticleFilter filter);
    Task<ApiResult> CreateAsync(NewsArticleRequest request);
    Task<ApiResult> UpdateAsync(int id, NewsArticleRequest request);
    Task<ApiResult> DeleteAsync(int id);
    Task<ApiResult<NewsArticleResponse>> GetByIdAsync(int id);
    IQueryable<NewsArticleStatisticsResponse> GetStatisticsQueryable();
}


