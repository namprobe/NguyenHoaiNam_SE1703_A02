using FUNewsManagementSystem.DAL.Enums;

namespace FUNewsManagementSystem.BLL.DTOs.Category;

public class CategoryResponse : CategoryItem
{
    public Status IsActive { get; set; }
    public string? CategoryDescription { get; set; }
    public int? ParentCategoryID { get; set; }
    public CategoryItem? ParentCategory { get; set; }
    public IEnumerable<CategoryItem>? SubCategories { get; set; }
}


