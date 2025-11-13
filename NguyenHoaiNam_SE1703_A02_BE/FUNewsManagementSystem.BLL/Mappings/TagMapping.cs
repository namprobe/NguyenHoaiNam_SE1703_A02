using AutoMapper;
using FUNewsManagementSystem.BLL.DTOs.Tag;
using FUNewsManagementSystem.DAL.Entities;

namespace FUNewsManagementSystem.BLL.Mappings;

public class TagMapping : Profile
{
    public TagMapping()
    {
        CreateMap<Tag, TagResponse>();
    }
}


