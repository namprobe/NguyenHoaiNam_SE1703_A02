using System.Linq.Expressions;
using AutoMapper;
using FUNewsManagementSystem.BLL.DTOs.Category;
using FUNewsManagementSystem.BLL.Interfaces;
using FUNewsManagementSystem.BLL.Models;
using FUNewsManagementSystem.BLL.QueryBuilders;
using FUNewsManagementSystem.DAL.Entities;
using FUNewsManagementSystem.DAL.Enums;
using FUNewsManagementSystem.DAL.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace FUNewsManagementSystem.BLL.Implements;

public class CategoryService : ICategoryService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;
    private readonly ILogger<CategoryService> _logger;

    public CategoryService(IUnitOfWork unitOfWork, IMapper mapper, ILogger<CategoryService> logger)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
        _logger = logger;
    }

    public async Task<ApiResult> CreateAsync(CategoryRequest request)
    {
        try
        {
            var isCategoryExists = await _unitOfWork.Repository<Category>().AnyAsync(x => x.CategoryName == request.CategoryName);
            if (isCategoryExists)
            {
                throw new ArgumentException("Category already exists");
            }
            if (request.ParentCategoryID.HasValue)
            {
                var parentCategory = await _unitOfWork.Repository<Category>().GetFirstOrDefaultAsync(x => x.CategoryID == request.ParentCategoryID.Value);
                if (parentCategory == null)
                {
                    throw new KeyNotFoundException("Parent category not found");
                }
                if (parentCategory.IsActive != Status.Active)
                {
                    throw new ArgumentException("Parent category is not active");
                }
            }
            var category = _mapper.Map<Category>(request);
            await _unitOfWork.Repository<Category>().AddAsync(category);
            await _unitOfWork.SaveChangesAsync();
            return ApiResult.Success("Category created successfully", StatusCode.Created);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating category");
            throw;
        }
    }

    public async Task<ApiResult> DeleteAsync(int id)
    {
        try
        {
            var category = await _unitOfWork.Repository<Category>().GetFirstOrDefaultAsync(x => x.CategoryID == id);
            if (category == null)
            {
                throw new KeyNotFoundException("Category not found");
            }
            var hasSubCategories = await _unitOfWork.Repository<Category>().AnyAsync(x => x.ParentCategoryID == id);
            if (hasSubCategories)
            {
                throw new ArgumentException("Category cannot be deleted because it has subcategories");
            }
            var hasNewsArticles = await _unitOfWork.Repository<NewsArticle>().AnyAsync(x => x.CategoryID == id);
            if (hasNewsArticles)
            {
                throw new ArgumentException("Category cannot be deleted because it has news articles");
            }
            _unitOfWork.Repository<Category>().Delete(category);
            await _unitOfWork.SaveChangesAsync();
            return ApiResult.Success("Category deleted successfully", StatusCode.OK);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting category");
            throw;
        }
    }

    public async Task<ApiResult<IEnumerable<CategoryItem>>> GetActiveCategoriesAsync()
    {
        try
        {
            var categories = await _unitOfWork.Repository<Category>().FindAsync(x => x.IsActive == Status.Active);
            if (categories == null || !categories.Any())
            {
                return ApiResult<IEnumerable<CategoryItem>>.Success(new List<CategoryItem>(), "No active categories found", StatusCode.OK);
            }
            var categoryItems = _mapper.Map<IEnumerable<CategoryItem>>(categories);
            return ApiResult<IEnumerable<CategoryItem>>.Success(categoryItems, "Active categories retrieved successfully", StatusCode.OK);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting active categories");
            throw;
        }
    }

    public async Task<ApiResult<CategoryResponse>> GetByIdAsync(int id)
    {
        try
        {
            var category = await _unitOfWork.Repository<Category>().GetFirstOrDefaultAsync(
                x => x.CategoryID == id,
                x => x.ParentCategory!,
                x => x.SubCategories);
            if (category == null)
            {
                throw new KeyNotFoundException("Category not found");
            }
            var categoryResponse = _mapper.Map<CategoryResponse>(category);
            return ApiResult<CategoryResponse>.Success(categoryResponse, "Category retrieved successfully", StatusCode.OK);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting category by id");
            throw;
        }
    }

    public async Task<ApiResult<PaginationResponse<CategoryResponse>>> GetPagedAsync(CategoryFilter filter)
    {
        try
        {
            // Validate filter
            filter.Validate();

            // Build predicate and order by from filter
            var predicate = filter.BuildPredicate();
            var orderBy = filter.BuildOrderBy();

            // Get paged data with includes
            var (items, totalCount) = await _unitOfWork.Repository<Category>().GetPagedAsync(
                pageNumber: filter.PageNumber,
                pageSize: filter.PageSize,
                predicate: predicate,
                orderBy: orderBy,
                isAscending: filter.IsAscending,
                includes: new Expression<Func<Category, object>>[]
                {
                    x => x.ParentCategory!,
                    x => x.SubCategories
                }
            );

            // Map to DTOs using AutoMapper
            var categoryResponses = _mapper.Map<IEnumerable<CategoryResponse>>(items);

            var paginationResponse = new PaginationResponse<CategoryResponse>
            {
                Items = categoryResponses,
                TotalItems = totalCount,
                PageSize = filter.PageSize,
                CurrentPage = filter.PageNumber
            };

            return ApiResult<PaginationResponse<CategoryResponse>>.Success(
                paginationResponse,
                "Categories retrieved successfully",
                StatusCode.OK
            );
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting paged categories with filter: {@Filter}", filter);
            throw;
        }
    }

    public async Task<ApiResult> UpdateAsync(int id, CategoryRequest request)
    {
        try
        {
            var category = await _unitOfWork.Repository<Category>().GetFirstOrDefaultAsync(x => x.CategoryID == id);
            if (category == null)
            {
                throw new KeyNotFoundException("Category not found");
            }

            if (category.CategoryName != request.CategoryName)
            {
                var isCategoryExists = await _unitOfWork.Repository<Category>().AnyAsync(x => x.CategoryName == request.CategoryName && x.CategoryID != id);
                if (isCategoryExists)
                {
                    throw new ArgumentException("Category name cannot be duplicated");
                }
            }

            if (category.ParentCategoryID != request.ParentCategoryID)
            {
                if (request.ParentCategoryID.HasValue)
                {
                    var parentCategory = await _unitOfWork.Repository<Category>().GetFirstOrDefaultAsync(x => x.CategoryID == request.ParentCategoryID.Value);
                }
            }
            
            if (request.ParentCategoryID.HasValue)
            {
                if (request.ParentCategoryID.Value == id)
                {
                    throw new ArgumentException("Parent category cannot be the same as the current category");
                }
                var parentCategory = await _unitOfWork.Repository<Category>().GetFirstOrDefaultAsync(x => x.CategoryID == request.ParentCategoryID.Value);
                if (parentCategory == null)
                {
                    throw new KeyNotFoundException("Parent category not found");
                }
                if (parentCategory.IsActive != Status.Active)
                {
                    throw new ArgumentException("Parent category is not active");
                }
            }
            if (request.IsActive == Status.Inactive)
            {
                var hasSubCategories = await _unitOfWork.Repository<Category>().AnyAsync(x => x.ParentCategoryID == id);
                if (hasSubCategories)
                {
                    throw new ArgumentException("Category cannot be inactive because it has subcategories");
                }
                var hasNewsArticles = await _unitOfWork.Repository<NewsArticle>().AnyAsync(x => x.CategoryID == id);
                if (hasNewsArticles)
                {
                    throw new ArgumentException("Category cannot be inactive because it has news articles");
                }
            }
            
           _mapper.Map(request, category);
            
            // IMPORTANT: Mark entity as Modified since GetFirstOrDefaultAsync uses AsNoTracking
            _unitOfWork.Repository<Category>().Update(category);
            
            await _unitOfWork.SaveChangesAsync();
            
            return ApiResult.Success("Category updated successfully", StatusCode.OK);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating category");
            throw;
        }
    }
}
