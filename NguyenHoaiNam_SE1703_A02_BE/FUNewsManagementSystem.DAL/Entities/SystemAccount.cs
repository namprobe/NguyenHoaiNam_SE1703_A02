using FUNewsManagementSystem.DAL.Enums;

namespace FUNewsManagementSystem.DAL.Entities
{
    public class SystemAccount
    {
        public int AccountID { get; set; }
        public string AccountName { get; set; } = string.Empty;
        public string AccountEmail { get; set; } = string.Empty;
        public AccountRole AccountRole { get; set; }
        public string AccountPassword { get; set; } = string.Empty;
        public virtual ICollection<NewsArticle> CreatedNewsArticles { get; set; } = new List<NewsArticle>();
    }
}