using FUNewsManagementSystem.BLL.DTOs.Tag;

namespace FUNewsManagementSystem.BLL.DTOs.NewsArticle;

/// <summary>
/// Full DTO for news article detail (GetById) - includes all fields
/// Inherits from NewsArticleListItem and adds content, source, IDs, and tags
/// </summary>
public class NewsArticleResponse : NewsArticleListItem
{
    // Full content fields (not needed in list)
    public string NewsContent { get; set; } = string.Empty;
    public string NewsSource { get; set; } = string.Empty;
    
    // Foreign key IDs (useful for forms/editing)
    public int CategoryID { get; set; }
    public int? CreatedByID { get; set; }
    public int? UpdatedByID { get; set; }
    
    // Tags (not needed in list view)
    public IEnumerable<TagResponse> Tags { get; set; } = new List<TagResponse>();
}


