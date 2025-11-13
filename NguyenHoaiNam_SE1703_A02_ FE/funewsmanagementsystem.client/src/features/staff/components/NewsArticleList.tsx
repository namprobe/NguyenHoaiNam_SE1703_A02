import { useState, useEffect } from "react";
import { newsArticleService } from "@/entities/news-articles/services/news-article-service";
import { categoryService } from "@/entities/categories/services/category-service";
import type { NewsArticleListItem } from "@/entities/news-articles/types/news-article";
import type { CategoryItem } from "@/entities/categories/types/category";
import { Status } from "@/shared/types/common";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Select } from "@/shared/ui/select";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/shared/ui/table";
import { Card, CardHeader, CardTitle, CardContent } from "@/shared/ui/card";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { NewsArticleFormDialog } from "./NewsArticleFormDialog";
import { NewsArticleDetailDialog } from "./NewsArticleDetailDialog";
import { toast } from "sonner";

interface NewsArticleListProps {
  filterByCurrentUser?: boolean;
  currentUserId?: number;
}

export function NewsArticleList({ filterByCurrentUser = false, currentUserId }: NewsArticleListProps) {
  const [articles, setArticles] = useState<NewsArticleListItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const pageSize = 10;
  
  const [searchTitle, setSearchTitle] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [sortBy, setSortBy] = useState("createddate");
  const [isAscending, setIsAscending] = useState(false);
  
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedArticleId, setSelectedArticleId] = useState<number | null>(null);
  const [viewArticleId, setViewArticleId] = useState<number | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchArticles();
  }, [currentPage, searchTitle, statusFilter, categoryFilter, sortBy, isAscending]);

  const fetchCategories = async () => {
    try {
      const result = await categoryService.getDropdown();
      if (result.isSuccess && result.data) {
        setCategories(result.data);
      }
    } catch (err) {
      console.error("Failed to fetch categories", err);
    }
  };

  const fetchArticles = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await newsArticleService.getList({
        pageNumber: currentPage,
        pageSize: pageSize,
        searchTerm: searchTitle || undefined,
        sortBy,
        isAscending,
        categoryID: categoryFilter ? parseInt(categoryFilter) : undefined,
        newsStatus: statusFilter ? (parseInt(statusFilter) as Status) : undefined,
        createdByID: filterByCurrentUser && currentUserId ? currentUserId : undefined,
      });
      
      if (result.isSuccess && result.data) {
        setArticles(result.data.items);
        setTotalItems(result.data.totalItems);
        setTotalPages(result.data.totalPages);
      } else {
        setError(result.message || "Failed to fetch articles");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedArticleId) return;
    
    try {
      setDeleteLoading(true);
      const result = await newsArticleService.delete(selectedArticleId);
      
      if (result.isSuccess) {
        toast.success("Article deleted successfully");
        await fetchArticles();
        setDeleteDialogOpen(false);
        setSelectedArticleId(null);
      } else {
        toast.error(result.message || "Failed to delete article");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchArticles();
  };

  const getStatusBadge = (status: Status) => {
    return status === Status.Active ? (
      <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
        Active
      </span>
    ) : (
      <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800">
        Inactive
      </span>
    );
  };

  const formatDate = (dateString?: string | null) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle>{filterByCurrentUser ? "My Articles" : "News Articles"}</CardTitle>
          <Button onClick={() => setCreateDialogOpen(true)}>
            Create Article
          </Button>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="space-y-4 mb-6">
            <div className="flex gap-4 flex-wrap">
              <Input
                placeholder="Search by title..."
                value={searchTitle}
                onChange={(e) => setSearchTitle(e.target.value)}
                className="max-w-sm"
              />
              <Select
                options={[
                  { value: "", label: "All Categories" },
                  ...categories.map(c => ({ value: c.categoryID.toString(), label: c.categoryName }))
                ]}
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-48"
              />
              <Select
                options={[
                  { value: "", label: "All Status" },
                  { value: Status.Active.toString(), label: "Active" },
                  { value: Status.Inactive.toString(), label: "Inactive" },
                ]}
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-40"
              />
              <Button type="submit">Search</Button>
            </div>
            <div className="flex gap-4">
              <Select
                options={[
                  { value: "createddate", label: "Date Created" },
                  { value: "title", label: "Title" },
                  { value: "modifieddate", label: "Last Modified" },
                ]}
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-48"
              />
              <Select
                options={[
                  { value: "desc", label: "Descending" },
                  { value: "asc", label: "Ascending" },
                ]}
                value={isAscending ? "asc" : "desc"}
                onChange={(e) => {
                  setIsAscending(e.target.value === "asc");
                  setCurrentPage(1);
                }}
                className="w-40"
              />
            </div>
          </form>

          {loading && <div className="text-center py-8">Loading...</div>}
          {error && <div className="text-destructive text-center py-8">{error}</div>}

          {!loading && !error && (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Author</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Modified</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {articles.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center text-muted-foreground">
                        No articles found
                      </TableCell>
                    </TableRow>
                  ) : (
                    articles.map((article) => (
                      <TableRow key={article.newsArticleID}>
                        <TableCell>{article.newsArticleID}</TableCell>
                        <TableCell className="max-w-xs truncate font-medium">
                          {article.newsTitle}
                        </TableCell>
                        <TableCell>{article.category?.categoryName || "-"}</TableCell>
                        <TableCell>{article.createdBy?.accountName || "-"}</TableCell>
                        <TableCell>{getStatusBadge(article.newsStatus)}</TableCell>
                        <TableCell>{formatDate(article.createdDate)}</TableCell>
                        <TableCell>{formatDate(article.modifiedDate)}</TableCell>
                        <TableCell className="text-right space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setViewArticleId(article.newsArticleID);
                              setViewDialogOpen(true);
                            }}
                          >
                            View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedArticleId(article.newsArticleID);
                              setEditDialogOpen(true);
                            }}
                          >
                            Edit
                          </Button>
                          {!filterByCurrentUser && (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => {
                                setSelectedArticleId(article.newsArticleID);
                                setDeleteDialogOpen(true);
                              }}
                            >
                              Delete
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>

              <div className="flex items-center justify-between mt-4">
                <div className="text-sm text-muted-foreground">
                  Showing {articles.length} of {totalItems} articles
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(p => p - 1)}
                  >
                    Previous
                  </Button>
                  <div className="flex items-center gap-2 px-4">
                    Page {currentPage} of {totalPages}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(p => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <NewsArticleFormDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSuccess={() => {
          fetchArticles();
          toast.success("Article created successfully");
        }}
        mode="create"
      />

      <NewsArticleFormDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        onSuccess={() => {
          fetchArticles();
          toast.success("Article updated successfully");
        }}
        mode="edit"
        articleId={selectedArticleId}
      />

      <NewsArticleDetailDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        articleId={viewArticleId}
        onEdit={(id) => {
          setSelectedArticleId(id);
          setEditDialogOpen(true);
        }}
      />

      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Delete Article"
        description="Are you sure you want to delete this article? This action cannot be undone."
        onConfirm={handleDelete}
        isLoading={deleteLoading}
        confirmText="Delete"
      />
    </>
  );
}

