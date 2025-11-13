using System.Linq.Expressions;
using FUNewsManagementSystem.BLL.DTOs.Category;
using FUNewsManagementSystem.BLL.Helpers;
using FUNewsManagementSystem.DAL.Entities;

namespace FUNewsManagementSystem.BLL.QueryBuilders;

public static class CategoryQueryBuilder
{
    public static Expression<Func<Category, bool>> BuildPredicate(this CategoryFilter filter)
    {
        var predicate = PredicateBuilder.True<Category>();

        // Parent category filter
        if (filter.ParentCategoryID.HasValue)
        {
            predicate = predicate.CombineAnd(x => x.ParentCategoryID == filter.ParentCategoryID.Value);
        }

        // Status filter
        if (filter.IsActive.HasValue)
        {
            predicate = predicate.CombineAnd(x => x.IsActive == filter.IsActive.Value);
        }

        // Search term (name, description)
        if (!string.IsNullOrWhiteSpace(filter.SearchTerm))
        {
            var searchPredicate = PredicateBuilder.False<Category>();
            searchPredicate = searchPredicate.CombineOr(x => x.CategoryName.Contains(filter.SearchTerm));
            searchPredicate = searchPredicate.CombineOr(x => x.CategoryDescription != null && x.CategoryDescription.Contains(filter.SearchTerm));
            predicate = predicate.CombineAnd(searchPredicate);
        }

        return predicate;
    }

    public static Expression<Func<Category, object>> BuildOrderBy(this CategoryFilter filter)
    {
        if (string.IsNullOrWhiteSpace(filter.SortBy))
            return x => x.CategoryID; // Default: CategoryID descending

        return filter.SortBy.ToLowerInvariant() switch
        {
            "name" or "categoryname" => x => x.CategoryName,
            "categoryid" or "id" => x => x.CategoryID,
            _ => x => x.CategoryID // Fallback
        };
    }
}

