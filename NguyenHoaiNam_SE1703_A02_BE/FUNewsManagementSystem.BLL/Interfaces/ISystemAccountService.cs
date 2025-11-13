
using FUNewsManagementSystem.BLL.DTOs.SystemAccount;
using FUNewsManagementSystem.BLL.Models;

namespace FUNewsManagementSystem.BLL.Interfaces
{
    public interface ISystemAccountService
    {
        Task<ApiResult> CreateAsync(CreateSystemAccountRequest request);
        Task<ApiResult<SystemAccountResponse>> GetByIDAsync(int id);
        Task<ApiResult> UpdateAsync(int id, SystemAccountRequest request);
        Task<ApiResult> DeleteAsync(int id);
        Task<ApiResult<PaginationResponse<SystemAccountResponse>>> GetPagedAsync(SystemAccountFilter filter);
        
        // Profile management
        Task<ApiResult<ProfileResponse>> GetMyProfileAsync();
        Task<ApiResult> UpdateMyProfileAsync(UpdateProfileRequest request);
        
        // Admin password reset
        Task<ApiResult> ResetPasswordAsync(int userId, ResetPasswordRequest request);
    }
}   