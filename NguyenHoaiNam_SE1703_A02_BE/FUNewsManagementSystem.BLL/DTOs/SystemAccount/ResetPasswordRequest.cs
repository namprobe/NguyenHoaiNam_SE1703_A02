using System.ComponentModel.DataAnnotations;

namespace FUNewsManagementSystem.BLL.DTOs.SystemAccount;

public class ResetPasswordRequest
{
    [Required(ErrorMessage = "New password is required")]
    [MinLength(8, ErrorMessage = "Password must be at least 8 characters")]
    [StringLength(100, ErrorMessage = "Password cannot exceed 100 characters")]
    public string NewPassword { get; set; } = string.Empty;
}

