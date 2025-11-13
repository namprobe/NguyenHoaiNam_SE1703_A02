using AutoMapper;
using FUNewsManagementSystem.BLL.DTOs.Category;
using FUNewsManagementSystem.DAL.Entities;

namespace FUNewsManagementSystem.BLL.Mappings;

public class CategoryMapping : Profile
{
    public CategoryMapping()
    {
        // Category entity -> CategoryItem (minimal info)
        CreateMap<Category, CategoryItem>();

        // Category entity -> CategoryResponse (full info with nested objects)
        CreateMap<Category, CategoryResponse>()
            .IncludeBase<Category, CategoryItem>() // Kế thừa mapping từ base
            .ForMember(dest => dest.ParentCategory, opt => opt.MapFrom(src => src.ParentCategory)) // Category -> CategoryItem
            .ForMember(dest => dest.SubCategories, opt => opt.MapFrom(src => src.SubCategories)); // ICollection<Category> -> IEnumerable<CategoryItem>

        // Request -> Entity
        CreateMap<CategoryRequest, Category>()
            .ForMember(dest => dest.CategoryID, opt => opt.Ignore())
            .ForMember(dest => dest.ParentCategory, opt => opt.Ignore())
            .ForMember(dest => dest.SubCategories, opt => opt.Ignore())
            .ForMember(dest => dest.NewsArticles, opt => opt.Ignore());
    }
}


