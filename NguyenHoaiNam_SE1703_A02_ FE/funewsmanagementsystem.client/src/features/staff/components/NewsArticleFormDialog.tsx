import { useState, useEffect } from "react";
import { newsArticleService } from "@/entities/news-articles/services/news-article-service";
import { categoryService } from "@/entities/categories/services/category-service";
import { tagService } from "@/entities/tags/services/tag-service";
import type { NewsArticleResponse } from "@/entities/news-articles/types/news-article";
import type { CategoryItem } from "@/entities/categories/types/category";
import type { TagResponse } from "@/entities/tags/types/tag";
import { Status } from "@/shared/types/common";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Select } from "@/shared/ui/select";
import { Textarea } from "@/shared/ui/textarea";
import { MultiSelect } from "@/shared/ui/multi-select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/shared/ui/dialog";

interface NewsArticleFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  mode: "create" | "edit";
  articleId?: number | null;
}

export function NewsArticleFormDialog({
  open,
  onOpenChange,
  onSuccess,
  mode,
  articleId,
}: NewsArticleFormDialogProps) {
  const [loading, setLoading] = useState(false);
  const [fetchingArticle, setFetchingArticle] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [tags, setTags] = useState<TagResponse[]>([]);
  const [article, setArticle] = useState<NewsArticleResponse | null>(null);
  
  const [formData, setFormData] = useState({
    newsTitle: "",
    headline: "",
    newsContent: "",
    newsSource: "",
    categoryID: "",
    newsStatus: Status.Active.toString(),
    tagIDs: [] as number[],
  });

  useEffect(() => {
    if (open) {
      fetchCategories();
      fetchTags();
      if (mode === "edit" && articleId) {
        fetchArticle(articleId);
      } else {
        setArticle(null);
        setFormData({
          newsTitle: "",
          headline: "",
          newsContent: "",
          newsSource: "",
          categoryID: "",
          newsStatus: Status.Active.toString(),
          tagIDs: [],
        });
      }
    }
    setError(null);
  }, [open, mode, articleId]);

  useEffect(() => {
    if (mode === "edit" && article) {
      setFormData({
        newsTitle: article.newsTitle,
        headline: article.headline,
        newsContent: article.newsContent,
        newsSource: article.newsSource,
        categoryID: article.categoryID.toString(),
        newsStatus: article.newsStatus.toString(),
        tagIDs: article.tags.map(t => t.tagID),
      });
    }
  }, [article]);

  const fetchArticle = async (id: number) => {
    try {
      setFetchingArticle(true);
      const result = await newsArticleService.getById(id);
      if (result.isSuccess && result.data) {
        setArticle(result.data);
      } else {
        setError(result.message || "Failed to fetch article");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch article");
    } finally {
      setFetchingArticle(false);
    }
  };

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

  const fetchTags = async () => {
    try {
      const result = await tagService.getAll();
      if (result.isSuccess && result.data) {
        setTags(result.data);
      }
    } catch (err) {
      console.error("Failed to fetch tags", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload = {
        newsTitle: formData.newsTitle,
        headline: formData.headline,
        newsContent: formData.newsContent,
        newsSource: formData.newsSource,
        categoryID: parseInt(formData.categoryID),
        newsStatus: parseInt(formData.newsStatus) as Status,
        tagIDs: formData.tagIDs.length > 0 ? formData.tagIDs : null,
      };

      if (mode === "create") {
        const result = await newsArticleService.create(payload);
        if (result.isSuccess) {
          onSuccess();
          onOpenChange(false);
        } else {
          setError(result.message || "Failed to create article");
        }
      } else if (article) {
        const result = await newsArticleService.update(article.newsArticleID, payload);
        if (result.isSuccess) {
          onSuccess();
          onOpenChange(false);
        } else {
          setError(result.message || "Failed to update article");
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Create New Article" : "Edit Article"}
          </DialogTitle>
        </DialogHeader>

        {fetchingArticle ? (
          <div className="py-8 text-center">Loading article data...</div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              {error && (
                <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
                  {error}
                </div>
              )}

            <div className="space-y-2">
              <Label htmlFor="newsTitle">Title *</Label>
              <Input
                id="newsTitle"
                value={formData.newsTitle}
                onChange={(e) => setFormData({ ...formData, newsTitle: e.target.value })}
                required
                disabled={loading}
                maxLength={200}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="headline">Headline *</Label>
              <Textarea
                id="headline"
                value={formData.headline}
                onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
                required
                disabled={loading}
                maxLength={500}
                rows={2}
              />
              <p className="text-xs text-muted-foreground">
                Short summary of the article (max 500 characters)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="newsContent">Content *</Label>
              <Textarea
                id="newsContent"
                value={formData.newsContent}
                onChange={(e) => setFormData({ ...formData, newsContent: e.target.value })}
                required
                disabled={loading}
                rows={6}
                className="font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground">
                Full article content
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="newsSource">Source *</Label>
              <Input
                id="newsSource"
                value={formData.newsSource}
                onChange={(e) => setFormData({ ...formData, newsSource: e.target.value })}
                required
                disabled={loading}
                placeholder="e.g., FPT University, VnExpress, etc."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="categoryID">Category *</Label>
                <Select
                  id="categoryID"
                  value={formData.categoryID}
                  onChange={(e) => setFormData({ ...formData, categoryID: e.target.value })}
                  options={[
                    { value: "", label: "Select category..." },
                    ...categories.map(c => ({ value: c.categoryID.toString(), label: c.categoryName }))
                  ]}
                  required
                  disabled={loading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="newsStatus">Status *</Label>
                <Select
                  id="newsStatus"
                  value={formData.newsStatus}
                  onChange={(e) => setFormData({ ...formData, newsStatus: e.target.value })}
                  options={[
                    { value: Status.Active.toString(), label: "Active" },
                    { value: Status.Inactive.toString(), label: "Inactive" },
                  ]}
                  disabled={loading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tagIDs">Tags</Label>
              <MultiSelect
                options={tags.map(t => ({ value: t.tagID, label: t.tagName }))}
                value={formData.tagIDs}
                onChange={(value) => setFormData({ ...formData, tagIDs: value })}
                placeholder="Select tags..."
                disabled={loading}
              />
              <p className="text-xs text-muted-foreground">
                Select one or more tags for this article (optional)
              </p>
            </div>
          </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : mode === "create" ? "Create" : "Update"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

