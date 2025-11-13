using FUNewsManagementSystem.BLL.Interfaces;
using FUNewsManagementSystem.BLL.Models;
using FUNewsManagementSystem.DAL.Entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OData.Query;

namespace FUNewsManagementSystem.API.Controllers;

[ApiController]
[Route("api/tags")]
[ApiExplorerSettings(GroupName = "v1")]
public class TagController : ControllerBase
{
    private readonly ITagService _tagService;

    public TagController(ITagService tagService)
    {
        _tagService = tagService;
    }

    // [HttpGet]
    // [EnableQuery]
    // public async Task<IActionResult> GetPagedTagsAsync(ODataQueryOptions<Tag> queryOptions)
    // {
    //     var result = await _tagService.GetPagedAsync(queryOptions);
    //     return StatusCode(result.GetHttpStatusCode(), result);
    // }

    [HttpGet]
    public async Task<IActionResult> GetAllTagsAsync()
    {
        var result = await _tagService.GetAllAsync();
        return StatusCode(result.GetHttpStatusCode(), result);
    }
}


