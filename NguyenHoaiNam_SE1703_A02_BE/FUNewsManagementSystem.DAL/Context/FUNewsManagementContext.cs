using FUNewsManagementSystem.DAL.Entities;
using Microsoft.EntityFrameworkCore;

namespace FUNewsManagementSystem.DAL.Context;

public partial class FUNewsManagementContext : DbContext
{
    public FUNewsManagementContext()
    {
    }

    public FUNewsManagementContext(DbContextOptions<FUNewsManagementContext> options)
        : base(options)
    {
    }

    public virtual DbSet<SystemAccount> SystemAccounts { get; set; }
    public virtual DbSet<Category> Categories { get; set; }
    public virtual DbSet<NewsArticle> NewsArticles { get; set; }
    public virtual DbSet<Tag> Tags { get; set; }
    public virtual DbSet<NewsTag> NewsTags { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // SystemAccount
        modelBuilder.Entity<SystemAccount>(entity =>
        {
            entity.HasKey(e => e.AccountID);

            entity.Property(e => e.AccountName)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(e => e.AccountEmail)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(e => e.AccountPassword)
                .IsRequired()
                .HasMaxLength(256);

            entity.Property(e => e.AccountRole)
                .HasConversion<int>();

            // Indexes
            entity.HasIndex(e => e.AccountEmail).IsUnique();
            entity.HasIndex(e => e.AccountRole);
        });

        // Category
        modelBuilder.Entity<Category>(entity =>
        {
            entity.HasKey(e => e.CategoryID);

            entity.Property(e => e.CategoryName)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(e => e.CategoryDescription)
                .HasMaxLength(500);

            entity.Property(e => e.IsActive)
                .HasConversion<int>();

            // Self-referencing relationship
            entity.HasOne(e => e.ParentCategory)
                .WithMany(e => e.SubCategories)
                .HasForeignKey(e => e.ParentCategoryID)
                .OnDelete(DeleteBehavior.Restrict);

            // Indexes
            entity.HasIndex(e => e.ParentCategoryID).HasFilter("ParentCategoryID IS NOT NULL");
            entity.HasIndex(e => e.IsActive);
        });

        // NewsArticle
        modelBuilder.Entity<NewsArticle>(entity =>
        {
            entity.HasKey(e => e.NewsArticleID);

            entity.Property(e => e.NewsTitle)
                .IsRequired()
                .HasMaxLength(250);

            entity.Property(e => e.Headline)
                .IsRequired()
                .HasMaxLength(500);

            entity.Property(e => e.NewsContent)
                .IsRequired();

            entity.Property(e => e.NewsSource)
                .HasMaxLength(200);

            entity.Property(e => e.CreatedDate)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime");

            entity.Property(e => e.ModifiedDate)
                .HasColumnType("datetime");

            entity.Property(e => e.NewsStatus)
                .HasConversion<int>();

            // Relationships
            entity.HasOne(e => e.Category)
                .WithMany(e => e.NewsArticles)
                .HasForeignKey(e => e.CategoryID)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.CreatedBy)
                .WithMany(e => e.CreatedNewsArticles)
                .HasForeignKey(e => e.CreatedByID)
                .OnDelete(DeleteBehavior.SetNull);

            // Indexes
            entity.HasIndex(e => e.CategoryID);
            entity.HasIndex(e => e.CreatedByID).HasFilter("CreatedByID IS NOT NULL");
            entity.HasIndex(e => e.NewsStatus);
            entity.HasIndex(e => e.CreatedDate);
            entity.HasIndex(e => new { e.NewsStatus, e.CreatedDate });
        });

        // Tag
        modelBuilder.Entity<Tag>(entity =>
        {
            entity.HasKey(e => e.TagID);

            entity.Property(e => e.TagName)
                .IsRequired()
                .HasMaxLength(50);

            entity.Property(e => e.Note)
                .HasMaxLength(200);

            // Indexes
            entity.HasIndex(e => e.TagName).IsUnique();
        });

        // NewsTag (Many-to-Many junction)
        modelBuilder.Entity<NewsTag>(entity =>
        {
            entity.HasKey(e => new { e.NewsID, e.TagID });

            // Relationships
            entity.HasOne(e => e.NewsArticle)
                .WithMany(e => e.NewsTags)
                .HasForeignKey(e => e.NewsID)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(e => e.Tag)
                .WithMany(e => e.NewsTags)
                .HasForeignKey(e => e.TagID)
                .OnDelete(DeleteBehavior.Cascade);

            // Indexes
            entity.HasIndex(e => new { e.NewsID, e.TagID }).IsUnique();
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
