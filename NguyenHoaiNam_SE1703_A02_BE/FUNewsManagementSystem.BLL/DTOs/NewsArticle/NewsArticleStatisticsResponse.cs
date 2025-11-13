namespace FUNewsManagementSystem.BLL.DTOs.NewsArticle;

/// <summary>
/// DTO for OData statistics queries with grouping and aggregation
/// </summary>
public class NewsArticleStatisticsResponse
{
    public int NewsArticleID { get; set; }
    public string NewsTitle { get; set; } = string.Empty;
    public DateTime? CreatedDate { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public string AuthorName { get; set; } = string.Empty;
    public string NewsStatus { get; set; } = string.Empty;
}

/// <summary>
/// DTO for grouped statistics by category
/// </summary>
public class CategoryStatistics
{
    public string CategoryName { get; set; } = string.Empty;
    public int TotalArticles { get; set; }
    public int ActiveArticles { get; set; }
    public int InactiveArticles { get; set; }
}

/// <summary>
/// DTO for grouped statistics by author
/// </summary>
public class AuthorStatistics
{
    public string AuthorName { get; set; } = string.Empty;
    public int TotalArticles { get; set; }
    public int ActiveArticles { get; set; }
    public int InactiveArticles { get; set; }
}

/// <summary>
/// DTO for grouped statistics by date
/// </summary>
public class DateStatistics
{
    public DateTime Date { get; set; }
    public int TotalArticles { get; set; }
}

