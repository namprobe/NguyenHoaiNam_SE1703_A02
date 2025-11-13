using FUNewsManagementSystem.BLL.DTOs.Auth;
using FUNewsManagementSystem.BLL.Helpers;
using FUNewsManagementSystem.BLL.Interfaces;
using FUNewsManagementSystem.BLL.Models;
using FUNewsManagementSystem.DAL.Entities;
using FUNewsManagementSystem.DAL.Interfaces;
using Microsoft.Extensions.Configuration;

namespace FUNewsManagementSystem.BLL.Implements;

public class AuthService : IAuthService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IConfiguration _configuration;

    public AuthService(IUnitOfWork unitOfWork, IConfiguration configuration)
    {
        _unitOfWork = unitOfWork;
        _configuration = configuration;
    }

    public async Task<ApiResult<LoginResponse>> LoginAsync(LoginRequest request)
    {
        try
        {
            //1. Validate user credentials
            var user = await _unitOfWork.Repository<SystemAccount>().GetFirstOrDefaultAsync(u => u.AccountEmail == request.AccountEmail);
            if (user == null || !PasswordHelper.VerifyPassword(request.AccountPassword, user.AccountPassword))
            {
                throw new UnauthorizedAccessException("Invalid email or password.");
            }
            //2. Generate JWT token
            var (token, expiration) = TokenHelper.GenerateAccessToken(user, _configuration);
            var response = new LoginResponse
            {
                Token = token,
                Expiration = expiration,
                Role = user.AccountRole.ToString(),
                AccountID = user.AccountID,
                AccountName = user.AccountName,
                AccountEmail = user.AccountEmail
            };
            return ApiResult<LoginResponse>.Success(response, "Login successfully.", StatusCode.OK);
        }
        catch
        {
            throw;
        }
    }
}