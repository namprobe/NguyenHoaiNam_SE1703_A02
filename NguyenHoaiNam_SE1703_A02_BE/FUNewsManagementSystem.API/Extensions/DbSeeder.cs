using FUNewsManagementSystem.BLL.Helpers;
using FUNewsManagementSystem.DAL.Context;
using FUNewsManagementSystem.DAL.Entities;
using FUNewsManagementSystem.DAL.Enums;
using Microsoft.EntityFrameworkCore;
using System.Security.Cryptography;
using System.Text;

namespace FUNewsManagementSystem.API.Extensions;

public static class DbSeeder
{
    /// <summary>
    /// Seed dữ liệu cơ bản cho FU News Management database
    /// </summary>
    /// <param name="app">IApplicationBuilder</param>
    /// <param name="logger">ILogger</param>
    /// <returns>Task</returns>
    public static async Task SeedDataAsync(this IApplicationBuilder app, ILogger logger)
    {
        try
        {
            using var scope = app.ApplicationServices.CreateScope();
            using var context = scope.ServiceProvider.GetRequiredService<FUNewsManagementContext>();
            var configuration = scope.ServiceProvider.GetRequiredService<IConfiguration>();

            // Kiểm tra xem có enable seeding không
            var seedingEnabled = configuration.GetValue<bool>("DataSeeding:EnableSeeding", true);
            if (!seedingEnabled)
            {
                logger.LogInformation("Data seeding is disabled in configuration.");
                return;
            }

            logger.LogInformation("Starting data seeding...");

            // Seed Admin Account
            await SeedAdminAccountAsync(context, configuration, logger);

            // Seed Sample Categories
            await SeedCategoriesAsync(context, configuration, logger);

            // Seed Sample Tags
            await SeedTagsAsync(context, configuration, logger);

            // Save changes
            var changesSaved = await context.SaveChangesAsync();
            if (changesSaved > 0)
            {
                logger.LogInformation("Data seeding completed successfully. {ChangesSaved} changes saved.", changesSaved);
            }
            else
            {
                logger.LogInformation("Data seeding completed. No new data was needed.");
            }
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "An error occurred during data seeding!");
            throw;
        }
    }

    /// <summary>
    /// Seed Admin Account
    /// </summary>
    private static async Task SeedAdminAccountAsync(FUNewsManagementContext context, IConfiguration configuration, ILogger logger)
    {
        var adminEmail = configuration.GetValue<string>("AdminAccount:Email", "admin@funews.com");
        var adminPassword = configuration.GetValue<string>("AdminAccount:Password", "Admin@123");
        var adminRole = configuration.GetValue<int>("AdminAccount:Role", 0); // 0 = Admin

        // Kiểm tra xem đã có admin chưa
        var existingAdmin = await context.SystemAccounts
            .FirstOrDefaultAsync(a => a.AccountEmail == adminEmail);

        if (existingAdmin != null)
        {
            logger.LogInformation("Admin account already exists: {Email}", existingAdmin.AccountEmail);
            return;
        }

        // Tạo admin account
        var adminAccount = new SystemAccount
        {
            AccountName = "Administrator",
            AccountEmail = adminEmail!,
            AccountPassword = PasswordHelper.HashPassword(adminPassword!),
            AccountRole = (AccountRole)adminRole
        };

        context.SystemAccounts.Add(adminAccount);
    }

    /// <summary>
    /// Seed Sample Categories
    /// </summary>
    private static async Task SeedCategoriesAsync(FUNewsManagementContext context, IConfiguration configuration, ILogger logger)
    {
        var seedSampleData = configuration.GetValue<bool>("DataSeeding:SeedSampleData", false);
        if (!seedSampleData)
        {
            logger.LogInformation("Sample data seeding is disabled.");
            return;
        }

        // Kiểm tra xem đã có categories chưa
        if (await context.Categories.AnyAsync())
        {
            logger.LogInformation("Categories already exist. Skipping category seeding.");
            return;
        }

        var categories = new List<Category>
        {
            new Category 
            { 
                CategoryName = "Technology", 
                CategoryDescription = "Technology news and updates",
                IsActive = Status.Active
            },
            new Category 
            { 
                CategoryName = "Education", 
                CategoryDescription = "Educational news and announcements",
                IsActive = Status.Active
            },
            new Category 
            { 
                CategoryName = "Sports", 
                CategoryDescription = "Sports news and events",
                IsActive = Status.Active
            },
            new Category 
            { 
                CategoryName = "Entertainment", 
                CategoryDescription = "Entertainment and culture news",
                IsActive = Status.Active
            },
            new Category 
            { 
                CategoryName = "Business", 
                CategoryDescription = "Business and finance news",
                IsActive = Status.Active
            }
        };

        context.Categories.AddRange(categories);
        logger.LogInformation("Created {Count} sample categories", categories.Count);
    }

    /// <summary>
    /// Seed Sample Tags
    /// </summary>
    private static async Task SeedTagsAsync(FUNewsManagementContext context, IConfiguration configuration, ILogger logger)
    {
        var seedSampleData = configuration.GetValue<bool>("DataSeeding:SeedSampleData", false);
        if (!seedSampleData)
        {
            return;
        }

        // Kiểm tra xem đã có tags chưa
        if (await context.Tags.AnyAsync())
        {
            logger.LogInformation("Tags already exist. Skipping tag seeding.");
            return;
        }

        var tags = new List<Tag>
        {
            new Tag { TagName = "Breaking News", Note = "Urgent breaking news" },
            new Tag { TagName = "Featured", Note = "Featured articles" },
            new Tag { TagName = "Trending", Note = "Trending topics" },
            new Tag { TagName = "Announcement", Note = "Official announcements" },
            new Tag { TagName = "Event", Note = "Event coverage" },
            new Tag { TagName = "Interview", Note = "Interview articles" },
            new Tag { TagName = "Opinion", Note = "Opinion pieces" },
            new Tag { TagName = "Analysis", Note = "In-depth analysis" },
            new Tag { TagName = "Tutorial", Note = "How-to guides" },
            new Tag { TagName = "Review", Note = "Product/Service reviews" }
        };

        context.Tags.AddRange(tags);
        logger.LogInformation("Created {Count} sample tags", tags.Count);
    }
}
