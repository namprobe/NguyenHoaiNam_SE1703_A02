using System.ComponentModel.DataAnnotations;
using FUNewsManagementSystem.DAL.Enums;

namespace FUNewsManagementSystem.BLL.DTOs.SystemAccount;

public class SystemAccountRequest
{
    [Required(ErrorMessage = "Account name is required")]
    public string AccountName { get; set; } = null!;
    [Required(ErrorMessage = "Account email is required")]
    [EmailAddress(ErrorMessage = "Invalid email address")]
    public string AccountEmail { get; set; } = null!;
    [Required(ErrorMessage = "Account role is required")]
    [EnumDataType(typeof(AccountRole), ErrorMessage = "Invalid account role")]
    public AccountRole AccountRole { get; set; }
}