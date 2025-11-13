using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Microsoft.Extensions.Configuration;

namespace FUNewsManagementSystem.DAL.Context;

/// <summary>
/// Factory for creating DbContext instances at design time (for migrations)
/// </summary>
public class FUNewsManagementContextFactory : IDesignTimeDbContextFactory<FUNewsManagementContext>
{
    public FUNewsManagementContext CreateDbContext(string[] args)
    {
        var optionsBuilder = new DbContextOptionsBuilder<FUNewsManagementContext>();
        
        // Đọc connection string từ appsettings.json của API project
        var apiPath = Path.Combine(Directory.GetCurrentDirectory(), "..", "FUNewsManagementSystem.API");
        
        var configuration = new ConfigurationBuilder()
            .SetBasePath(apiPath)
            .AddJsonFile("appsettings.json", optional: false, reloadOnChange: false)
            .AddJsonFile("appsettings.Development.json", optional: true, reloadOnChange: false)
            .Build();

        var connectionString = configuration.GetConnectionString("DefaultConnection");
        
        if (string.IsNullOrEmpty(connectionString))
        {
            throw new InvalidOperationException(
                "Connection string 'DefaultConnection' not found. Make sure appsettings.json exists in FUNewsManagementSystem.API project.");
        }

        optionsBuilder.UseSqlServer(connectionString, 
            sqlOptions => sqlOptions.MigrationsAssembly("FUNewsManagementSystem.DAL"));

        return new FUNewsManagementContext(optionsBuilder.Options);
    }
}
