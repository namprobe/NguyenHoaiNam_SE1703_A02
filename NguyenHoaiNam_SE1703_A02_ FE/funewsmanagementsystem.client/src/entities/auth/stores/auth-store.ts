import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import { apiClient } from "@/core/lib/api-client";
import { authService } from "../services/auth-service";
import type { AuthState, LoginRequest, LoginResponse } from "../types/auth";
import { AccountRole } from "@/shared/types/common";

// Init State - Default values
const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  role: null,
  tokenExpiresAt: null,
  isHydrated: false, // Will be set to true after rehydration
};

// Create Zustand Store with TypeScript
export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set) => ({
        // ====== STATE PROPERTIES ======
        ...initialState,

        // ====== PUBLIC ACTIONS ======
        login: async (credentials: LoginRequest) => {
          try {
            // Set loading state
            set({ isLoading: true, error: null });

            // Call API
            const result = await authService.login(credentials);

            if (result.isSuccess && result.data) {
              const authData = result.data;

              // Parse role string to AccountRole enum
              // Backend returns "Admin" or "Staff" as string
              // Need to convert to numeric enum: Admin = 1, Staff = 2
              const roleEnum = AccountRole[authData.role as keyof typeof AccountRole];

              // Set token in api client for subsequent requests
              apiClient.setToken(authData.token);

              // Update store state
              set({
                token: authData.token,
                user: authData,
                isAuthenticated: true,
                isLoading: false,
                error: null,
                role: roleEnum,
                tokenExpiresAt: authData.expiration,
              });

              return { success: true };
            } else {
              // Login failed
              set({
                isLoading: false,
                error: result.message || "Login failed",
              });
              return { success: false, error: result.message || "Login failed" };
            }
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "Network error";
            set({
              isLoading: false,
              error: errorMessage,
            });
            return { success: false, error: errorMessage };
          }
        },

        logout: () => {
          // Clear token from apiClient
          apiClient.clearToken();

          // Reset store state to init state but keep isHydrated: true
          // to prevent infinite loading spinner
          set({
            ...initialState,
            isHydrated: true, // Keep hydrated state to prevent loading loop
          });
        },

        clearError: () => {
          set({ error: null });
        },

        setLoading: (loading: boolean) => {
          set({ isLoading: loading });
        },

        // ====== PRIVATE ACTIONS ======
        _setUser: (user: LoginResponse | null) => {
          set({ user });
        },

        _setToken: (token: string | null) => {
          set({ token, isAuthenticated: !!token });
          if (token) {
            apiClient.setToken(token);
          } else {
            apiClient.clearToken();
          }
        },

        _setError: (error: string | null) => {
          set({ error });
        },

        _setHydrated: (hydrated: boolean) => {
          set({ isHydrated: hydrated });
        },

        _reset: () => {
          set(initialState);
        },
      }),
      {
        name: "auth-store", // localStorage key name
        partialize: (state) => ({
          // Only persist necessary fields
          token: state.token,
          user: state.user,
          isAuthenticated: state.isAuthenticated,
          role: state.role,
          tokenExpiresAt: state.tokenExpiresAt,
          // Don't persist: isLoading, error, isHydrated (transient state)
        }),
        onRehydrateStorage: () => (state) => {
          // Called after rehydration completes
          console.log("🔄 Auth store rehydrated:", state?.isAuthenticated);
          state?._setHydrated(true);
          
          // If token exists, set it in apiClient
          if (state?.token) {
            apiClient.setToken(state.token);
          }
        },
      }
    ),
    {
      name: "auth-store", // devtools name
    }
  )
);

// =========== SELECTOR HOOKS ===========
export const useAuthUser = () => useAuthStore((state) => state.user);
export const useAuthToken = () => useAuthStore((state) => state.token);
export const useAuthIsAuthenticated = () => useAuthStore((state) => state.isAuthenticated);
export const useAuthLoading = () => useAuthStore((state) => state.isLoading);
export const useAuthError = () => useAuthStore((state) => state.error);
export const useAuthRole = () => useAuthStore((state) => state.role);
export const useAuthIsHydrated = () => useAuthStore((state) => state.isHydrated);

// Derived selectors
export const useUserFullName = () => {
  return useAuthStore((state) => state.user?.accountName || null);
};

