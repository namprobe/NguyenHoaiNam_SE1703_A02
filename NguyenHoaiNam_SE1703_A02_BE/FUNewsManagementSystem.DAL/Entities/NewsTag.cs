namespace FUNewsManagementSystem.DAL.Entities;

public class NewsTag
{
    public int NewsID { get; set; }
    public int TagID { get; set; }
    public virtual NewsArticle NewsArticle { get; set; } = null!;
    public virtual Tag Tag { get; set; } = null!;
}