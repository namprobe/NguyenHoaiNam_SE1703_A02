using FUNewsManagementSystem.BLL.DTOs.Category;
using FUNewsManagementSystem.BLL.Models;

namespace FUNewsManagementSystem.BLL.Interfaces;

public interface ICategoryService
{
    Task<ApiResult<PaginationResponse<CategoryResponse>>> GetPagedAsync(CategoryFilter filter);
    Task<ApiResult> CreateAsync(CategoryRequest request);
    Task<ApiResult> UpdateAsync(int id, CategoryRequest request);
    Task<ApiResult> DeleteAsync(int id);
    Task<ApiResult<CategoryResponse>> GetByIdAsync(int id);
    Task<ApiResult<IEnumerable<CategoryItem>>> GetActiveCategoriesAsync();
}


