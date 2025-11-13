import { useState } from "react";
import { newsArticleService } from "@/entities/news-articles/services/news-article-service";
import type { NewsArticleStatistics } from "@/entities/news-articles/types/news-statistics";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/shared/ui/table";
import { Card, CardHeader, CardTitle, CardContent } from "@/shared/ui/card";
import * as XLSX from 'xlsx';

interface GroupedStat {
  name: string;
  count: number;
}

export function NewsStatistics() {
  const [articles, setArticles] = useState<NewsArticleStatistics[]>([]);
  const [categoryStats, setCategoryStats] = useState<GroupedStat[]>([]);
  const [authorStats, setAuthorStats] = useState<GroupedStat[]>([]);
  const [statusSummary, setStatusSummary] = useState<{ active: number; inactive: number }>({ active: 0, inactive: 0 });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [totalCount, setTotalCount] = useState(0);

  const handleGenerateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!startDate || !endDate) {
      setError("Please select both start and end dates");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Fetch all statistics in parallel using OData
      const [detailsResult, categoryResult, authorResult, summaryResult] = await Promise.all([
        newsArticleService.getStatistics(startDate, endDate),
        newsArticleService.getStatisticsByCategory(startDate, endDate),
        newsArticleService.getStatisticsByAuthor(startDate, endDate),
        newsArticleService.getStatisticsSummary(startDate, endDate),
      ]);

      // Process detailed articles list
      setArticles(detailsResult.value || []);
      setTotalCount(detailsResult["@odata.count"] || detailsResult.value?.length || 0);

      // Process category groupby results (OData returns camelCase properties)
      const categoryData = categoryResult.value?.map((item: any) => ({
        name: item.categoryName || item.CategoryName || "Unknown",
        count: parseInt(item.totalArticles || item.TotalArticles) || 0,
      })) || [];
      setCategoryStats(categoryData);

      // Process author groupby results (OData returns camelCase properties)
      const authorData = authorResult.value?.map((item: any) => ({
        name: item.authorName || item.AuthorName || "Unknown",
        count: parseInt(item.totalArticles || item.TotalArticles) || 0,
      })) || [];
      setAuthorStats(authorData);

      // Process status summary (OData returns camelCase properties)
      const activeCount = summaryResult.value?.find((item: any) => 
        (item.newsStatus || item.NewsStatus) === "Active"
      )?.count || summaryResult.value?.find((item: any) => 
        (item.newsStatus || item.NewsStatus) === "Active"
      )?.Count || 0;
      
      const inactiveCount = summaryResult.value?.find((item: any) => 
        (item.newsStatus || item.NewsStatus) === "Inactive"
      )?.count || summaryResult.value?.find((item: any) => 
        (item.newsStatus || item.NewsStatus) === "Inactive"
      )?.Count || 0;
      
      setStatusSummary({ 
        active: parseInt(activeCount) || 0, 
        inactive: parseInt(inactiveCount) || 0 
      });

    } catch (err) {
      console.error("Statistics error:", err);
      setError(err instanceof Error ? err.message : "Failed to generate report");
    } finally {
      setLoading(false);
    }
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

  const handleExport = () => {
    if (articles.length === 0) return;

    // Create a new workbook
    const wb = XLSX.utils.book_new();

    // Sheet 1: Summary
    const summaryData = [
      ["Báo Cáo Thống Kê Tin Tức", ""],
      ["Khoảng Thời Gian", `${startDate} đến ${endDate}`],
      ["", ""],
      ["Tổng Quan", ""],
      ["Tổng Số Bài Viết", totalCount],
      ["Bài Viết Active", statusSummary.active],
      ["Bài Viết Inactive", statusSummary.inactive],
      ["Số Danh Mục", categoryStats.length],
      ["Số Tác Giả", authorStats.length],
    ];
    const summaryWs = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, summaryWs, "Tổng Quan");

    // Sheet 2: Detailed Articles
    const articlesData = [
      ["ID", "Tiêu Đề", "Danh Mục", "Tác Giả", "Trạng Thái", "Ngày Tạo"],
      ...articles.map(article => [
      article.newsArticleID,
        article.newsTitle,
        article.categoryName || "-",
        article.authorName || "-",
        article.newsStatus === "Active" ? "Hoạt Động" : "Không Hoạt Động",
      formatDate(article.createdDate),
      ])
    ];
    const articlesWs = XLSX.utils.aoa_to_sheet(articlesData);
    // Set column widths
    articlesWs['!cols'] = [
      { wch: 8 },   // ID
      { wch: 50 },  // Title
      { wch: 20 },  // Category
      { wch: 20 },  // Author
      { wch: 15 },  // Status
      { wch: 25 },  // Date
    ];
    XLSX.utils.book_append_sheet(wb, articlesWs, "Danh Sách Bài Viết");

    // Sheet 3: By Category
    if (categoryStats.length > 0) {
      const categoryData = [
        ["Danh Mục", "Số Lượng Bài Viết"],
        ...categoryStats.map(stat => [stat.name, stat.count])
      ];
      const categoryWs = XLSX.utils.aoa_to_sheet(categoryData);
      categoryWs['!cols'] = [{ wch: 30 }, { wch: 20 }];
      XLSX.utils.book_append_sheet(wb, categoryWs, "Theo Danh Mục");
    }

    // Sheet 4: By Author
    if (authorStats.length > 0) {
      const authorData = [
        ["Tác Giả", "Số Lượng Bài Viết"],
        ...authorStats.map(stat => [stat.name, stat.count])
      ];
      const authorWs = XLSX.utils.aoa_to_sheet(authorData);
      authorWs['!cols'] = [{ wch: 30 }, { wch: 20 }];
      XLSX.utils.book_append_sheet(wb, authorWs, "Theo Tác Giả");
    }

    // Generate file and download
    const fileName = `Bao-Cao-Tin-Tuc-${startDate}-${endDate}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  return (
    <div className="space-y-6">
    <Card>
      <CardHeader>
        <CardTitle>News Statistics Report</CardTitle>
          <p className="text-sm text-muted-foreground">
            Generate comprehensive statistics and export to Excel
          </p>
      </CardHeader>
      <CardContent>
        {/* Date Range Filter */}
        <form onSubmit={handleGenerateReport} className="space-y-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date *</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">End Date *</Label>
              <Input
                id="endDate"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
                disabled={loading}
              />
            </div>
            <div className="flex items-end gap-2">
              <Button type="submit" disabled={loading} className="flex-1">
                {loading ? "Generating..." : "Generate Report"}
              </Button>
              {articles.length > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleExport}
                  disabled={loading}
                >
                    📊 Export XLSX
                </Button>
              )}
            </div>
          </div>

          {error && (
            <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
              {error}
            </div>
          )}
        </form>
        </CardContent>
      </Card>

      {/* Summary Cards */}
        {articles.length > 0 && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold">{totalCount}</div>
                <p className="text-xs text-muted-foreground">Total Articles</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-green-600">{statusSummary.active}</div>
                <p className="text-xs text-muted-foreground">Active Articles</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-gray-600">{statusSummary.inactive}</div>
                <p className="text-xs text-muted-foreground">Inactive Articles</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-purple-600">{categoryStats.length}</div>
                <p className="text-xs text-muted-foreground">Categories Having News Articles</p>
              </CardContent>
            </Card>
              </div>

          {/* Grouped Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* By Category */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">By Category</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {categoryStats.slice(0, 5).map((stat, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 bg-slate-50 rounded">
                      <span className="text-sm font-medium">{stat.name}</span>
                      <span className="text-sm text-muted-foreground">{stat.count} articles</span>
              </div>
                  ))}
                  {categoryStats.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">No data</p>
                  )}
              </div>
              </CardContent>
            </Card>

            {/* By Author */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">By Author</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {authorStats.slice(0, 5).map((stat, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 bg-slate-50 rounded">
                      <span className="text-sm font-medium">{stat.name}</span>
                      <span className="text-sm text-muted-foreground">{stat.count} articles</span>
              </div>
                  ))}
                  {authorStats.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">No data</p>
                  )}
            </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Articles Table */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Articles (Top 5)</CardTitle>
              <p className="text-sm text-muted-foreground">Latest articles created within the selected date range</p>
            </CardHeader>
            <CardContent>
          <div className="border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Author</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                    {articles.slice(0, 5).map((article) => (
                  <TableRow key={article.newsArticleID}>
                    <TableCell>{article.newsArticleID}</TableCell>
                        <TableCell className="max-w-xs truncate font-medium">
                      {article.newsTitle}
                    </TableCell>
                        <TableCell>{article.categoryName}</TableCell>
                        <TableCell>{article.authorName}</TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                            article.newsStatus === "Active" 
                              ? "bg-green-100 text-green-800" 
                              : "bg-gray-100 text-gray-800"
                          }`}>
                            {article.newsStatus}
                          </span>
                        </TableCell>
                        <TableCell className="text-sm">{formatDate(article.createdDate)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
              {totalCount > 5 && (
                <p className="text-sm text-muted-foreground text-center mt-4">
                  Showing 5 most recent of {totalCount} articles. Export XLSX for complete list.
                </p>
              )}
            </CardContent>
          </Card>
        </>
        )}

        {/* Empty State */}
      {!loading && !error && articles.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-muted-foreground">
              {startDate && endDate 
                ? "No articles found for the selected date range."
                : "Select a date range and click 'Generate Report' to view statistics."}
            </p>
            {startDate && endDate && (
              <p className="text-sm text-muted-foreground mt-2">Try adjusting the date filters.</p>
        )}
      </CardContent>
    </Card>
      )}
    </div>
  );
}
