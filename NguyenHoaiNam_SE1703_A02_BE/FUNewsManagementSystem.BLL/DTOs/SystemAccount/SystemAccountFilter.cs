using FUNewsManagementSystem.BLL.Models;
using FUNewsManagementSystem.DAL.Enums;

namespace FUNewsManagementSystem.BLL.DTOs.SystemAccount;

public class SystemAccountFilter : BaseFilter
{
    public AccountRole? AccountRole { get; set; }
}

