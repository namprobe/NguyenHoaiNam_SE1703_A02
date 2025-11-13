using FUNewsManagementSystem.BLL.DTOs.NewsArticle;
using FUNewsManagementSystem.BLL.Interfaces;
using FUNewsManagementSystem.BLL.Models;
using FUNewsManagementSystem.DAL.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OData.Query;

namespace FUNewsManagementSystem.API.Controllers;

[ApiController]
[Route("api/news-articles")]
[ApiExplorerSettings(GroupName = "v1")]
public class NewsArticleController : ControllerBase
{
    private readonly INewsArticleService _newsArticleService;

    public NewsArticleController(INewsArticleService newsArticleService)
    {
        _newsArticleService = newsArticleService;
    }

    // Smart endpoint - automatically filters based on user role
    // Public (no auth): Only Active news
    // Admin/Staff: All news status
    [HttpGet]
    public async Task<IActionResult> GetPagedNewsArticlesAsync([FromQuery] NewsArticleFilter filter)
    {
        var result = await _newsArticleService.GetPagedAsync(filter);
        return StatusCode(result.GetHttpStatusCode(), result);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetNewsArticleByIdAsync(int id)
    {
        var result = await _newsArticleService.GetByIdAsync(id);
        return StatusCode(result.GetHttpStatusCode(), result);
    }

    [HttpPost]
    [Authorize(Roles = nameof(AccountRole.Admin) + "," + nameof(AccountRole.Staff))]
    public async Task<IActionResult> CreateNewsArticleAsync([FromBody] NewsArticleRequest request)
    {
        var result = await _newsArticleService.CreateAsync(request);
        return StatusCode(result.GetHttpStatusCode(), result);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = nameof(AccountRole.Admin) + "," + nameof(AccountRole.Staff))]
    public async Task<IActionResult> UpdateNewsArticleAsync(int id, [FromBody] NewsArticleRequest request)
    {
        var result = await _newsArticleService.UpdateAsync(id, request);
        return StatusCode(result.GetHttpStatusCode(), result);
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = nameof(AccountRole.Admin) + "," + nameof(AccountRole.Staff))]
    public async Task<IActionResult> DeleteNewsArticleAsync(int id)
    {
        var result = await _newsArticleService.DeleteAsync(id);
        return StatusCode(result.GetHttpStatusCode(), result);
    }

    /// <summary>
    /// OData endpoint for statistics and reporting (Admin only)
    /// Supports: $filter, $orderby, $top, $skip, $count, $apply (groupby/aggregate)
    /// Example: /api/news-articles/statistics?$filter=CreatedDate ge 2024-01-01&$orderby=CreatedDate desc
    /// Example with groupby: /api/news-articles/statistics?$apply=groupby((CategoryName),aggregate($count as TotalArticles))
    /// </summary>
    [HttpGet("statistics")]
    [Authorize(Roles = nameof(AccountRole.Admin))]
    [EnableQuery(
        AllowedQueryOptions = AllowedQueryOptions.All,
        AllowedFunctions = AllowedFunctions.AllFunctions,
        AllowedArithmeticOperators = AllowedArithmeticOperators.All,
        AllowedLogicalOperators = AllowedLogicalOperators.All
    )]
    public IQueryable<NewsArticleStatisticsResponse> GetStatistics()
    {
        return _newsArticleService.GetStatisticsQueryable();
    }
}


