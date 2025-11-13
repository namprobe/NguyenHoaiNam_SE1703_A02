using FUNewsManagementSystem.API.Attributes;
using FUNewsManagementSystem.DAL.Context;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using Microsoft.AspNetCore.OData;
using FUNewsManagementSystem.DAL.Interfaces;
using FUNewsManagementSystem.DAL.Implements;
using FUNewsManagementSystem.BLL.Interfaces;
using FUNewsManagementSystem.BLL.Implements;
using Microsoft.OData.ModelBuilder;
using FUNewsManagementSystem.DAL.Entities;
using AutoMapper;
using System.Reflection;
using FUNewsManagementSystem.BLL.Mappings;

namespace FUNewsManagementSystem.API.Configurations;

public static class ServiceConfiguration
{
    /// <summary>
    /// Configure all application services
    /// </summary>
    public static IServiceCollection ConfigureApplicationServices(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        //register AutoMapper
        var mapperConfig = new MapperConfiguration(cfg =>
        {
    
            // Và tự động quét tất cả Profile trong assembly này    
            cfg.AddMaps(Assembly.GetAssembly(typeof(SystemAccountMapping)));
        });
        IMapper mapper = mapperConfig.CreateMapper();
        services.AddSingleton(mapper);
        // Database
        services.ConfigureDatabase(configuration);

        // JWT Authentication
        services.AddJwtConfiguration(configuration);

        // CORS
        services.AddCorsConfiguration(configuration);

        // Repositories
        services.ConfigureRepositories();

        // Business Services
        services.ConfigureBusinessServices();

        // Controllers with JSON options and Validation Filter
        services.AddControllers(options =>
            {
                // Add global validation filter
                options.Filters.Add<ValidationFilter>();
            })
            .AddJsonOptions(options =>
            {
                // CamelCase naming policy
                options.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
                options.JsonSerializerOptions.DictionaryKeyPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
                options.JsonSerializerOptions.WriteIndented = true;

                // Enums as numbers (0, 1) for consistent client-side mapping
                // Removed JsonStringEnumConverter to serialize enums as integers
            })
            .ConfigureApiBehaviorOptions(options =>
                {
                    // Disable automatic 400 response for model validation errors
                    options.SuppressModelStateInvalidFilter = true;

                })
                .AddOData(options => options
                    .Select()
                    .Filter()
                    .OrderBy()
                    .Expand()
                    .Count()
                    .SetMaxTop(100)
                    .AddRouteComponents("api", GetEdmModel()));

        // HttpContextAccessor for accessing HttpContext in services
        services.AddHttpContextAccessor();

        // API Explorer & Swagger
        services.AddEndpointsApiExplorer();
        services.AddSwaggerConfiguration();

        return services;
    }
    /// <summary>
    /// Configure Database Context
    /// </summary>
    public static IServiceCollection ConfigureDatabase(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddDbContext<FUNewsManagementContext>(options =>
        {
            options.UseSqlServer(configuration.GetConnectionString("DefaultConnection"),
                sqlOptions =>
                {
                    sqlOptions.MigrationsAssembly("FUNewsManagementSystem.DAL");
                    sqlOptions.EnableRetryOnFailure(
                        maxRetryCount: 5,
                        maxRetryDelay: TimeSpan.FromSeconds(30),
                        errorNumbersToAdd: null);
                });

            // Tắt hoàn toàn logging EF Core
            options.EnableSensitiveDataLogging(false);
            options.EnableDetailedErrors(false);
            options.EnableServiceProviderCaching(true);

            // Tắt tất cả warnings của EF Core
            options.ConfigureWarnings(warnings =>
            {
                warnings.Ignore(Microsoft.EntityFrameworkCore.Diagnostics.RelationalEventId.AmbientTransactionWarning);
                warnings.Ignore(Microsoft.EntityFrameworkCore.Diagnostics.CoreEventId.FirstWithoutOrderByAndFilterWarning);
                warnings.Ignore(Microsoft.EntityFrameworkCore.Diagnostics.CoreEventId.RowLimitingOperationWithoutOrderByWarning);
            });
        });

        // Register FUNewsManagementContext as DbContext for GenericRepository
        services.AddScoped<DbContext>(provider => provider.GetRequiredService<FUNewsManagementContext>());

        return services;
    }

    /// <summary>
    /// Configure Repositories (DAL)
    /// </summary>
    public static IServiceCollection ConfigureRepositories(this IServiceCollection services)
    {
        // Đăng ký repositories ở đây khi đã tạo
        services.AddScoped(typeof(IGenericRepository<>), typeof(GenericRepository<>));
        services.AddScoped<IUnitOfWork, UnitOfWork>();
        return services;
    }

    /// <summary>
    /// Configure Business Services (BLL)
    /// </summary>
    public static IServiceCollection ConfigureBusinessServices(this IServiceCollection services)
    {
        // Đăng ký services ở đây khi đã tạo
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<ICategoryService, CategoryService>();
        services.AddScoped<INewsArticleService, NewsArticleService>();
        services.AddScoped<ITagService, TagService>();
        services.AddScoped<ISystemAccountService, SystemAccountService>();

        return services;
    }

    /// <summary>
    /// Configure OData EDM (Entity Data Model)
    /// </summary>
    private static Microsoft.OData.Edm.IEdmModel GetEdmModel()
    {
        var builder = new ODataConventionModelBuilder();
        
        // Configure entity types with explicit keys (vì naming pattern không chuẩn)
        builder.EntityType<SystemAccount>().HasKey(e => e.AccountID);
        builder.EntityType<Category>().HasKey(e => e.CategoryID);
        builder.EntityType<NewsArticle>().HasKey(e => e.NewsArticleID);
        builder.EntityType<Tag>().HasKey(e => e.TagID);
        
        // Configure entity sets with lowercase kebab-case routes
        builder.EntitySet<SystemAccount>("system-accounts");
        builder.EntitySet<Category>("categories");
        builder.EntitySet<NewsArticle>("news-articles");
        builder.EntitySet<Tag>("tags");
        
        return builder.GetEdmModel();
    }
}
