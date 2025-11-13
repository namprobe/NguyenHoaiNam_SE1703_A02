using System.ComponentModel.DataAnnotations;
using FUNewsManagementSystem.DAL.Enums;

namespace FUNewsManagementSystem.BLL.DTOs.SystemAccount;

public class CreateSystemAccountRequest : SystemAccountRequest
{
    [Required(ErrorMessage = "Account password is required")]
    [MinLength(8, ErrorMessage = "Password must be at least 8 characters long")]
    public string AccountPassword { get; set; } = null!;
    [Required(ErrorMessage = "Confirm password is required")]
    [Compare("AccountPassword", ErrorMessage = "Passwords do not match")]
    public string ConfirmPassword { get; set; } = null!;
}