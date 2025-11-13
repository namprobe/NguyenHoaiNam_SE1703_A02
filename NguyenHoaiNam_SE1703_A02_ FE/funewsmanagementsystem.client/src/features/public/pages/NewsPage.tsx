import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { newsArticleService } from "@/entities/news-articles/services/news-article-service";
import type { NewsArticleListItem } from "@/entities/news-articles/types/news-article";
import { categoryService } from "@/entities/categories/services/category-service";
import type { CategoryResponse } from "@/entities/categories/types/category";
import { tagService } from "@/entities/tags/services/tag-service";
import type { TagResponse } from "@/entities/tags/types/tag";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Select } from "@/shared/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Badge } from "@/shared/ui/badge";
import { toast } from "sonner";
import { useAuthIsAuthenticated, useAuthRole } from "@/entities/auth/stores/auth-store";
import { AccountRole } from "@/shared/types/common";

export function NewsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const isAuthenticated = useAuthIsAuthenticated();
  const role = useAuthRole();

  const [articles, setArticles] = useState<NewsArticleListItem[]>([]);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [tags, setTags] = useState<TagResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalItems, setTotalItems] = useState(0);

  // Filter states from URL params
  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "");
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("categoryId") || "");
  const [selectedTag, setSelectedTag] = useState(searchParams.get("tagId") || "");
  const [sortBy, setSortBy] = useState(searchParams.get("sortBy") || "createdate");
  const [isAscending, setIsAscending] = useState(searchParams.get("order") === "asc");
  const [pageNumber, setPageNumber] = useState(Number(searchParams.get("page")) || 1);
  const pageSize = 12; // 12 articles per page for card grid layout

  // Fetch categories and tags for filters
  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const [categoriesResult, tagsResult] = await Promise.all([
          categoryService.getList({ pageNumber: 1, pageSize: 100 }),
          tagService.getAll(),
        ]);

        if (categoriesResult.isSuccess && categoriesResult.data) {
          setCategories(categoriesResult.data.items.filter((c: CategoryResponse) => c.isActive === 1));
        }

        if (tagsResult.isSuccess && tagsResult.data) {
          setTags(tagsResult.data);
        }
      } catch (err) {
        console.error("Error fetching filters:", err);
      }
    };
    fetchFilters();
  }, []);

  // Fetch articles
  useEffect(() => {
    const fetchArticles = async () => {
      try {
        setLoading(true);
        const result = await newsArticleService.getList({
          pageNumber,
          pageSize,
          searchTerm: searchTerm || undefined,
          categoryId: selectedCategory ? Number(selectedCategory) : undefined,
          tagId: selectedTag ? Number(selectedTag) : undefined,
          sortBy,
          isAscending,
        });

        if (result.isSuccess && result.data) {
          setArticles(result.data.items);
          setTotalItems(result.data.totalItems);
        }
      } catch (err) {
        toast.error("Failed to load news articles");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
  }, [pageNumber, pageSize, searchTerm, selectedCategory, selectedTag, sortBy, isAscending]);

  // Update URL params when filters change
  useEffect(() => {
    const params: Record<string, string> = {};
    if (searchTerm) params.search = searchTerm;
    if (selectedCategory) params.categoryId = selectedCategory;
    if (selectedTag) params.tagId = selectedTag;
    if (sortBy !== "createdate") params.sortBy = sortBy;
    if (isAscending) params.order = "asc";
    if (pageNumber > 1) params.page = pageNumber.toString();
    setSearchParams(params);
  }, [searchTerm, selectedCategory, selectedTag, sortBy, isAscending, pageNumber, setSearchParams]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPageNumber(1); // Reset to first page on new search
  };

  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value);
    setPageNumber(1);
  };

  const handleTagChange = (value: string) => {
    setSelectedTag(value);
    setPageNumber(1);
  };

  const handleArticleClick = (id: number) => {
    navigate(`/news/${id}`);
  };

  const handleLoginClick = () => {
    navigate("/login");
  };

  const handleDashboardClick = () => {
    if (role === AccountRole.Admin) navigate("/admin");
    else if (role === AccountRole.Staff) navigate("/staff");
    else if (role === AccountRole.Lecturer) navigate("/lecturer");
  };

  const formatDate = (dateString?: string | null) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const totalPages = Math.ceil(totalItems / pageSize);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-blue-600">FU News</h1>
              <Badge variant="outline">Public</Badge>
            </div>
            <div className="flex items-center gap-2">
              {isAuthenticated ? (
                <Button onClick={handleDashboardClick} variant="outline">
                  Go to Dashboard
                </Button>
              ) : (
                <Button onClick={handleLoginClick}>Login</Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Page Title */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Latest News & Articles</h2>
          <p className="text-muted-foreground">
            Browse the latest news articles and updates from FU News Management System
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <form onSubmit={handleSearch} className="flex flex-col gap-4">
              <div className="flex flex-col md:flex-row gap-4">
                <Input
                  placeholder="Search articles..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="flex-1"
                />
                <Button type="submit" disabled={loading} className="md:w-auto">
                  {loading ? "Searching..." : "Search"}
                </Button>
              </div>
              <div className="flex flex-col md:flex-row gap-4">
                <Select
                  value={selectedCategory}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  options={[
                    { value: "", label: "All Categories" },
                    ...categories.map((cat) => ({
                      value: cat.categoryID.toString(),
                      label: cat.categoryName,
                    })),
                  ]}
                  className="flex-1"
                />
                <Select
                  value={selectedTag}
                  onChange={(e) => handleTagChange(e.target.value)}
                  options={[
                    { value: "", label: "All Tags" },
                    ...tags.map((tag) => ({
                      value: tag.tagID.toString(),
                      label: tag.tagName,
                    })),
                  ]}
                  className="flex-1"
                />
              </div>
              <div className="flex flex-col md:flex-row gap-4">
                <Select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setPageNumber(1);
                  }}
                  options={[
                    { value: "createdate", label: "Date Created" },
                    { value: "title", label: "Title" },
                    { value: "modifieddate", label: "Last Modified" },
                  ]}
                  className="flex-1"
                />
                <Select
                  value={isAscending ? "asc" : "desc"}
                  onChange={(e) => {
                    setIsAscending(e.target.value === "asc");
                    setPageNumber(1);
                  }}
                  options={[
                    { value: "desc", label: "Descending" },
                    { value: "asc", label: "Ascending" },
                  ]}
                  className="flex-1"
                />
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Results Info */}
        {!loading && (
          <div className="mb-4 text-sm text-muted-foreground flex items-center flex-wrap gap-2">
            <span>Showing {articles.length} of {totalItems} articles</span>
            {selectedCategory && (
              <span className="flex items-center gap-1">
                <span>in</span>
                <Badge variant="secondary">
                  {categories.find((c) => c.categoryID.toString() === selectedCategory)?.categoryName}
                </Badge>
              </span>
            )}
            {selectedTag && (
              <span className="flex items-center gap-1">
                <span>with tag</span>
                <Badge variant="outline">
                  {tags.find((t) => t.tagID.toString() === selectedTag)?.tagName}
                </Badge>
              </span>
            )}
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        )}

        {/* Articles Grid */}
        {!loading && articles.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {articles.map((article) => (
              <Card
                key={article.newsArticleID}
                className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => handleArticleClick(article.newsArticleID)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    {article.category && (
                      <Badge variant="secondary" className="text-xs">
                        {article.category.categoryName}
                      </Badge>
                    )}
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {formatDate(article.createdDate)}
                    </span>
                  </div>
                  <CardTitle className="text-lg line-clamp-2">{article.newsTitle}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                    {article.headline}
                  </p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>By {article.createdBy?.accountName || "Unknown"}</span>
                    <Button variant="link" size="sm" className="p-0 h-auto">
                      Read more →
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && articles.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-muted-foreground">
                {searchTerm || selectedCategory
                  ? "No articles found matching your filters. Try adjusting your search."
                  : "No articles available at the moment."}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-8">
            <Button
              variant="outline"
              onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
              disabled={pageNumber === 1}
            >
              Previous
            </Button>
            <span className="text-sm text-muted-foreground px-4">
              Page {pageNumber} of {totalPages}
            </span>
            <Button
              variant="outline"
              onClick={() => setPageNumber((p) => Math.min(totalPages, p + 1))}
              disabled={pageNumber === totalPages}
            >
              Next
            </Button>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          <p>© 2025 FU News Management System. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

