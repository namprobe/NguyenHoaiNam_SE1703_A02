using FUNewsManagementSystem.BLL.Models;
using FUNewsManagementSystem.DAL.Enums;

namespace FUNewsManagementSystem.BLL.DTOs.NewsArticle;

public class NewsArticleFilter : BaseFilter
{
    public int? CategoryID { get; set; }
    public int? CreatedByID { get; set; }
    public Status? NewsStatus { get; set; }
    public DateTime? CreatedFrom { get; set; }
    public DateTime? CreatedTo { get; set; }
    public int? TagID { get; set; } // Filter by tag
}

