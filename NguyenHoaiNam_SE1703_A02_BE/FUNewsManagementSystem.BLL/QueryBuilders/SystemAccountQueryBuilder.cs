using System.Linq.Expressions;
using FUNewsManagementSystem.BLL.DTOs.SystemAccount;
using FUNewsManagementSystem.BLL.Helpers;
using FUNewsManagementSystem.DAL.Entities;

namespace FUNewsManagementSystem.BLL.QueryBuilders;

public static class SystemAccountQueryBuilder
{
    public static Expression<Func<SystemAccount, bool>> BuildPredicate(this SystemAccountFilter filter)
    {
        var predicate = PredicateBuilder.True<SystemAccount>();

        // Role filter
        if (filter.AccountRole.HasValue)
        {
            predicate = predicate.CombineAnd(x => x.AccountRole == filter.AccountRole.Value);
        }

        // Search term (name, email)
        if (!string.IsNullOrWhiteSpace(filter.SearchTerm))
        {
            var searchPredicate = PredicateBuilder.False<SystemAccount>();
            searchPredicate = searchPredicate.CombineOr(x => x.AccountName.Contains(filter.SearchTerm));
            searchPredicate = searchPredicate.CombineOr(x => x.AccountEmail.Contains(filter.SearchTerm));
            predicate = predicate.CombineAnd(searchPredicate);
        }

        return predicate;
    }

    public static Expression<Func<SystemAccount, object>> BuildOrderBy(this SystemAccountFilter filter)
    {
        if (string.IsNullOrWhiteSpace(filter.SortBy))
            return x => x.AccountID; // Default: AccountID descending

        return filter.SortBy.ToLowerInvariant() switch
        {
            "name" or "accountname" => x => x.AccountName,
            "email" or "accountemail" => x => x.AccountEmail,
            "role" or "accountrole" => x => x.AccountRole,
            "accountid" or "id" => x => x.AccountID,
            _ => x => x.AccountID // Fallback
        };
    }
}

