namespace FUNewsManagementSystem.DAL.Entities
{
    public class Tag
    {
        public int TagID { get; set; }
        public string TagName { get; set; } = string.Empty;
        public string? Note { get; set; }
        
        // Many-to-many relationship (PRACTICAL approach - following diagram)
        public virtual ICollection<NewsTag> NewsTags { get; set; } = new List<NewsTag>();
    }
}