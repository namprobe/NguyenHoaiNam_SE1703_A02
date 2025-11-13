using System.ComponentModel.DataAnnotations;

namespace FUNewsManagementSystem.BLL.DTOs.Auth;

public class LoginRequest
{
    [Required(ErrorMessage = "AccountEmail is required")]
    [EmailAddress(ErrorMessage = "Invalid email format")]
    public string AccountEmail { get; set; } = string.Empty;
    [Required(ErrorMessage = "AccountPassword is required")]
    public string AccountPassword { get; set; } = string.Empty;
}
