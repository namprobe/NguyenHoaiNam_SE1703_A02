using FUNewsManagementSystem.API.Attributes;
using FUNewsManagementSystem.API.Configurations;
using FUNewsManagementSystem.API.Extensions;
using FUNewsManagementSystem.API.Middlewares;

namespace FUNewsManagementSystem.API
{
    public class Program
    {
        public static async Task Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            // Configure logging
            builder.AddLoggingConfiguration();

            // Configure all application services
            builder.Services.ConfigureApplicationServices(builder.Configuration);

            var app = builder.Build();

            // Get logger
            var logger = app.Services.GetRequiredService<ILogger<Program>>();

            // Auto Migration (if enabled)
            var autoMigrationEnabled = builder.Configuration.GetValue<bool>("AutoMigration:Enabled", true);
            if (autoMigrationEnabled)
            {
                logger.LogInformation("Auto-migration is enabled. Applying pending migrations...");
                await app.ApplyMigrationsAsync(logger);
            }
            else
            {
                logger.LogWarning("Auto-migration is disabled. Please run migrations manually.");
            }

            // Seed Data (if enabled)
            var seedingEnabled = builder.Configuration.GetValue<bool>("DataSeeding:EnableSeeding", true);
            if (seedingEnabled)
            {
                logger.LogInformation("Data seeding is enabled. Seeding database...");
                await app.SeedDataAsync(logger);
            }
            else
            {
                logger.LogInformation("Data seeding is disabled.");
            }

            // Configure the HTTP request pipeline
            
            // Global Exception Handling - Must be first
            app.UseGlobalExceptionHandling();
            
            app.UseSwaggerConfiguration(app.Environment);

            // Only use HTTPS redirection in Production
            if (!app.Environment.IsDevelopment())
            {
                app.UseHttpsRedirection();
            }

            // CORS - must be before Authentication
            app.UseCorsConfiguration();

            // Authentication & Authorization
            app.UseAuthentication();
            app.UseAuthorization();

            app.MapControllers();

            logger.LogInformation("🚀 FU News Management System API started successfully!");
            


            await app.RunAsync();
        }
    }
}
