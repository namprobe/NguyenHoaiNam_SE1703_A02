// Helper function to normalize URL by removing trailing slash
function normalizeUrl(url: string): string {
  return url.endsWith('/') ? url.slice(0, -1) : url;
}

const BASE_URL = normalizeUrl(import.meta.env.VITE_BASE_URL || "http://localhost:5214");

export const env = {
  // API Configuration
  BASE_URL,

  // App config
  APP_NAME: import.meta.env.VITE_APP_NAME || "FU News Management System",
  APP_DESCRIPTION: import.meta.env.VITE_APP_DESCRIPTION || "FU News CMS",
  APP_VERSION: import.meta.env.VITE_APP_VERSION || "1.0.0",

  // Auth config
  TOKEN_EXPIRY: import.meta.env.VITE_TOKEN_EXPIRY || "2h",

  // Development
  NODE_ENV: import.meta.env.MODE || "development",
  IS_DEVELOPMENT: import.meta.env.MODE === "development",
  IS_PRODUCTION: import.meta.env.MODE === "production",
  DEBUG: import.meta.env.VITE_DEBUG === "true",

  // API Endpoints
  ENDPOINTS: {
    AUTH: {
      LOGIN: "/api/auth/login",
    },
    SYSTEM_ACCOUNTS: {
      LIST: "/api/system-accounts",
      DETAIL: (id: number) => `/api/system-accounts/${id}`,
      CREATE: "/api/system-accounts",
      UPDATE: (id: number) => `/api/system-accounts/${id}`,
      DELETE: (id: number) => `/api/system-accounts/${id}`,
    },
    CATEGORIES: {
      LIST: "/api/categories",
      DETAIL: (id: number) => `/api/categories/${id}`,
      CREATE: "/api/categories",
      UPDATE: (id: number) => `/api/categories/${id}`,
      DELETE: (id: number) => `/api/categories/${id}`,
      DROPDOWN: "/api/categories/dropdown",
    },
    NEWS_ARTICLES: {
      BASE: "/api/news-articles",
      LIST: "/api/news-articles",
      DETAIL: (id: number) => `/api/news-articles/${id}`,
      CREATE: "/api/news-articles",
      UPDATE: (id: number) => `/api/news-articles/${id}`,
      DELETE: (id: number) => `/api/news-articles/${id}`,
    },
    TAGS: {
      LIST: "/api/tags",
    },
  }
} as const;

// Validation function to ensure required env vars are present
export function validateEnv() {
  const requiredVars = ["VITE_BASE_URL"];

  const missing = requiredVars.filter(v => !import.meta.env[v]);

  if (missing.length > 0) {
    console.warn(`Missing optional environment variables: ${missing.join(', ')}`);
  }
}

