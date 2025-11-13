using AutoMapper;
using FUNewsManagementSystem.BLL.DTOs.Tag;
using FUNewsManagementSystem.BLL.Interfaces;
using FUNewsManagementSystem.BLL.Models;
using FUNewsManagementSystem.DAL.Entities;
using FUNewsManagementSystem.DAL.Interfaces;
using Microsoft.AspNetCore.OData.Query;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace FUNewsManagementSystem.BLL.Implements;

public class TagService : ITagService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;
    private readonly ILogger<TagService> _logger;

    public TagService(IUnitOfWork unitOfWork, IMapper mapper, ILogger<TagService> logger)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
        _logger = logger;
    }

    // public async Task<ApiResult<PaginationResponse<TagResponse>>> GetPagedAsync(ODataQueryOptions<Tag> queryOptions)
    // {
    //     try
    //     {
    //         // Enforce pagination - không cho phép GetAll
    //         var top = queryOptions.Top?.Value ?? 10;
    //         var skip = queryOptions.Skip?.Value ?? 0;

    //         // Validate max page size
    //         const int maxPageSize = 100;
    //         if (top > maxPageSize)
    //         {
    //             throw new ArgumentException($"Page size cannot exceed {maxPageSize}");
    //         }

    //         var query = _unitOfWork.Repository<Tag>().GetQueryable();

    //         // Apply OData query options for filtering and ordering
    //         var filteredQuery = queryOptions.ApplyTo(query,
    //             AllowedQueryOptions.Filter | AllowedQueryOptions.OrderBy);

    //         // Get total count after filtering but before pagination
    //         var totalCount = await filteredQuery.Cast<Tag>().CountAsync();

    //         // Apply pagination - BẮT BUỘC
    //         var items = await filteredQuery.Cast<Tag>()
    //             .Skip(skip)
    //             .Take(top)
    //             .ToListAsync();

    //         // Map to DTOs
    //         var dtos = _mapper.Map<IEnumerable<TagResponse>>(items);

    //         // Build pagination response
    //         var pagination = new PaginationResponse<TagResponse>
    //         {
    //             Items = dtos,
    //             TotalItems = totalCount,
    //             PageSize = top,
    //             CurrentPage = skip > 0 ? (skip / top) + 1 : 1
    //         };

    //         return ApiResult<PaginationResponse<TagResponse>>.Success(
    //             pagination,
    //             "Tags retrieved successfully"
    //         );
    //     }
    //     catch (Exception ex)
    //     {
    //         _logger.LogError(ex, "Error retrieving tags");
    //         throw;
    //     }
    // }

    public async Task<ApiResult<IEnumerable<TagResponse>>> GetAllAsync()
    {
        try
        {
            var tags = await _unitOfWork.Repository<Tag>().GetAllAsync();
            var dtos = _mapper.Map<IEnumerable<TagResponse>>(tags);
            return ApiResult<IEnumerable<TagResponse>>.Success(dtos, "Tags retrieved successfully");
        }

        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving tags");
            throw;
        }
    }
}


