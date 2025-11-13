using FUNewsManagementSystem.BLL.DTOs.Auth;
using FUNewsManagementSystem.BLL.Interfaces;
using FUNewsManagementSystem.BLL.Models;
using FUNewsManagementSystem.DAL.Enums;
using Microsoft.AspNetCore.Mvc;

namespace FUNewsManagementSystem.API.Controllers;

[ApiController]
[Route("api/auth")]
[ApiExplorerSettings(GroupName = "v1")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;
    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest loginRequest)
    {
        var result = await _authService.LoginAsync(loginRequest);
        return StatusCode(result.GetHttpStatusCode(), result);   
    }   
}