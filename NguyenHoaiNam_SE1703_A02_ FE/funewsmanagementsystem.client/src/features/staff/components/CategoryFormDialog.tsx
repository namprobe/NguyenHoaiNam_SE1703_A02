import { useState, useEffect } from "react";
import { categoryService } from "@/entities/categories/services/category-service";
import type { CategoryResponse, CategoryItem } from "@/entities/categories/types/category";
import { Status } from "@/shared/types/common";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Select } from "@/shared/ui/select";
import { Textarea } from "@/shared/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/shared/ui/dialog";

interface CategoryFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  mode: "create" | "edit";
  category?: CategoryResponse | null;
}

export function CategoryFormDialog({
  open,
  onOpenChange,
  onSuccess,
  mode,
  category,
}: CategoryFormDialogProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parentCategories, setParentCategories] = useState<CategoryItem[]>([]);
  
  const [formData, setFormData] = useState({
    categoryName: "",
    categoryDescription: "",
    parentCategoryID: "",
    isActive: Status.Active.toString(),
  });

  useEffect(() => {
    if (open) {
      fetchParentCategories();
    }
  }, [open]);

  useEffect(() => {
    if (mode === "edit" && category) {
      setFormData({
        categoryName: category.categoryName,
        categoryDescription: category.categoryDescription || "",
        parentCategoryID: category.parentCategoryID?.toString() || "",
        isActive: category.isActive.toString(),
      });
    } else {
      setFormData({
        categoryName: "",
        categoryDescription: "",
        parentCategoryID: "",
        isActive: Status.Active.toString(),
      });
    }
    setError(null);
  }, [mode, category, open]);

  const fetchParentCategories = async () => {
    try {
      const result = await categoryService.getDropdown();
      if (result.isSuccess && result.data) {
        setParentCategories(result.data);
      }
    } catch (err) {
      console.error("Failed to fetch parent categories", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const isActiveValue = parseInt(formData.isActive);
      if (isNaN(isActiveValue)) {
        setError("Please select a valid status");
        setLoading(false);
        return;
      }

      const payload = {
        categoryName: formData.categoryName,
        categoryDescription: formData.categoryDescription || null,
        parentCategoryID: formData.parentCategoryID ? parseInt(formData.parentCategoryID) : null,
        isActive: isActiveValue as Status,
      };

      console.log("📤 Sending category payload:", payload);

      if (mode === "create") {
        const result = await categoryService.create(payload);
        if (result.isSuccess) {
          onSuccess();
          onOpenChange(false);
        } else {
          setError(result.message || "Failed to create category");
        }
      } else if (category) {
        const result = await categoryService.update(category.categoryID, payload);
        if (result.isSuccess) {
          onSuccess();
          onOpenChange(false);
        } else {
          setError(result.message || "Failed to update category");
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
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Create New Category" : "Edit Category"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            {error && (
              <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="categoryName">Name *</Label>
              <Input
                id="categoryName"
                value={formData.categoryName}
                onChange={(e) => setFormData({ ...formData, categoryName: e.target.value })}
                required
                disabled={loading}
                maxLength={100}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="categoryDescription">Description</Label>
              <Textarea
                id="categoryDescription"
                value={formData.categoryDescription}
                onChange={(e) => setFormData({ ...formData, categoryDescription: e.target.value })}
                disabled={loading}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="parentCategoryID">Parent Category</Label>
              <Select
                id="parentCategoryID"
                value={formData.parentCategoryID}
                onChange={(e) => setFormData({ ...formData, parentCategoryID: e.target.value })}
                options={[
                  { value: "", label: "None (Root Category)" },
                  ...parentCategories
                    .filter(c => mode === "edit" ? c.categoryID !== category?.categoryID : true)
                    .map(c => ({ value: c.categoryID.toString(), label: c.categoryName }))
                ]}
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="isActive">Status *</Label>
              <Select
                id="isActive"
                value={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.value })}
                options={[
                  { value: Status.Active.toString(), label: "Active" },
                  { value: Status.Inactive.toString(), label: "Inactive" },
                ]}
                disabled={loading}
              />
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
      </DialogContent>
    </Dialog>
  );
}

