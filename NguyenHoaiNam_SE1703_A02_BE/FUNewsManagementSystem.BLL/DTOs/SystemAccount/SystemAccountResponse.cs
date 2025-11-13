using FUNewsManagementSystem.DAL.Enums;

namespace FUNewsManagementSystem.BLL.DTOs.SystemAccount;

public class SystemAccountResponse
{
    public int AccountID { get; set; }
    public string AccountName { get; set; } = null!;
    public string AccountEmail { get; set; } = null!;
    public AccountRole AccountRole { get; set; } 
}