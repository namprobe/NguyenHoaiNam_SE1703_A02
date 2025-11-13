using FUNewsManagementSystem.BLL.DTOs.Category;
using FUNewsManagementSystem.BLL.Interfaces;
using FUNewsManagementSystem.BLL.Models;
using FUNewsManagementSystem.DAL.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FUNewsManagementSystem.API.Controllers;

[ApiController]
[Route("api/categories")]
[ApiExplorerSettings(GroupName = "v1")]
public class CategoryController : ControllerBase
{
    private readonly ICategoryService _categoryService;

    public CategoryController(ICategoryService categoryService)
    {
        _categoryService = categoryService;
    }

    [HttpGet]
    public async Task<IActionResult> GetPagedCategoriesAsync([FromQuery] CategoryFilter filter)
    {
        var result = await _categoryService.GetPagedAsync(filter);
        return StatusCode(result.GetHttpStatusCode(), result);
    }

    [HttpPost]
    [Authorize(Roles = nameof(AccountRole.Admin) + "," + nameof(AccountRole.Staff))]
    public async Task<IActionResult> CreateCategoryAsync([FromBody] CategoryRequest request)
    {
        var result = await _categoryService.CreateAsync(request);
        return StatusCode(result.GetHttpStatusCode(), result);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = nameof(AccountRole.Admin) + "," + nameof(AccountRole.Staff))]
    public async Task<IActionResult> UpdateCategoryAsync(int id, [FromBody] CategoryRequest request)
    {
        var result = await _categoryService.UpdateAsync(id, request);
        return StatusCode(result.GetHttpStatusCode(), result);
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = nameof(AccountRole.Admin) + "," + nameof(AccountRole.Staff))]
    public async Task<IActionResult> DeleteCategoryAsync(int id)
    {
        var result = await _categoryService.DeleteAsync(id);
        return StatusCode(result.GetHttpStatusCode(), result);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetCategoryByIdAsync(int id)
    {
        var result = await _categoryService.GetByIdAsync(id);
        return StatusCode(result.GetHttpStatusCode(), result);
    }

    [HttpGet("dropdown")]
    public async Task<IActionResult> GetActiveCategoriesAsync()
    {
        var result = await _categoryService.GetActiveCategoriesAsync();
        return StatusCode(result.GetHttpStatusCode(), result);
    }
}


