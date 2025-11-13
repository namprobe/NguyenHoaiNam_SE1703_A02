using System.Linq.Expressions;
using FUNewsManagementSystem.BLL.DTOs.NewsArticle;
using FUNewsManagementSystem.BLL.Helpers;
using FUNewsManagementSystem.DAL.Entities;

namespace FUNewsManagementSystem.BLL.QueryBuilders;

public static class NewsArticleQueryBuilder
{
    public static Expression<Func<NewsArticle, bool>> BuildPredicate(this NewsArticleFilter filter)
    {
        var predicate = PredicateBuilder.True<NewsArticle>();

        // Category filter
        if (filter.CategoryID.HasValue)
        {
            predicate = predicate.CombineAnd(x => x.CategoryID == filter.CategoryID.Value);
        }

        // Tag filter (many-to-many relationship via NewsTag)
        if (filter.TagID.HasValue)
        {
            predicate = predicate.CombineAnd(x => x.NewsTags.Any(nt => nt.TagID == filter.TagID.Value));
        }

        // Created by filter
        if (filter.CreatedByID.HasValue)
        {
            predicate = predicate.CombineAnd(x => x.CreatedByID == filter.CreatedByID.Value);
        }

        // Status filter
        if (filter.NewsStatus.HasValue)
        {
            predicate = predicate.CombineAnd(x => x.NewsStatus == filter.NewsStatus.Value);
        }

        // Date range filter
        if (filter.CreatedFrom.HasValue)
        {
            predicate = predicate.CombineAnd(x => x.CreatedDate >= filter.CreatedFrom.Value);
        }

        if (filter.CreatedTo.HasValue)
        {
            predicate = predicate.CombineAnd(x => x.CreatedDate <= filter.CreatedTo.Value);
        }

        // Search term (title, content, source)
        if (!string.IsNullOrWhiteSpace(filter.SearchTerm))
        {
            var searchPredicate = PredicateBuilder.False<NewsArticle>();
            searchPredicate = searchPredicate.CombineOr(x => x.NewsTitle.Contains(filter.SearchTerm));
            searchPredicate = searchPredicate.CombineOr(x => x.NewsContent.Contains(filter.SearchTerm));
            searchPredicate = searchPredicate.CombineOr(x => x.NewsSource.Contains(filter.SearchTerm));
            predicate = predicate.CombineAnd(searchPredicate);
        }

        return predicate;
    }

    public static Expression<Func<NewsArticle, object>> BuildOrderBy(this NewsArticleFilter filter)
    {
        if (string.IsNullOrWhiteSpace(filter.SortBy))
            return x => x.CreatedDate!; // Default: CreatedDate descending

        return filter.SortBy.ToLowerInvariant() switch
        {
            "title" => x => x.NewsTitle,
            "createdate" or "createddate" => x => x.CreatedDate!,
            "modifieddate" => x => x.ModifiedDate!,
            "category" => x => x.CategoryID,
            "status" => x => x.NewsStatus,
            _ => x => x.CreatedDate! // Fallback
        };
    }
}

