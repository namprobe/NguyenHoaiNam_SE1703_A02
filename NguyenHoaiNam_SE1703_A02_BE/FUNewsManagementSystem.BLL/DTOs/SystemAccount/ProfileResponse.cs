using FUNewsManagementSystem.DAL.Enums;

namespace FUNewsManagementSystem.BLL.DTOs.SystemAccount;

public class ProfileResponse
{
    public int AccountID { get; set; }
    public string AccountName { get; set; } = string.Empty;
    public string AccountEmail { get; set; } = string.Empty;
    public AccountRole AccountRole { get; set; }
    public string RoleName => AccountRole.ToString();
}

