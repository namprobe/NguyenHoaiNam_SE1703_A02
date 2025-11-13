using FUNewsManagementSystem.BLL.Models;
using FUNewsManagementSystem.DAL.Enums;

namespace FUNewsManagementSystem.BLL.DTOs.Category;

public class CategoryFilter : BaseFilter
{
    public int? ParentCategoryID { get; set; }
    public Status? IsActive { get; set; }
}

