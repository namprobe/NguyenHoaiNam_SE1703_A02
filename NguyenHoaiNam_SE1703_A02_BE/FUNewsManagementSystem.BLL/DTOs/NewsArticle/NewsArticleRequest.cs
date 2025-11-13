using System.ComponentModel.DataAnnotations;
using FUNewsManagementSystem.DAL.Enums;

namespace FUNewsManagementSystem.BLL.DTOs.NewsArticle;

public class NewsArticleRequest
{
    [Required(ErrorMessage = "News title is required")]
    [MaxLength(200, ErrorMessage = "News title cannot exceed 200 characters")]
    public string NewsTitle { get; set; } = string.Empty;
    
    [Required(ErrorMessage = "Headline is required")]
    [MaxLength(500, ErrorMessage = "Headline cannot exceed 500 characters")]
    public string Headline { get; set; } = string.Empty;
    
    [Required(ErrorMessage = "News content is required")]
    public string NewsContent { get; set; } = string.Empty;
    
    [Required(ErrorMessage = "News source is required")]
    public string NewsSource { get; set; } = string.Empty;
    
    [Required(ErrorMessage = "Category ID is required")]
    public int CategoryID { get; set; }
    
    [Required(ErrorMessage = "News status is required")]
    [EnumDataType(typeof(Status), ErrorMessage = "Invalid news status")]
    public Status NewsStatus { get; set; }
    
    // Tag IDs to associate with this news article
    public List<int>? TagIDs { get; set; }
}

