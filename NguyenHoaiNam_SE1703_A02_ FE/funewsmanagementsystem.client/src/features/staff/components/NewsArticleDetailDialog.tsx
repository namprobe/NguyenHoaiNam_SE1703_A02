import { useState, useEffect } from "react";
import { newsArticleService } from "@/entities/news-articles/services/news-article-service";
import type { NewsArticleResponse } from "@/entities/news-articles/types/news-article";
import { Status } from "@/shared/types/common";
import { Button } from "@/shared/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/shared/ui/dialog";

interface NewsArticleDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  articleId: number | null;
  onEdit?: (id: number) => void;
}

export function NewsArticleDetailDialog({
  open,
  onOpenChange,
  articleId,
  onEdit,
}: NewsArticleDetailDialogProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [article, setArticle] = useState<NewsArticleResponse | null>(null);

  useEffect(() => {
    if (open && articleId) {
      fetchArticle(articleId);
    }
  }, [open, articleId]);

  const fetchArticle = async (id: number) => {
    try {
      setLoading(true);
      setError(null);
      const result = await newsArticleService.getById(id);
      
      if (result.isSuccess && result.data) {
        setArticle(result.data);
      } else {
        setError(result.message || "Failed to fetch article");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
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
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Article Details</DialogTitle>
        </DialogHeader>

        {loading && (
          <div className="py-8 text-center text-muted-foreground">
            Loading article details...
          </div>
        )}

        {error && (
          <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {!loading && !error && article && (
          <div className="space-y-6">
            {/* Header Info */}
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm text-muted-foreground">ID: {article.newsArticleID}</span>
                    {getStatusBadge(article.newsStatus)}
                  </div>
                  <h2 className="text-2xl font-bold">{article.newsTitle}</h2>
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-lg border">
                <p className="text-base text-gray-700 italic">{article.headline}</p>
              </div>
            </div>

            {/* Metadata Grid */}
            <div className="grid grid-cols-2 gap-4 border-t border-b py-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Category</p>
                <p className="text-base">{article.category?.categoryName || "-"}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Source</p>
                <p className="text-base">{article.newsSource}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Author</p>
                <p className="text-base">{article.createdBy?.accountName || "-"}</p>
                <p className="text-xs text-muted-foreground">{article.createdBy?.accountEmail || "-"}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Created Date</p>
                <p className="text-base">{formatDate(article.createdDate)}</p>
              </div>
              {article.modifiedDate && (
                <div className="col-span-2">
                  <p className="text-sm font-medium text-muted-foreground">Last Modified</p>
                  <p className="text-base">{formatDate(article.modifiedDate)}</p>
                </div>
              )}
            </div>

            {/* Tags */}
            {article.tags && article.tags.length > 0 && (
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-2">Tags</p>
                <div className="flex flex-wrap gap-2">
                  {article.tags.map((tag) => (
                    <span
                      key={tag.tagID}
                      className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-800"
                    >
                      {tag.tagName}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Content */}
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-2">Content</p>
              <div className="prose prose-sm max-w-none p-4 bg-white border rounded-lg">
                <div className="whitespace-pre-wrap text-gray-700">{article.newsContent}</div>
              </div>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          {article && onEdit && (
            <Button onClick={() => {
              onEdit(article.newsArticleID);
              onOpenChange(false);
            }}>
              Edit Article
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

