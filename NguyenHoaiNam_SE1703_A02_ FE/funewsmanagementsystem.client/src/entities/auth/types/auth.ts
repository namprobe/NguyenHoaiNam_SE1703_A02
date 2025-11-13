import { AccountRole } from "@/shared/types/common";

// Login Request matching backend
export interface LoginRequest {
  accountEmail: string;
  accountPassword: string;
}

// Login Response matching backend C# LoginResponse.cs
export interface LoginResponse {
  token: string;          // Maps to backend "Token"
  expiration: string;     // Maps to backend "Expiration" (ISO date string)
  role: string;           // Maps to backend "Role" (e.g., "Admin", "Staff")
  accountID: number;      // Maps to backend "AccountID"
  accountName: string;    // Maps to backend "AccountName"
  accountEmail: string;   // Maps to backend "AccountEmail"
}

// Auth Store State Interface for Zustand
export interface AuthState {
  // State Properties
  user: LoginResponse | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  role: AccountRole | null;
  tokenExpiresAt: string | null;
  isHydrated: boolean; // Track localStorage rehydration

  // Action Methods
  login: (credentials: LoginRequest) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  clearError: () => void;
  setLoading: (loading: boolean) => void;

  // Internal Methods
  _setUser: (user: LoginResponse | null) => void;
  _setToken: (token: string | null) => void;
  _setError: (error: string | null) => void;
  _setHydrated: (hydrated: boolean) => void;
  _reset: () => void;
}

