using FUNewsManagementSystem.BLL.DTOs.Tag;
using FUNewsManagementSystem.BLL.Models;
using Microsoft.AspNetCore.OData.Query;
using FUNewsManagementSystem.DAL.Entities;

namespace FUNewsManagementSystem.BLL.Interfaces;

public interface ITagService
{
    //Task<ApiResult<PaginationResponse<TagResponse>>> GetPagedAsync(ODataQueryOptions<Tag> queryOptions);
    Task<ApiResult<IEnumerable<TagResponse>>> GetAllAsync();
}


