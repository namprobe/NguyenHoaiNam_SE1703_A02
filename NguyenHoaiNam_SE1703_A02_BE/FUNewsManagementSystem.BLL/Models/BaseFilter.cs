using System.ComponentModel.DataAnnotations;

namespace FUNewsManagementSystem.BLL.Models;

public class BaseFilter
{
    private int _pageNumber = 1;
    private int _pageSize = 10;

    [Range(1, int.MaxValue, ErrorMessage = "Page number must be greater than 0")]
    public int PageNumber
    {
        get => _pageNumber;
        set => _pageNumber = value < 1 ? 1 : value;
    }

    [Range(1, 100, ErrorMessage = "Page size must be between 1 and 100")]
    public int PageSize
    {
        get => _pageSize;
        set => _pageSize = value < 1 ? 10 : (value > 100 ? 100 : value);
    }

    public string? SearchTerm { get; set; }
    public string? SortBy { get; set; }
    public bool IsAscending { get; set; } = true;
}

public static class BaseFilterExtensions
{
    /// <summary>
    /// Validate and sanitize filter parameters
    /// </summary>
    public static void Validate(this BaseFilter filter)
    {
        // Ensure page number is at least 1
        if (filter.PageNumber < 1)
            filter.PageNumber = 1;

        // Ensure page size is between 1 and 100
        if (filter.PageSize < 1)
            filter.PageSize = 10;
        else if (filter.PageSize > 100)
            filter.PageSize = 100;

        // Trim search term
        if (!string.IsNullOrWhiteSpace(filter.SearchTerm))
            filter.SearchTerm = filter.SearchTerm.Trim();
    }
}