using FUNewsManagementSystem.BLL.DTOs.Auth;
using FUNewsManagementSystem.BLL.Models;

namespace FUNewsManagementSystem.BLL.Interfaces
{
    public interface IAuthService
    {
        Task<ApiResult<LoginResponse>> LoginAsync(LoginRequest loginRequest);
    }
}   