using System.ComponentModel.DataAnnotations;
using FUNewsManagementSystem.DAL.Enums;

namespace FUNewsManagementSystem.BLL.DTOs.Category;

public class CategoryRequest
{
    [Required(ErrorMessage = "Category name is required")]
    public string CategoryName { get; set; } = string.Empty;
    public string? CategoryDescription { get; set; }
    public int? ParentCategoryID { get; set; }
    [Required(ErrorMessage = "Is active is required")]
    [EnumDataType(typeof(Status), ErrorMessage = "Invalid status")]
    public Status IsActive { get; set; }
}