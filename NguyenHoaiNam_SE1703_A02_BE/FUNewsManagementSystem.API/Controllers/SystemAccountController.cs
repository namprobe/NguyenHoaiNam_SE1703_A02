using FUNewsManagementSystem.BLL.DTOs.SystemAccount;
using FUNewsManagementSystem.BLL.Interfaces;
using FUNewsManagementSystem.BLL.Models;
using FUNewsManagementSystem.DAL.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FUNewsManagementSystem.API.Controllers;

[ApiController]
[Authorize]
[Route("api/system-accounts")]
[ApiExplorerSettings(GroupName = "v1")]
public class SystemAccountController : ControllerBase
{
    private readonly ISystemAccountService _systemAccountService;
    public SystemAccountController(ISystemAccountService systemAccountService)
    {
        _systemAccountService = systemAccountService;
    }

    [Authorize(Roles = nameof(AccountRole.Admin))]
    [HttpGet]
    public async Task<IActionResult> GetPagedSystemAccountsAsync([FromQuery] SystemAccountFilter filter)
    {
        var result = await _systemAccountService.GetPagedAsync(filter);
        return StatusCode(result.GetHttpStatusCode(), result);
    }

    [HttpPost]
    public async Task<IActionResult> CreateSystemAccountAsync([FromBody] CreateSystemAccountRequest request)
    {
        var result = await _systemAccountService.CreateAsync(request);
        return StatusCode(result.GetHttpStatusCode(), result);
    }

    [Authorize(Roles = nameof(AccountRole.Admin))]
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateSystemAccountAsync(int id, [FromBody] SystemAccountRequest request)
    {
        var result = await _systemAccountService.UpdateAsync(id, request);
        return StatusCode(result.GetHttpStatusCode(), result);
    }
    [Authorize(Roles = nameof(AccountRole.Admin))]
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteSystemAccountAsync(int id)
    {
        var result = await _systemAccountService.DeleteAsync(id);
        return StatusCode(result.GetHttpStatusCode(), result);
    }

    [HttpGet("{id}")]
    [Authorize(Roles = nameof(AccountRole.Admin))]
    public async Task<IActionResult> GetSystemAccountByIDAsync(int id)
    {
        var result = await _systemAccountService.GetByIDAsync(id);
        return StatusCode(result.GetHttpStatusCode(), result);
    }

    /// <summary>
    /// Get current user's profile (accessible by all authenticated users)
    /// </summary>
    [HttpGet("profile/me")]
    public async Task<IActionResult> GetMyProfileAsync()
    {
        var result = await _systemAccountService.GetMyProfileAsync();
        return StatusCode(result.GetHttpStatusCode(), result);
    }

    /// <summary>
    /// Update current user's profile (accessible by all authenticated users)
    /// </summary>
    [HttpPut("profile/me")]
    public async Task<IActionResult> UpdateMyProfileAsync([FromBody] UpdateProfileRequest request)
    {
        var result = await _systemAccountService.UpdateMyProfileAsync(request);
        return StatusCode(result.GetHttpStatusCode(), result);
    }

    /// <summary>
    /// Reset password for a user (Admin only)
    /// </summary>
    [HttpPut("{id}/reset-password")]
    [Authorize(Roles = nameof(AccountRole.Admin))]
    public async Task<IActionResult> ResetPasswordAsync(int id, [FromBody] ResetPasswordRequest request)
    {
        var result = await _systemAccountService.ResetPasswordAsync(id, request);
        return StatusCode(result.GetHttpStatusCode(), result);
    }
}