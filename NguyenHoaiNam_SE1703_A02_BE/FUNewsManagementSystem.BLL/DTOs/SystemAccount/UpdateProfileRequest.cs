using System.ComponentModel.DataAnnotations;

namespace FUNewsManagementSystem.BLL.DTOs.SystemAccount;

public class UpdateProfileRequest
{
    [Required(ErrorMessage = "Account name is required")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "Account name must be between 2 and 100 characters")]
    public string AccountName { get; set; } = string.Empty;

    [MinLength(8, ErrorMessage = "Password must be at least 8 characters")]
    [StringLength(100, ErrorMessage = "Password cannot exceed 100 characters")]
    public string? NewPassword { get; set; } // Optional - only if user wants to change password
}

