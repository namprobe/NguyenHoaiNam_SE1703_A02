# NguyenHoaiNam_SE1703_A02 - FU News Management System

Hệ thống quản lý tin tức FU - Bài tập lớn môn PRN232

## 📋 Mô tả dự án

Dự án bao gồm 2 phần:
- **Backend**: ASP.NET Core Web API (.NET 8) - RESTful API với Clean Architecture
- **Frontend**: React 19 + TypeScript + Vite - Modern SPA với Tailwind CSS

## 🏗️ Cấu trúc thư mục

```
NguyenHoaiNam_SE1703_A02/
├── NguyenHoaiNam_SE1703_A02_BE/          # Backend - C# Web API
│   ├── FUNewsManagementSystem.API/       # API Layer (Controllers, Middleware)
│   ├── FUNewsManagementSystem.BLL/       # Business Logic Layer (Services, DTOs)
│   └── FUNewsManagementSystem.DAL/       # Data Access Layer (EF Core, Entities)
│
└── NguyenHoaiNam_SE1703_A02_ FE/         # Frontend - React TypeScript
    └── funewsmanagementsystem.client/    # React Application
        ├── src/
        │   ├── core/                     # Core functionality
        │   ├── entities/                 # Domain entities
        │   ├── features/                 # Feature modules
        │   └── shared/                   # Shared components
        └── package.json
```

## 🚀 Hướng dẫn cài đặt

### Yêu cầu hệ thống

- **.NET 8 SDK** - [Download here](https://dotnet.microsoft.com/download/dotnet/8.0)
- **Node.js 18+** và **npm** - [Download here](https://nodejs.org/)
- **SQL Server** (LocalDB, Express hoặc Full)
- **Git** - [Download here](https://git-scm.com/)

### 1️⃣ Clone Repository

```bash
git clone git@github.com:namprobe/NguyenHoaiNam_SE1703_A02.git
cd NguyenHoaiNam_SE1703_A02
```

---

## 🔧 Cấu hình Backend (C# API)

### Bước 1: Tạo file `.env` hoặc cấu hình `appsettings.json`

Vào thư mục backend:

```bash
cd NguyenHoaiNam_SE1703_A02_BE/FUNewsManagementSystem.API
```

**Tùy chọn A: Sử dụng file `.env`** (Khuyến nghị)

Tạo file `.env` từ template:

```bash
copy .env.example .env       # Windows
# hoặc
cp .env.example .env         # Linux/Mac
```

Chỉnh sửa file `.env` với thông tin của bạn:

```env
# Database Configuration
ConnectionStrings__DefaultConnection=Server=localhost;Database=FUNewsManagement;Trusted_Connection=True;TrustServerCertificate=True;

# JWT Configuration
Jwt__Secret=your-super-secret-key-at-least-32-characters-long
Jwt__Issuer=FUNewsManagementSystem
Jwt__Audience=FUNewsManagementSystem
Jwt__ExpiryMinutes=60

# CORS
Cors__AllowedOrigins__0=http://localhost:5173
```

**Tùy chọn B: Cấu hình trực tiếp trong `appsettings.json`**

Chỉnh sửa file `appsettings.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=FUNewsManagement;Trusted_Connection=True;TrustServerCertificate=True;"
  },
  "Jwt": {
    "Secret": "your-super-secret-key-at-least-32-characters-long",
    "Issuer": "FUNewsManagementSystem",
    "Audience": "FUNewsManagementSystem",
    "ExpiryMinutes": 60
  },
  "Cors": {
    "AllowedOrigins": ["http://localhost:5173"]
  }
}
```

### Bước 2: Cài đặt dependencies và chạy migrations

```bash
# Restore packages
dotnet restore

# Chạy database migrations (từ thư mục API)
dotnet ef database update --project ../FUNewsManagementSystem.DAL

# Hoặc nếu ở thư mục gốc solution:
cd NguyenHoaiNam_SE1703_A02_BE
dotnet ef database update --project FUNewsManagementSystem.DAL --startup-project FUNewsManagementSystem.API
```

### Bước 3: Chạy API

```bash
cd FUNewsManagementSystem.API
dotnet run
```

API sẽ chạy tại: **http://localhost:5214**  
Swagger UI: **http://localhost:5214/swagger**

### Tài khoản mặc định (được seed tự động)

| Email | Password | Role |
|-------|----------|------|
| admin@fu.edu.vn | Admin@123 | Admin |
| staff@fu.edu.vn | Staff@123 | Staff |
| lecturer@fu.edu.vn | Lecturer@123 | Lecturer |

---

## 🎨 Cấu hình Frontend (React TypeScript)

### Bước 1: Cài đặt dependencies

```bash
cd NguyenHoaiNam_SE1703_A02_ FE/funewsmanagementsystem.client
npm install
```

### Bước 2: Tạo file `.env`

Tạo file `.env` từ template:

```bash
copy .env.example .env       # Windows
# hoặc
cp .env.example .env         # Linux/Mac
```

Nội dung file `.env`:

```env
# API Configuration
VITE_BASE_URL=http://localhost:5214

# Application Information
VITE_APP_NAME=FU News Management System
VITE_APP_VERSION=1.0.0

# Development
VITE_DEBUG=true
```

> **⚠️ Lưu ý**: File `.env` chứa thông tin nhạy cảm và **KHÔNG được commit lên Git**. Chỉ commit file `.env.example` làm template.

### Bước 3: Chạy Development Server

```bash
npm run dev
```

Frontend sẽ chạy tại: **http://localhost:5173**

### Bước 4: Build cho Production (optional)

```bash
npm run build
```

Output sẽ được tạo trong thư mục `dist/`

---

## 📚 Tech Stack

### Backend
- **ASP.NET Core 8** - Web API Framework
- **Entity Framework Core** - ORM
- **SQL Server** - Database
- **JWT Authentication** - Token-based auth
- **Serilog** - Logging
- **Swagger/OpenAPI** - API Documentation

### Frontend
- **React 19** - UI Library
- **TypeScript** - Type Safety
- **Vite** - Build Tool
- **Zustand** - State Management
- **React Router** - Routing
- **Tailwind CSS** - Styling
- **Lucide React** - Icons

---

## 🔐 Authentication Flow

1. Login tại `/login` với email/password
2. Backend trả về JWT token
3. Token được lưu trong localStorage và Zustand store
4. Các request tiếp theo sẽ gửi token qua header: `Authorization: Bearer <token>`
5. `AuthGuard` bảo vệ các routes theo role (Admin/Staff/Lecturer)

---

## 📖 API Documentation

Sau khi chạy backend, truy cập Swagger UI tại:

**http://localhost:5214/swagger**

### Main Endpoints

| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/api/auth/login` | POST | Đăng nhập | ❌ |
| `/api/auth/profile` | GET | Lấy thông tin user | ✅ |
| `/api/news-articles` | GET | Danh sách tin tức | ❌ |
| `/api/news-articles/{id}` | GET | Chi tiết tin tức | ❌ |
| `/api/news-articles` | POST | Tạo tin tức | ✅ (Staff) |
| `/api/news-articles/{id}` | PUT | Cập nhật tin tức | ✅ (Staff) |
| `/api/news-articles/{id}` | DELETE | Xóa tin tức | ✅ (Staff) |
| `/api/categories` | GET | Danh sách danh mục | ❌ |
| `/api/system-accounts` | GET | Danh sách tài khoản | ✅ (Admin) |

---

## 🐛 Troubleshooting

### Backend Issues

**1. Lỗi connection string / không kết nối được database:**

```bash
# Kiểm tra SQL Server đang chạy
# Cập nhật connection string trong appsettings.json hoặc .env
# Ví dụ cho LocalDB:
Server=(localdb)\\mssqllocaldb;Database=FUNewsManagement;Trusted_Connection=True;
```

**2. Lỗi migration:**

```bash
# Xóa database và tạo lại
dotnet ef database drop --project FUNewsManagementSystem.DAL --startup-project FUNewsManagementSystem.API
dotnet ef database update --project FUNewsManagementSystem.DAL --startup-project FUNewsManagementSystem.API
```

**3. Lỗi CORS:**

Đảm bảo frontend URL đã được thêm vào `appsettings.json`:

```json
"Cors": {
  "AllowedOrigins": ["http://localhost:5173"]
}
```

### Frontend Issues

**1. Lỗi `VITE_BASE_URL is not defined`:**

- Đảm bảo đã tạo file `.env` từ `.env.example`
- Restart dev server sau khi thay đổi `.env`

**2. Lỗi CORS khi gọi API:**

- Kiểm tra backend đang chạy
- Kiểm tra CORS configuration trong backend
- Kiểm tra `VITE_BASE_URL` trong `.env` đúng với URL backend

**3. Lỗi 401 Unauthorized:**

- Token hết hạn → Đăng nhập lại
- Token không hợp lệ → Clear localStorage và đăng nhập lại

---

## 📦 Cấu trúc Database

### Main Tables

- **SystemAccounts** - Tài khoản người dùng (Admin/Staff/Lecturer)
- **NewsArticles** - Tin tức
- **Categories** - Danh mục tin tức
- **Tags** - Tags cho tin tức
- **NewsTags** - Bảng trung gian (Many-to-Many)

### ERD Overview

```
SystemAccounts (1) ----< (N) NewsArticles
NewsArticles (N) ----< (N) Tags (through NewsTags)
Categories (1) ----< (N) NewsArticles
```

---

## 👨‍💻 Author

**Nguyễn Hoài Nam**  
Mã sinh viên: SE1703  
Trường: FPT University  
Môn học: PRN232 - Advanced Cross-platform Application Programming With .NET

---

## 📝 License

Dự án này được tạo cho mục đích học tập tại FPT University.

---

## 🆘 Support

Nếu gặp vấn đề, vui lòng:
1. Kiểm tra lại các bước cài đặt
2. Xem phần Troubleshooting
3. Kiểm tra logs trong console (Backend & Frontend)
4. Liên hệ giảng viên hoặc bạn cùng lớp

**Happy Coding! 🚀**

