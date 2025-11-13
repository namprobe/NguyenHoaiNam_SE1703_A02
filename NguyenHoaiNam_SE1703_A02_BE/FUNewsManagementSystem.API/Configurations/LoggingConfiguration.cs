namespace FUNewsManagementSystem.API.Configurations;

public static class LoggingConfiguration
{
    /// <summary>
    /// Configure logging with file output
    /// All log levels are centrally managed in appsettings.json
    /// </summary>
    public static WebApplicationBuilder AddLoggingConfiguration(this WebApplicationBuilder builder)
    {
        // Clear default providers
        builder.Logging.ClearProviders();
        
        // Add console logging
        builder.Logging.AddConsole();
        
        // Add file logging
        builder.Logging.AddFile(
            "Logs/funews-{Date}.txt",
            fileSizeLimitBytes: 10 * 1024 * 1024,  // 10 MB size limit
            retainedFileCountLimit: 30);  // Keep logs for 30 days
        
        // Apply log levels from appsettings.json (Logging:LogLevel section)
        builder.Logging.AddConfiguration(builder.Configuration.GetSection("Logging"));
        
        return builder;
    }
    
    /// <summary>
    /// Create startup logger for Program.cs
    /// Uses the same configuration from appsettings.json
    /// </summary>
    public static ILogger CreateStartupLogger(IConfiguration configuration)
    {
        return LoggerFactory.Create(builder => 
        {
            builder.AddConsole();
            
            builder.AddFile(
                "Logs/funews-{Date}.txt",
                fileSizeLimitBytes: 10 * 1024 * 1024,
                retainedFileCountLimit: 30);
            
            // Apply log levels from appsettings.json
            builder.AddConfiguration(configuration.GetSection("Logging"));
        }).CreateLogger("Program");
    }
}
