# FU News Management System - Client

React TypeScript client application for FU News Management System, built with **Clean Architecture** principles.

## 📁 Project Structure

```
src/
├── core/              # Core functionality (không phụ thuộc vào domain)
│   ├── config/        # Environment & API endpoint configuration
│   ├── lib/           # Generic libraries (API client, utilities)
│   └── utils/         # Helper functions
├── shared/            # Shared resources (cross-domain)
│   ├── types/         # Common types, interfaces, enums
│   ├── ui/            # Reusable UI components (Button, Input, Card, etc.)
│   ├── hooks/         # Custom React hooks
│   └── utils/         # Utility functions (cn for Tailwind)
├── entities/          # Domain entities (business logic)
│   ├── auth/          # Authentication entity
│   │   ├── services/  # API services
│   │   ├── stores/    # Zustand state management
│   │   └── types/     # Entity-specific types
│   ├── categories/    # News categories
│   ├── news-articles/ # News articles
│   ├── tags/          # Article tags
│   └── system-accounts/ # User accounts
└── features/          # Feature modules (UI + business logic)
    ├── auth/          # Login, AuthGuard
    ├── admin/         # Admin features (System Accounts, Reports)
    └── staff/         # Staff features (News, Categories, Profile)
```

## 🚀 Tech Stack

- **React 19** + **TypeScript** - Modern UI library
- **Vite** - Fast build tool
- **Zustand** - Lightweight state management (devtools, persist)
- **React Router** - Client-side routing
- **Tailwind CSS v3** - Utility-first CSS framework
- **Clean Architecture** - Separation of concerns (Core → Entities → Features)

## ⚙️ Setup Instructions

### 1. Environment Variables

Create a `.env` file in the root directory:

```env
VITE_BASE_URL=http://localhost:5214
VITE_APP_NAME=FU News Management System
VITE_APP_VERSION=1.0.0
VITE_DEBUG=true
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Run Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### 4. Build for Production

```bash
npm run build
```

Output will be in the `dist/` folder.

## 🔐 Authentication Flow

1. User enters credentials in `LoginForm`
2. `authService` calls backend API `/api/auth/login`
3. On success, token is stored in:
   - Zustand store (in-memory)
   - LocalStorage (persist)
   - ApiClient (for subsequent requests)
4. `AuthGuard` protects routes based on user role
5. Auto-logout on 401 response

## 📊 API Integration

### OData Support

Backend uses OData for pagination & filtering:

```typescript
// Example: Get paginated news articles
const result = await newsArticleService.getList({
  $top: 10,
  $skip: 0,
  $filter: "newsStatus eq 1", // Active only
  $orderby: "createdDate desc",
});
```

### API Response Format

All APIs return `ApiResult<T>`:

```typescript
interface ApiResult<T> {
  isSuccess: boolean;
  data?: T;
  message: string;
  statusCode?: string;
}
```

Paginated responses return `PaginationResponse<T>`:

```typescript
interface PaginationResponse<T> {
  items: T[];
  totalItems: number;
  pageSize: number;
  currentPage: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}
```

## 🎨 UI Components

Basic components are available in `src/shared/ui/`:

- `Button` - Primary, secondary, outline, destructive variants
- `Input` - Form input with validation styles
- `Label` - Form labels
- `Card` - Content container with header, content, footer

## 🔑 Role-Based Access

### Admin (`AccountRole.Admin`)
- ✅ Manage system accounts
- ✅ Generate reports & statistics
- ✅ View all news articles
- ✅ Manage categories

### Staff (`AccountRole.Staff`)
- ✅ Manage news articles (CRUD)
- ✅ Manage article tags
- ✅ Manage categories
- ✅ View own article history
- ✅ Update personal profile

## 📝 Current Features

### ✅ Completed
- Clean Architecture foundation
- API Client with generic type support
- Authentication (Login, Logout, Token management)
- AuthGuard for route protection
- Zustand stores (auth)
- React Router setup
- Admin & Staff dashboards (placeholder)
- Responsive UI with Tailwind CSS

### 🚧 TODO (Ready for Implementation)
- **Admin Features:**
  - System Account Management (CRUD with dialog)
  - Report Statistics (date range filter)
- **Staff Features:**
  - News Article Management (CRUD with tags)
  - Category Management (CRUD with confirmation)
  - Profile Management
  - Article History
- **Shared Components:**
  - DataTable (with pagination, sorting, filtering)
  - FormDialog (for Create/Update)
  - ConfirmDialog (for Delete actions)
  - Select/Dropdown components
  - Date Picker
  - Rich Text Editor (for news content)

## 🛠️ Development Guidelines

### Adding a New Feature

1. **Create entity** (if new domain):
   ```
   entities/your-entity/
   ├── services/your-entity-service.ts
   ├── stores/your-entity-store.ts (if needed)
   └── types/your-entity.ts
   ```

2. **Create feature module**:
   ```
   features/your-feature/
   ├── components/YourComponent.tsx
   ├── hooks/useYourFeature.ts (if needed)
   └── pages/YourPage.tsx
   ```

3. **Add route** in `App.tsx`:
   ```typescript
   <Route path="/your-route" element={
     <AuthGuard allowedRoles={[AccountRole.Admin]}>
       <YourPage />
     </AuthGuard>
   } />
   ```

### State Management Pattern

- **Global state** → Zustand stores (`entities/*/stores/`)
- **Component state** → React `useState`
- **Server state** → Direct API calls in components (or use React Query)

### Styling Guidelines

- Use Tailwind utility classes
- Use `cn()` helper for conditional classes
- Follow mobile-first approach
- Use design tokens from `index.css` (colors, spacing)

## 🐛 Troubleshooting

### Build Errors

1. **Path alias not working**: Restart VS Code after tsconfig changes
2. **Tailwind not applying**: Check `postcss.config.js` and `tailwind.config.js`
3. **Token not persisting**: Check browser's LocalStorage

### API Errors

1. **401 Unauthorized**: Check token in LocalStorage, may need to re-login
2. **CORS errors**: Ensure backend CORS is configured for `http://localhost:5173`
3. **404 Not Found**: Check API endpoint URLs in `core/config/env.ts`

## 📦 Dependencies

```json
{
  "dependencies": {
    "react": "^19.2.0",
    "react-dom": "^19.2.0",
    "react-router-dom": "^6.x",
    "zustand": "^4.x",
    "@tanstack/react-table": "^8.x",
    "zod": "^3.x",
    "react-hook-form": "^7.x",
    "clsx": "^2.x",
    "tailwind-merge": "^2.x",
    "lucide-react": "^0.x",
    "date-fns": "^3.x"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^5.1.0",
    "tailwindcss": "3.4.0",
    "typescript": "~5.9.3",
    "vite": "^7.2.2"
  }
}
```

## 📖 References

- [React Documentation](https://react.dev/)
- [Zustand](https://github.com/pmndrs/zustand)
- [React Router](https://reactrouter.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)

## 👨‍💻 Author

NguyenHoaiNam - SE1703 - FPT University

---

**Note**: This is a foundation build. You can now implement the remaining management features (System Accounts, News Articles, Categories, Reports) using the established patterns. Follow the entity → service → component flow for consistency.
