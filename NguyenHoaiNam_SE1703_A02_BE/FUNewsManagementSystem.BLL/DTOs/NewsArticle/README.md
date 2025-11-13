# NewsArticle DTOs

## 📋 DTO Structure

### 1. NewsArticleListItem (Base DTO for Lists)
**Purpose**: Lightweight DTO for paginated list views

**Fields**:
- `NewsArticleID` - Identifier
- `NewsTitle` - Title
- `Headline` - Short headline
- `CreatedDate` - When created
- `ModifiedDate` - When last updated
- `NewsStatus` - Active/Inactive status
- `CreatedBy` - Author info (nested)
- `Category` - Category info (nested)

**Excludes** (to reduce payload):
- ❌ `NewsContent` (can be very large)
- ❌ `NewsSource` (not needed in list)
- ❌ `Tags` (not displayed in list view)
- ❌ Foreign key IDs (not needed in list)

**Used by**: `GET /api/news-articles` (paginated list)

---

### 2. NewsArticleResponse (Full DTO for Detail View)
**Purpose**: Complete DTO for single article detail

**Inherits from**: `NewsArticleListItem`

**Additional Fields**:
- `NewsContent` - Full article content
- `NewsSource` - Source of the article
- `CategoryID` - Foreign key for category
- `CreatedByID` - Foreign key for author
- `UpdatedByID` - Foreign key for updater
- `Tags` - List of tags (nested)

**Used by**: `GET /api/news-articles/{id}` (detail view)

---

## 🎯 Benefits

### 1. Performance
- **List endpoint**: Returns ~60% less data (no content, no tags)
- **Faster response times**: Smaller JSON payload
- **Reduced bandwidth**: Especially important for mobile clients

### 2. Maintainability
- **DRY Principle**: Base fields defined once in `NewsArticleListItem`
- **Easy to extend**: Add fields to base class, both DTOs inherit
- **Clear separation**: List vs Detail concerns

### 3. Frontend Optimization
- **List View**: Quick loading, minimal data
- **Detail View**: Full information when needed
- **Better UX**: Faster initial page load

---

## 📐 Inheritance Diagram

```
NewsArticleListItem (Base)
├── NewsArticleID
├── NewsTitle
├── Headline
├── CreatedDate
├── ModifiedDate
├── NewsStatus
├── CreatedBy (nested)
└── Category (nested)
    │
    └── NewsArticleResponse (Inherits all above + adds:)
        ├── NewsContent
        ├── NewsSource
        ├── CategoryID
        ├── CreatedByID
        ├── UpdatedByID
        └── Tags (nested list)
```

---

## 🔧 AutoMapper Configuration

```csharp
// Base mapping for list items
CreateMap<NewsArticle, NewsArticleListItem>()
    .ForMember(dest => dest.CreatedBy, opt => opt.MapFrom(src => src.CreatedBy))
    .ForMember(dest => dest.Category, opt => opt.MapFrom(src => src.Category));

// Detail mapping - inherits base mapping
CreateMap<NewsArticle, NewsArticleResponse>()
    .IncludeBase<NewsArticle, NewsArticleListItem>()
    .ForMember(dest => dest.Tags, opt => opt.MapFrom(src => src.NewsTags.Select(nt => nt.Tag)));
```

---

## 💻 Usage Examples

### List Endpoint (Lightweight)
```http
GET /api/news-articles?pageNumber=1&pageSize=10
```

**Response** (NewsArticleListItem):
```json
{
  "message": "News articles retrieved successfully",
  "statusCode": "OK",
  "data": {
    "items": [
      {
        "newsArticleID": 1,
        "newsTitle": "Breaking News",
        "headline": "Important update",
        "createdDate": "2025-01-01T10:00:00",
        "modifiedDate": null,
        "newsStatus": 1,
        "createdBy": {
          "accountID": 3,
          "accountName": "John Doe",
          "accountEmail": "john@example.com"
        },
        "category": {
          "categoryID": 1,
          "categoryName": "Technology"
        }
      }
    ],
    "totalItems": 100,
    "pageSize": 10,
    "currentPage": 1
  }
}
```

### Detail Endpoint (Full)
```http
GET /api/news-articles/1
```

**Response** (NewsArticleResponse):
```json
{
  "message": "News article retrieved successfully",
  "statusCode": "OK",
  "data": {
    "newsArticleID": 1,
    "newsTitle": "Breaking News",
    "headline": "Important update",
    "createdDate": "2025-01-01T10:00:00",
    "modifiedDate": null,
    "newsStatus": 1,
    "newsContent": "<p>Full article content here... can be very long...</p>",
    "newsSource": "FPT University",
    "categoryID": 1,
    "createdByID": 3,
    "updatedByID": null,
    "createdBy": {
      "accountID": 3,
      "accountName": "John Doe",
      "accountEmail": "john@example.com"
    },
    "category": {
      "categoryID": 1,
      "categoryName": "Technology"
    },
    "tags": [
      {
        "tagID": 1,
        "tagName": "Breaking News",
        "note": "Urgent breaking news"
      },
      {
        "tagID": 2,
        "tagName": "Featured",
        "note": "Featured articles"
      }
    ]
  }
}
```

---

## 🎨 Frontend TypeScript Interfaces

```typescript
// For list view
interface NewsArticleListItem {
  newsArticleID: number;
  newsTitle: string;
  headline: string;
  createdDate: string;
  modifiedDate?: string;
  newsStatus: 0 | 1;
  createdBy?: {
    accountID: number;
    accountName: string;
    accountEmail: string;
  };
  category?: {
    categoryID: number;
    categoryName: string;
  };
}

// For detail view
interface NewsArticleResponse extends NewsArticleListItem {
  newsContent: string;
  newsSource: string;
  categoryID: number;
  createdByID?: number;
  updatedByID?: number;
  tags: Array<{
    tagID: number;
    tagName: string;
    note: string;
  }>;
}
```

---

## 🔄 Service Implementation

```csharp
// GetPagedAsync - Returns lightweight ListItem
public async Task<ApiResult<PaginationResponse<NewsArticleListItem>>> GetPagedAsync(NewsArticleFilter filter)
{
    var (items, totalCount) = await _repository.GetPagedAsync(
        predicate: filter.BuildPredicate(),
        orderBy: filter.BuildOrderBy(),
        includes: new[] { x => x.Category!, x => x.CreatedBy! } // No Tags!
    );
    
    var listItems = _mapper.Map<IEnumerable<NewsArticleListItem>>(items);
    // ...
}

// GetByIdAsync - Returns full Response with all fields
public async Task<ApiResult<NewsArticleResponse>> GetByIdAsync(int id)
{
    var newsArticle = await _repository.GetQueryable()
        .Include(x => x.Category)
        .Include(x => x.CreatedBy)
        .Include(x => x.NewsTags).ThenInclude(nt => nt.Tag) // Include Tags!
        .FirstOrDefaultAsync(x => x.NewsArticleID == id);
    
    var response = _mapper.Map<NewsArticleResponse>(newsArticle);
    // ...
}
```

---

## 📊 Performance Comparison

### Typical List Item (10 articles)
- **With NewsArticleResponse**: ~50KB
  - Includes full content (5KB per article)
  - Includes tags (1KB per article)
  
- **With NewsArticleListItem**: ~20KB (60% reduction!)
  - No content field
  - No tags

### Benefits at Scale
- 100 items: 500KB → 200KB (300KB saved)
- 1000 items: 5MB → 2MB (3MB saved)

---

## ✅ Best Practices

1. **Always use ListItem for paginated lists**
   - Faster response
   - Better user experience
   - Reduced server load

2. **Use Response for detail views**
   - Full information when needed
   - Tags and content included
   - Ready for editing

3. **Frontend caching strategy**
   - Cache list items for navigation
   - Fetch full response on demand
   - Clear cache on update

---

**Pattern successfully implemented! 🎉**

