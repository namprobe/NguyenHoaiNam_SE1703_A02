namespace FUNewsManagementSystem.BLL.DTOs.NewsArticle;

/// <summary>
/// Minimal author information for news articles (not exposing sensitive account data)
/// </summary>
public class NewsArticleAuthorInfo
{
    public int AccountID { get; set; }
    public string AccountName { get; set; } = string.Empty;
    public string AccountEmail { get; set; } = string.Empty;
}

