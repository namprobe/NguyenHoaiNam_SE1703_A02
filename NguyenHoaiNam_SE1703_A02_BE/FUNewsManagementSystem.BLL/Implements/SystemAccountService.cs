using AutoMapper;
using FUNewsManagementSystem.BLL.DTOs.SystemAccount;
using FUNewsManagementSystem.BLL.Helpers;
using FUNewsManagementSystem.BLL.Interfaces;
using FUNewsManagementSystem.BLL.Models;
using FUNewsManagementSystem.BLL.QueryBuilders;
using FUNewsManagementSystem.DAL.Entities;
using FUNewsManagementSystem.DAL.Interfaces;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;
using System.Security.Claims;

namespace FUNewsManagementSystem.BLL.Implements;

public class SystemAccountService : ISystemAccountService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;
    private readonly ILogger<SystemAccountService> _logger;
    private readonly IHttpContextAccessor _httpContextAccessor;
    
    public SystemAccountService(
        IUnitOfWork unitOfWork, 
        IMapper mapper, 
        ILogger<SystemAccountService> logger,
        IHttpContextAccessor httpContextAccessor)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
        _logger = logger;
        _httpContextAccessor = httpContextAccessor;
    }

    public async Task<ApiResult> CreateAsync(CreateSystemAccountRequest request)
    {
        try
        {
            var isSystemAccountExists = await _unitOfWork.Repository<SystemAccount>().AnyAsync(x => x.AccountEmail == request.AccountEmail);
            if (isSystemAccountExists)
            {
                throw new ArgumentException("System account already exists");
            }
            var systemAccount = _mapper.Map<SystemAccount>(request);
            systemAccount.AccountPassword = PasswordHelper.HashPassword(request.AccountPassword);
            await _unitOfWork.Repository<SystemAccount>().AddAsync(systemAccount);
            await _unitOfWork.SaveChangesAsync();
            return ApiResult.Success("System account created successfully", StatusCode.Created);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating system account");
            throw;
        }
    }

    public async Task<ApiResult> DeleteAsync(int id)
    {
        try
        {
            var systemAccount = await _unitOfWork.Repository<SystemAccount>().GetFirstOrDefaultAsync(x => x.AccountID == id);
            if (systemAccount == null)
            {
                throw new KeyNotFoundException($"System account with ID {id} not found");
            }
            //check if system account has any news article
            var hasNewsArticle = await _unitOfWork.Repository<NewsArticle>().AnyAsync(x => x.CreatedByID == id);
            if (hasNewsArticle)
            {
                throw new ArgumentException("System account cannot be deleted because it has news articles");
            }
            _unitOfWork.Repository<SystemAccount>().Delete(systemAccount);
            await _unitOfWork.SaveChangesAsync();
            return ApiResult.Success("System account deleted successfully", StatusCode.OK);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting system account");
            throw;
        }
    }

    public async Task<ApiResult<SystemAccountResponse>> GetByIDAsync(int id)
    {
        try
        {
            var systemAccount = await _unitOfWork.Repository<SystemAccount>().GetFirstOrDefaultAsync(x => x.AccountID == id);
            if (systemAccount == null)
            {
                throw new KeyNotFoundException($"System account with ID {id} not found");
            }
            var systemAccountResponse = _mapper.Map<SystemAccountResponse>(systemAccount);
            return ApiResult<SystemAccountResponse>.Success(systemAccountResponse, "System account retrieved successfully", StatusCode.OK);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting system account by ID");
            throw;
        }
    }

    public async Task<ApiResult> UpdateAsync(int id, SystemAccountRequest request)
    {
        try
        {
            var systemAccount = await _unitOfWork.Repository<SystemAccount>().GetFirstOrDefaultAsync(x => x.AccountID == id);
            if (systemAccount == null)
            {
                throw new KeyNotFoundException($"System account with ID {id} not found");
            }
            var isEmailExists = await _unitOfWork.Repository<SystemAccount>().AnyAsync(
                x => x.AccountEmail == request.AccountEmail && x.AccountID != id);
            if (isEmailExists)
            {
                throw new ArgumentException("Email already exists");
            }

            _mapper.Map(request, systemAccount);
            
            _unitOfWork.Repository<SystemAccount>().Update(systemAccount);
            await _unitOfWork.SaveChangesAsync();
            return ApiResult.Success("System account updated successfully", StatusCode.OK);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating system account");
            throw;
        }
    }

    public async Task<ApiResult<PaginationResponse<SystemAccountResponse>>> GetPagedAsync(SystemAccountFilter filter)
    {
        try
        {
            // Validate filter
            filter.Validate();
            
            // Build predicate and order by from filter
            var predicate = filter.BuildPredicate();
            var orderBy = filter.BuildOrderBy();
            
            // Get paged data (no includes needed for SystemAccount)
            var (items, totalCount) = await _unitOfWork.Repository<SystemAccount>().GetPagedAsync(
                pageNumber: filter.PageNumber,
                pageSize: filter.PageSize,
                predicate: predicate,
                orderBy: orderBy,
                isAscending: filter.IsAscending
            );
            
            // Map to DTOs using AutoMapper
            var systemAccountResponses = _mapper.Map<IEnumerable<SystemAccountResponse>>(items);
            
            var paginationResponse = new PaginationResponse<SystemAccountResponse>
            {
                Items = systemAccountResponses,
                TotalItems = totalCount,
                PageSize = filter.PageSize,
                CurrentPage = filter.PageNumber
            };
            
            return ApiResult<PaginationResponse<SystemAccountResponse>>.Success(
                paginationResponse,
                "System accounts retrieved successfully",
                StatusCode.OK
            );
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting paged system accounts with filter: {@Filter}", filter);
            throw;
        }
    }

    public async Task<ApiResult<ProfileResponse>> GetMyProfileAsync()
    {
        try
        {
            // Get current user ID from JWT token
            var userId = int.Parse(_httpContextAccessor.HttpContext?.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            if (userId == 0)
            {
                throw new UnauthorizedAccessException("User not authenticated");
            }

            var systemAccount = await _unitOfWork.Repository<SystemAccount>().GetFirstOrDefaultAsync(x => x.AccountID == userId);
            if (systemAccount == null)
            {
                throw new KeyNotFoundException($"System account with ID {userId} not found");
            }

            var profileResponse = _mapper.Map<ProfileResponse>(systemAccount);
            return ApiResult<ProfileResponse>.Success(profileResponse, "Profile retrieved successfully", StatusCode.OK);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting user profile");
            throw;
        }
    }

    public async Task<ApiResult> UpdateMyProfileAsync(UpdateProfileRequest request)
    {
        try
        {
            // Get current user ID from JWT token
            var userId = int.Parse(_httpContextAccessor.HttpContext?.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            if (userId == 0)
            {
                throw new UnauthorizedAccessException("User not authenticated");
            }

            var systemAccount = await _unitOfWork.Repository<SystemAccount>().GetFirstOrDefaultAsync(x => x.AccountID == userId);
            if (systemAccount == null)
            {
                throw new KeyNotFoundException($"System account with ID {userId} not found");
            }

            // Update profile fields (email cannot be changed)
            systemAccount.AccountName = request.AccountName;

            // Update password only if provided
            if (!string.IsNullOrWhiteSpace(request.NewPassword))
            {
                systemAccount.AccountPassword = PasswordHelper.HashPassword(request.NewPassword);
            }

            _unitOfWork.Repository<SystemAccount>().Update(systemAccount);
            await _unitOfWork.SaveChangesAsync();

            return ApiResult.Success("Profile updated successfully", StatusCode.OK);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating user profile");
            throw;
        }
    }

    public async Task<ApiResult> ResetPasswordAsync(int userId, ResetPasswordRequest request)
    {
        try
        {
            var systemAccount = await _unitOfWork.Repository<SystemAccount>().GetFirstOrDefaultAsync(x => x.AccountID == userId);
            if (systemAccount == null)
            {
                throw new KeyNotFoundException($"System account with ID {userId} not found");
            }

            // Reset password
            systemAccount.AccountPassword = PasswordHelper.HashPassword(request.NewPassword);

            _unitOfWork.Repository<SystemAccount>().Update(systemAccount);
            await _unitOfWork.SaveChangesAsync();

            _logger.LogInformation($"Password reset for user {userId} by admin");
            return ApiResult.Success("Password reset successfully", StatusCode.OK);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"Error resetting password for user {userId}");
            throw;
        }
    }
}