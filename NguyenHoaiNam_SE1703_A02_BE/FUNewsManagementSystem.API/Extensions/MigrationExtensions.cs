using Microsoft.EntityFrameworkCore;
using FUNewsManagementSystem.DAL.Context;

namespace FUNewsManagementSystem.API.Extensions;

public static class MigrationExtensions
{
    /// <summary>
    /// Tự động apply các migration pending cho FU News Management database
    /// </summary>
    /// <param name="app">IApplicationBuilder</param>
    /// <param name="logger">ILogger</param>
    /// <returns>Task</returns>
    public static async Task ApplyMigrationsAsync(this IApplicationBuilder app, ILogger logger)
    {
        try
        {
            using var scope = app.ApplicationServices.CreateScope();
            using var context = scope.ServiceProvider.GetRequiredService<FUNewsManagementContext>();

            logger.LogInformation("Starting FU News Management database migrations...");
            
            // Kiểm tra kết nối database với retry logic
            try
            {
                await RetryDatabaseConnectionAsync(context, "FUNewsManagement", logger);
                logger.LogInformation("Successfully connected to FU News Management database.");
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "Failed to connect to FU News Management database after multiple attempts!");
                throw;
            }

            // Apply pending migrations
            try
            {
                var pendingMigrations = await context.Database.GetPendingMigrationsAsync();
                var appliedMigrations = await context.Database.GetAppliedMigrationsAsync();

                logger.LogInformation(
                    "FU News DB: Found {PendingCount} pending migrations and {AppliedCount} previously applied migrations",
                    pendingMigrations.Count(),
                    appliedMigrations.Count());

                if (pendingMigrations.Any())
                {
                    logger.LogInformation("Applying pending migrations: {Migrations}", 
                        string.Join(", ", pendingMigrations));
                        
                    await context.Database.MigrateAsync();
                    logger.LogInformation("Successfully applied all pending migrations.");
                }
                else
                {
                    logger.LogInformation("No pending migrations found for FU News Management database.");
                }
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "An error occurred while applying migrations!");
                throw;
            }

            logger.LogInformation("FU News Management database migrations completed successfully.");
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "A problem occurred during database migrations!");
            throw;
        }
    }

    /// <summary>
    /// Thử kết nối database với retry logic
    /// </summary>
    /// <param name="context">DbContext</param>
    /// <param name="contextName">Tên context để log</param>
    /// <param name="logger">ILogger</param>
    /// <param name="maxRetries">Số lần thử tối đa</param>
    /// <param name="delaySeconds">Thời gian delay giữa các lần thử</param>
    /// <returns>Task</returns>
    private static async Task RetryDatabaseConnectionAsync(DbContext context, string contextName, 
        ILogger logger, int maxRetries = 3, int delaySeconds = 5)
    {
        for (int attempt = 1; attempt <= maxRetries; attempt++)
        {
            try
            {
                logger.LogInformation("Attempting to connect to {ContextName} database (attempt {Attempt}/{MaxRetries})...", 
                    contextName, attempt, maxRetries);
                
                // Test connection
                await context.Database.CanConnectAsync();
                logger.LogInformation("Successfully connected to {ContextName} database on attempt {Attempt}", 
                    contextName, attempt);
                return;
            }
            catch (Exception ex) when (attempt < maxRetries)
            {
                logger.LogWarning(ex, 
                    "Failed to connect to {ContextName} database on attempt {Attempt}. Retrying in {DelaySeconds} seconds...", 
                    contextName, attempt, delaySeconds);
                await Task.Delay(TimeSpan.FromSeconds(delaySeconds));
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "Failed to connect to {ContextName} database after {MaxRetries} attempts", 
                    contextName, maxRetries);
                throw;
            }
        }
    }

    /// <summary>
    /// Đảm bảo database được tạo nếu chưa tồn tại
    /// </summary>
    /// <param name="app">IApplicationBuilder</param>
    /// <param name="logger">ILogger</param>
    public static void EnsureDatabaseCreated(this IApplicationBuilder app, ILogger logger)
    {
        try
        {
            using var scope = app.ApplicationServices.CreateScope();
            using var context = scope.ServiceProvider.GetRequiredService<FUNewsManagementContext>();

            logger.LogInformation("Checking if FU News Management database exists...");
            
            if (context.Database.EnsureCreated())
            {
                logger.LogInformation("FU News Management database was created successfully.");
            }
            else
            {
                logger.LogInformation("FU News Management database already exists.");
            }
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "An error occurred while ensuring database exists!");
            throw;
        }
    }
}
