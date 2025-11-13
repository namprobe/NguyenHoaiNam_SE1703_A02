using AutoMapper;
using FUNewsManagementSystem.BLL.DTOs.NewsArticle;
using FUNewsManagementSystem.DAL.Entities;

namespace FUNewsManagementSystem.BLL.Mappings;

public class NewsArticleMapping : Profile
{
    public NewsArticleMapping()
    {
        // SystemAccount -> NewsArticleAuthorInfo (minimal info only)
        CreateMap<SystemAccount, NewsArticleAuthorInfo>();
        
        // NewsArticle entity -> NewsArticleListItem (for paginated lists)
        CreateMap<NewsArticle, NewsArticleListItem>()
            .ForMember(dest => dest.CreatedBy, opt => opt.MapFrom(src => src.CreatedBy)) // SystemAccount -> NewsArticleAuthorInfo
            .ForMember(dest => dest.Category, opt => opt.MapFrom(src => src.Category)); // Category -> CategoryItem
        
        // NewsArticle entity -> NewsArticleResponse (for detail view)
        // Note: Inherits from NewsArticleListItem, so base fields are automatically mapped
        CreateMap<NewsArticle, NewsArticleResponse>()
            .IncludeBase<NewsArticle, NewsArticleListItem>() // Include base mapping
            .ForMember(dest => dest.Tags, opt => opt.MapFrom(src => src.NewsTags.Select(nt => nt.Tag))); // ICollection<NewsTag> -> IEnumerable<TagResponse> via Tag
        
        // Request -> Entity
        CreateMap<NewsArticleRequest, NewsArticle>()
            .ForMember(dest => dest.NewsArticleID, opt => opt.Ignore())
            .ForMember(dest => dest.CreatedDate, opt => opt.Ignore())
            .ForMember(dest => dest.CreatedByID, opt => opt.Ignore())
            .ForMember(dest => dest.UpdatedByID, opt => opt.Ignore())
            .ForMember(dest => dest.ModifiedDate, opt => opt.Ignore())
            .ForMember(dest => dest.CreatedBy, opt => opt.Ignore())
            .ForMember(dest => dest.Category, opt => opt.Ignore())
            .ForMember(dest => dest.NewsTags, opt => opt.Ignore());
    }
}


