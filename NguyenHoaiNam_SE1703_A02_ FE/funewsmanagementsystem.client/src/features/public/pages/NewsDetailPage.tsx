import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { newsArticleService } from "@/entities/news-articles/services/news-article-service";
import type { NewsArticleResponse } from "@/entities/news-articles/types/news-article";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import { Badge } from "@/shared/ui/badge";
import { toast } from "sonner";
import { useAuthIsAuthenticated, useAuthRole } from "@/entities/auth/stores/auth-store";
import { AccountRole } from "@/shared/types/common";

export function NewsDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isAuthenticated = useAuthIsAuthenticated();
  const role = useAuthRole();

  const [article, setArticle] = useState<NewsArticleResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchArticle = async () => {
      if (!id) {
        setError("Invalid article ID");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const result = await newsArticleService.getById(Number(id));

        if (result.isSuccess && result.data) {
          // Check if article is active (public can only view active articles)
          if (result.data.newsStatus === 0 && !isAuthenticated) {
            setError("This article is not available.");
            setLoading(false);
            return;
          }
          setArticle(result.data);
        } else {
          setError("Article not found");
        }
      } catch (err) {
        console.error("Error fetching article:", err);
        setError("Failed to load article");
        toast.error("Failed to load article");
      } finally {
        setLoading(false);
      }
    };

    fetchArticle();
  }, [id, isAuthenticated]);

  const handleBackClick = () => {
    navigate("/news");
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
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="text-sm text-slate-600">Loading article...</p>
        </div>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="min-h-screen bg-slate-50">
        <header className="bg-white border-b">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-blue-600">FU News</h1>
              <Button onClick={handleBackClick} variant="outline">
                ← Back to News
              </Button>
            </div>
          </div>
        </header>
        <main className="container mx-auto px-4 py-8">
          <Card>
            <CardContent className="text-center py-12">
              <h2 className="text-2xl font-bold mb-2">Article Not Found</h2>
              <p className="text-muted-foreground mb-4">{error || "The article you're looking for doesn't exist."}</p>
              <Button onClick={handleBackClick}>Back to News List</Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-blue-600 cursor-pointer" onClick={handleBackClick}>
                FU News
              </h1>
              <Badge variant="outline">Public</Badge>
            </div>
            <div className="flex items-center gap-2">
              <Button onClick={handleBackClick} variant="outline" size="sm">
                ← Back to News
              </Button>
              {isAuthenticated ? (
                <Button onClick={handleDashboardClick} variant="outline" size="sm">
                  Go to Dashboard
                </Button>
              ) : (
                <Button onClick={handleLoginClick} size="sm">
                  Login
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Article Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            {article.category && (
              <Badge variant="secondary">{article.category.categoryName}</Badge>
            )}
            {article.newsStatus === 0 && isAuthenticated && (
              <Badge variant="outline" className="bg-gray-100">Inactive</Badge>
            )}
          </div>

          <h1 className="text-4xl font-bold mb-4">{article.newsTitle}</h1>

          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
            <span>By {article.createdBy?.accountName || "Unknown"}</span>
            <span>•</span>
            <span>{formatDate(article.createdDate)}</span>
            {article.modifiedDate && (
              <>
                <span>•</span>
                <span>Updated: {formatDate(article.modifiedDate)}</span>
              </>
            )}
          </div>

          {article.headline && (
            <p className="text-xl text-muted-foreground italic border-l-4 border-blue-600 pl-4">
              {article.headline}
            </p>
          )}
        </div>

        {/* Article Content */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="prose prose-slate max-w-none">
              <div className="whitespace-pre-wrap text-base leading-relaxed">
                {article.newsContent}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Article Metadata */}
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Source */}
              {article.newsSource && (
                <div>
                  <h3 className="text-sm font-semibold mb-2 text-muted-foreground">Source</h3>
                  <p className="text-sm">{article.newsSource}</p>
                </div>
              )}

              {/* Tags */}
              {article.tags && article.tags.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold mb-2 text-muted-foreground">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {article.tags.map((tag) => (
                      <Badge key={tag.tagID} variant="outline">
                        {tag.tagName}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Author Info */}
              {article.createdBy && (
                <div>
                  <h3 className="text-sm font-semibold mb-2 text-muted-foreground">Author</h3>
                  <div>
                    <p className="text-sm font-medium">{article.createdBy.accountName}</p>
                    <p className="text-xs text-muted-foreground">{article.createdBy.accountEmail}</p>
                  </div>
                </div>
              )}

              {/* Category */}
              {article.category && (
                <div>
                  <h3 className="text-sm font-semibold mb-2 text-muted-foreground">Category</h3>
                  <Badge variant="secondary">{article.category.categoryName}</Badge>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="mt-8 flex justify-center">
          <Button onClick={handleBackClick} variant="outline" size="lg">
            ← Back to All Articles
          </Button>
        </div>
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

