using FUNewsManagementSystem.BLL.DTOs.Category;
using FUNewsManagementSystem.DAL.Enums;

namespace FUNewsManagementSystem.BLL.DTOs.NewsArticle;

/// <summary>
/// Simplified DTO for news article list - only essential fields for display
/// </summary>
public class NewsArticleListItem
{
    public int NewsArticleID { get; set; }
    public string NewsTitle { get; set; } = string.Empty;
    public string Headline { get; set; } = string.Empty;
    public DateTime? CreatedDate { get; set; }
    public DateTime? ModifiedDate { get; set; }
    public Status NewsStatus { get; set; }
    
    // Basic author info
    public NewsArticleAuthorInfo? CreatedBy { get; set; }
    
    // Category info
    public CategoryItem? Category { get; set; }
}

