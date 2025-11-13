import { AccountRole } from "@/shared/types/common";
import type { PaginationParams } from "@/core/lib/api-client";

// System Account Response matching backend
export interface SystemAccountResponse {
  accountID: number;
  accountName: string;
  accountEmail: string;
  accountRole: AccountRole;
}

// Create System Account Request matching backend
export interface CreateSystemAccountRequest {
  accountName: string;
  accountEmail: string;
  accountPassword: string;
  confirmPassword: string;
  accountRole: AccountRole;
}

// Update System Account Request matching backend
export interface SystemAccountRequest {
  accountName: string;
  accountEmail: string;
  accountRole: AccountRole;
}

// System Account Filter matching backend
export interface SystemAccountFilter extends PaginationParams {
  accountRole?: AccountRole;
}

