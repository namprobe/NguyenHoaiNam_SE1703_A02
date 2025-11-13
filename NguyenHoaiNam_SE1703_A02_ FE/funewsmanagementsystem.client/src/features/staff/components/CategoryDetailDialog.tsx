import { useState, useEffect } from "react";
import { categoryService } from "@/entities/categories/services/category-service";
import type { CategoryResponse } from "@/entities/categories/types/category";
import { Status } from "@/shared/types/common";
import { Button } from "@/shared/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/shared/ui/dialog";
import { Badge } from "@/shared/ui/badge";

interface CategoryDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categoryId: number | null;
  onEdit?: (id: number) => void;
}

export function CategoryDetailDialog({
  open,
  onOpenChange,
  categoryId,
  onEdit,
}: CategoryDetailDialogProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState<CategoryResponse | null>(null);

  useEffect(() => {
    if (open && categoryId) {
      fetchCategory(categoryId);
    }
  }, [open, categoryId]);

  const fetchCategory = async (id: number) => {
    try {
      setLoading(true);
      setError(null);
      const result = await categoryService.getById(id);
      
      if (result.isSuccess && result.data) {
        setCategory(result.data);
      } else {
        setError(result.message || "Failed to fetch category");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: Status) => {
    return status === Status.Active ? (
      <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Active</Badge>
    ) : (
      <Badge variant="secondary">Inactive</Badge>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Category Details</DialogTitle>
        </DialogHeader>

        {loading && (
          <div className="py-8 text-center text-muted-foreground">
            Loading category details...
          </div>
        )}

        {error && (
          <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {!loading && !error && category && (
          <div className="space-y-6">
            {/* Basic Info */}
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">ID</p>
                  <p className="text-base">{category.categoryID}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Status</p>
                  <div className="mt-1">{getStatusBadge(category.isActive)}</div>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Parent Category</p>
                  <p className="text-base">{category.parentCategory?.categoryName || "None (Root)"}</p>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground">Name</p>
                <p className="text-lg font-semibold">{category.categoryName}</p>
              </div>

              {category.categoryDescription && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Description</p>
                  <p className="text-base text-gray-700">{category.categoryDescription}</p>
                </div>
              )}
            </div>

            {/* Subcategories Section */}
            {category.subCategories && category.subCategories.length > 0 && (
              <div className="border-t pt-4">
                <h3 className="text-sm font-semibold mb-3">
                  Subcategories ({category.subCategories.length})
                </h3>
                <div className="space-y-2">
                  {category.subCategories.map((sub) => (
                    <div
                      key={sub.categoryID}
                      className="flex items-center justify-between p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-muted-foreground">#{sub.categoryID}</span>
                        <span className="font-medium">{sub.categoryName}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {category.subCategories?.length === 0 && (
              <div className="border-t pt-4">
                <p className="text-sm text-muted-foreground text-center py-4">
                  No subcategories
                </p>
              </div>
            )}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          {category && onEdit && (
            <Button onClick={() => {
              onEdit(category.categoryID);
              onOpenChange(false);
            }}>
              Edit Category
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

