using AutoMapper;
using FUNewsManagementSystem.BLL.DTOs.SystemAccount;
using FUNewsManagementSystem.DAL.Entities;

namespace FUNewsManagementSystem.BLL.Mappings;

public class SystemAccountMapping : Profile
{
    public SystemAccountMapping()
    {
        CreateMap<SystemAccountRequest, SystemAccount>()
        .ForMember(dest => dest.AccountPassword, opt => opt.Ignore())
        .ForMember(dest => dest.AccountID, opt => opt.Ignore());
        
        CreateMap<SystemAccount, SystemAccountResponse>();
        
        CreateMap<CreateSystemAccountRequest, SystemAccount>()
        .ForMember(dest => dest.AccountPassword, opt => opt.Ignore())
        .ForMember(dest => dest.AccountID, opt => opt.Ignore());
        
        // Profile mappings
        CreateMap<SystemAccount, ProfileResponse>();
    }
}