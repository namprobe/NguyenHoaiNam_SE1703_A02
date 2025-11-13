import { useState, useEffect } from "react";
import { categoryService } from "@/entities/categories/services/category-service";
import type { CategoryResponse } from "@/entities/categories/types/category";
import { Status } from "@/shared/types/common";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Select } from "@/shared/ui/select";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/shared/ui/table";
import { Card, CardHeader, CardTitle, CardContent } from "@/shared/ui/card";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { CategoryFormDialog } from "./CategoryFormDialog";
import { CategoryDetailDialog } from "./CategoryDetailDialog";
import { toast } from "sonner";

export function CategoryList() {
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const pageSize = 10;
  
  const [searchName, setSearchName] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [sortBy, setSortBy] = useState("categoryid");
  const [isAscending, setIsAscending] = useState(false);
  
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<CategoryResponse | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await categoryService.getList({
        pageNumber: currentPage,
        pageSize: pageSize,
        searchTerm: searchName || undefined,
        sortBy,
        isAscending,
        isActive: statusFilter ? (parseInt(statusFilter) as Status) : undefined,
      });
      
      if (result.isSuccess && result.data) {
        setCategories(result.data.items);
        setTotalItems(result.data.totalItems);
        setTotalPages(result.data.totalPages);
      } else {
        setError(result.message || "Failed to fetch categories");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [currentPage, searchName, statusFilter, sortBy, isAscending]);

  const handleDelete = async () => {
    if (!selectedCategory) return;
    
    try {
      setDeleteLoading(true);
      const result = await categoryService.delete(selectedCategory.categoryID);
      
      if (result.isSuccess) {
        toast.success("Category deleted successfully");
        await fetchCategories();
        setDeleteDialogOpen(false);
        setSelectedCategory(null);
      } else {
        toast.error(result.message || "Failed to delete category");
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
    fetchCategories();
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

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle>Categories</CardTitle>
          <Button onClick={() => setCreateDialogOpen(true)}>
            Create Category
          </Button>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="space-y-4 mb-6">
            <div className="flex gap-4">
              <Input
                placeholder="Search by name..."
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                className="max-w-sm"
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
                  { value: "categoryid", label: "Category ID" },
                  { value: "name", label: "Name" },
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
                    <TableHead>Name</TableHead>
                    <TableHead>Parent Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {categories.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground">
                        No categories found
                      </TableCell>
                    </TableRow>
                  ) : (
                    categories.map((category) => (
                      <TableRow key={category.categoryID}>
                        <TableCell>{category.categoryID}</TableCell>
                        <TableCell className="font-medium">{category.categoryName}</TableCell>
                        <TableCell>
                          {category.parentCategory?.categoryName || "-"}
                        </TableCell>
                        <TableCell>{getStatusBadge(category.isActive)}</TableCell>
                        <TableCell className="text-right space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedCategoryId(category.categoryID);
                              setViewDialogOpen(true);
                            }}
                          >
                            View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedCategory(category);
                              setEditDialogOpen(true);
                            }}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => {
                              setSelectedCategory(category);
                              setDeleteDialogOpen(true);
                            }}
                          >
                            Delete
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>

              <div className="flex items-center justify-between mt-4">
                <div className="text-sm text-muted-foreground">
                  Showing {categories.length} of {totalItems} categories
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

      <CategoryFormDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSuccess={() => {
          fetchCategories();
          toast.success("Category created successfully");
        }}
        mode="create"
      />

      <CategoryFormDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        onSuccess={() => {
          fetchCategories();
          toast.success("Category updated successfully");
        }}
        mode="edit"
        category={selectedCategory}
      />

      <CategoryDetailDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        categoryId={selectedCategoryId}
        onEdit={(id) => {
          setSelectedCategory(categories.find(c => c.categoryID === id) || null);
          setEditDialogOpen(true);
        }}
      />

      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Delete Category"
        description={`Are you sure you want to delete "${selectedCategory?.categoryName}"? This action cannot be undone if the category is not associated with any news articles.`}
        onConfirm={handleDelete}
        isLoading={deleteLoading}
        confirmText="Delete"
      />
    </>
  );
}

