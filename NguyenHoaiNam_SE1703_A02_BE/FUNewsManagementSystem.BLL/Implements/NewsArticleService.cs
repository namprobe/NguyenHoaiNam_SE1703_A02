using System.Linq.Expressions;
using AutoMapper;
using FUNewsManagementSystem.BLL.DTOs.NewsArticle;
using FUNewsManagementSystem.BLL.Helpers;
using FUNewsManagementSystem.BLL.Interfaces;
using FUNewsManagementSystem.BLL.Models;
using FUNewsManagementSystem.BLL.QueryBuilders;
using FUNewsManagementSystem.DAL.Entities;
using FUNewsManagementSystem.DAL.Enums;
using FUNewsManagementSystem.DAL.Interfaces;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System.Security.Claims;

namespace FUNewsManagementSystem.BLL.Implements;

public class NewsArticleService : INewsArticleService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;
    private readonly ILogger<NewsArticleService> _logger;
    private readonly IHttpContextAccessor _httpContextAccessor;

    public NewsArticleService(
        IUnitOfWork unitOfWork, 
        IMapper mapper, 
        ILogger<NewsArticleService> logger,
        IHttpContextAccessor httpContextAccessor)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
        _logger = logger;
        _httpContextAccessor = httpContextAccessor;
    }

    public async Task<ApiResult> CreateAsync(NewsArticleRequest request)
    {
        try
        {
            // Get current user ID from JWT token
            var userId = _httpContextAccessor.HttpContext?.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId) || !int.TryParse(userId, out int createdById))
            {
                throw new UnauthorizedAccessException("User not authenticated");
            }

            // Validation - không cần transaction
            var category = await _unitOfWork.Repository<Category>().GetFirstOrDefaultAsync(x => x.CategoryID == request.CategoryID);
            if (category == null)
            {
                throw new KeyNotFoundException("Category not found");
            }
            if (category.IsActive != Status.Active)
            {
                throw new ArgumentException("Category is not active");
            }

            // Validate tags if provided
            if (request.TagIDs?.Any() == true)
            {
                var existingTagIds = (await _unitOfWork.Repository<Tag>().FindAsync(t => request.TagIDs.Contains(t.TagID)))
                    .Select(t => t.TagID)
                    .ToList();

                var invalidTagIds = request.TagIDs.Except(existingTagIds).ToList();
                if (invalidTagIds.Any())
                {
                    throw new ArgumentException($"Invalid tag IDs: {string.Join(", ", invalidTagIds)}");
                }
            }

            // Mapping - không cần transaction
            var newsArticle = _mapper.Map<NewsArticle>(request);
            newsArticle.CreatedDate = DateTime.Now;
            newsArticle.CreatedByID = createdById; // From HttpContextAccessor

            // Gán tags thông qua navigation property - EF Core tự handle foreign keys
            if (request.TagIDs?.Any() == true)
            {
                newsArticle.NewsTags = request.TagIDs.Select(tagId => new NewsTag
                {
                    NewsArticle = newsArticle, // Navigation property thay vì NewsID
                    TagID = tagId
                }).ToList();
            }

            // EF Core implicit transaction - SaveChanges wraps all operations in a transaction
            // No need for explicit BeginTransaction when using retry strategy
            await _unitOfWork.Repository<NewsArticle>().AddAsync(newsArticle);
            await _unitOfWork.SaveChangesAsync();
            
            return ApiResult.Success("News article created successfully", StatusCode.Created);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating news article");
            throw;
        }
    }

    public async Task<ApiResult> DeleteAsync(int id)
    {
        try
        {
            var newsArticle = await _unitOfWork.Repository<NewsArticle>().GetFirstOrDefaultAsync(x => x.NewsArticleID == id);
            if (newsArticle == null)
            {
                throw new KeyNotFoundException("News article not found");
            }
            //news tag vs news article có relationship on delete cascade
            //vậy khi xóa news article thì news tag cũng sẽ bị xóa
            _unitOfWork.Repository<NewsArticle>().Delete(newsArticle);
            await _unitOfWork.SaveChangesAsync();

            return ApiResult.Success("News article deleted successfully", StatusCode.OK);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting news article");
            throw;
        }
    }

    public async Task<ApiResult<NewsArticleResponse>> GetByIdAsync(int id)
    {
        try
        {
            // Use GetQueryable for complex nested includes (NewsTags.Tag)
            var newsArticle = await _unitOfWork.Repository<NewsArticle>()
                .GetQueryable()
                .Include(x => x.Category)
                .Include(x => x.CreatedBy)
                .Include(x => x.NewsTags)
                    .ThenInclude(nt => nt.Tag)
                .FirstOrDefaultAsync(x => x.NewsArticleID == id);

            if (newsArticle == null)
            {
                throw new KeyNotFoundException("News article not found");
            }

            var response = _mapper.Map<NewsArticleResponse>(newsArticle);
            return ApiResult<NewsArticleResponse>.Success(response!, "News article retrieved successfully", StatusCode.OK);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting news article by id");
            throw;
        }
    }

    public async Task<ApiResult<PaginationResponse<NewsArticleListItem>>> GetPagedAsync(NewsArticleFilter filter)
    {
        try
        {
            // Validate filter
            filter.Validate();

            // Check user role to determine if we need to filter by Active status
            var userRole = _httpContextAccessor.HttpContext?.User?.FindFirst(ClaimTypes.Role)?.Value;
            var isAdminOrStaff = userRole == nameof(AccountRole.Admin) || userRole == nameof(AccountRole.Staff);

            // Build predicate from filter
            var predicate = filter.BuildPredicate();

            // If not Admin/Staff (or not authenticated), only show Active news
            if (!isAdminOrStaff)
            {
                predicate = predicate.CombineAnd(x => x.NewsStatus == Status.Active);
            }

            // Build order by from filter
            var orderBy = filter.BuildOrderBy();

            // Get paged data with includes (only basic navigation, no tags for list)
            var (items, totalCount) = await _unitOfWork.Repository<NewsArticle>().GetPagedAsync(
                pageNumber: filter.PageNumber,
                pageSize: filter.PageSize,
                predicate: predicate,
                orderBy: orderBy,
                isAscending: filter.IsAscending,
                includes: new Expression<Func<NewsArticle, object>>[]
                {
                    x => x.Category!,
                    x => x.CreatedBy!
                }
            );

            // Map to ListItem DTOs using AutoMapper (lightweight, no tags)
            var newsArticleListItems = _mapper.Map<IEnumerable<NewsArticleListItem>>(items);

            var paginationResponse = new PaginationResponse<NewsArticleListItem>
            {
                Items = newsArticleListItems,
                TotalItems = totalCount,
                PageSize = filter.PageSize,
                CurrentPage = filter.PageNumber
            };

            return ApiResult<PaginationResponse<NewsArticleListItem>>.Success(
                paginationResponse,
                "News articles retrieved successfully",
                StatusCode.OK
            );
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting paged news articles with filter: {@Filter}", filter);
            throw;
        }
    }

    public async Task<ApiResult> UpdateAsync(int id, NewsArticleRequest request)
    {
        try
        {
            // Get current user ID from JWT token
            var userId = _httpContextAccessor.HttpContext?.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId) || !int.TryParse(userId, out int updatedById))
            {
                throw new UnauthorizedAccessException("User not authenticated");
            }

            // Get existing news article
            var newsArticle = await _unitOfWork.Repository<NewsArticle>().GetFirstOrDefaultAsync(x => x.NewsArticleID == id);
            if (newsArticle == null)
            {
                throw new KeyNotFoundException("News article not found");
            }

            // Validate category
            var category = await _unitOfWork.Repository<Category>().GetFirstOrDefaultAsync(x => x.CategoryID == request.CategoryID);
            if (category == null)
            {
                throw new KeyNotFoundException("Category not found");
            }
            if (category.IsActive != Status.Active)
            {
                throw new ArgumentException("Category is not active");
            }

            // Validate tags if provided
            if (request.TagIDs?.Any() == true)
            {
                var existingTagIds = (await _unitOfWork.Repository<Tag>().FindAsync(t => request.TagIDs.Contains(t.TagID)))
                    .Select(t => t.TagID)
                    .ToList();

                var invalidTagIds = request.TagIDs.Except(existingTagIds).ToList();
                if (invalidTagIds.Any())
                {
                    throw new ArgumentException($"Invalid tag IDs: {string.Join(", ", invalidTagIds)}");
                }
            }

            // Mapping - update existing entity
            _mapper.Map(request, newsArticle);
            newsArticle.ModifiedDate = DateTime.Now;
            newsArticle.UpdatedByID = updatedById; // From HttpContextAccessor

            // Get existing tags để xóa
            var existingNewsTags = await _unitOfWork.Repository<NewsTag>().FindAsync(nt => nt.NewsID == id);
            if (existingNewsTags.Any())
            {
                _unitOfWork.Repository<NewsTag>().DeleteRange(existingNewsTags);
            }

            // Add new tags thông qua navigation property
            if (request.TagIDs?.Any() == true)
            {
                var newNewsTags = request.TagIDs.Select(tagId => new NewsTag
                {
                    NewsArticle = newsArticle, // Navigation property thay vì NewsID
                    TagID = tagId
                }).ToList();

                await _unitOfWork.Repository<NewsTag>().AddRangeAsync(newNewsTags);
            }

            _unitOfWork.Repository<NewsArticle>().Update(newsArticle);
            
            // EF Core implicit transaction - SaveChanges wraps all operations
            await _unitOfWork.SaveChangesAsync();

            return ApiResult.Success("News article updated successfully", StatusCode.OK);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating news article");
            throw;
        }
    }

    public IQueryable<NewsArticleStatisticsResponse> GetStatisticsQueryable()
    {
        try
        {
            // Return IQueryable for OData to apply $filter, $orderby, $apply (groupby), etc.
            return _unitOfWork.Repository<NewsArticle>()
                .GetQueryable()
                .Include(x => x.Category)
                .Include(x => x.CreatedBy)
                .Select(x => new NewsArticleStatisticsResponse
                {
                    NewsArticleID = x.NewsArticleID,
                    NewsTitle = x.NewsTitle,
                    CreatedDate = x.CreatedDate,
                    CategoryName = x.Category != null ? x.Category.CategoryName : "Uncategorized",
                    AuthorName = x.CreatedBy != null ? x.CreatedBy.AccountName : "Unknown",
                    NewsStatus = x.NewsStatus == Status.Active ? "Active" : "Inactive"
                });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting statistics queryable");
            throw;
        }
    }
}


