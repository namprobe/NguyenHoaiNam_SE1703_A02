using FUNewsManagementSystem.DAL.Enums;

namespace FUNewsManagementSystem.DAL.Entities
{
    public class NewsArticle
    {
        public int NewsArticleID { get; set; }
        public string NewsTitle { get; set; } = string.Empty;
        public string Headline { get; set; } = string.Empty;
        public DateTime? CreatedDate { get; set; }
        public string NewsContent { get; set; } = string.Empty;
        public string NewsSource { get; set; } = string.Empty;
        public int CategoryID { get; set; }
        public Status NewsStatus { get; set; }
        public int? CreatedByID { get; set; }
        public int? UpdatedByID { get; set; }
        public DateTime? ModifiedDate { get; set; }
        public virtual SystemAccount? CreatedBy { get; set; }
        public virtual Category Category { get; set; } = null!;
        
        // Many-to-many relationship (PRACTICAL approach - following diagram)
        public virtual ICollection<NewsTag> NewsTags { get; set; } = new List<NewsTag>();
    }
}