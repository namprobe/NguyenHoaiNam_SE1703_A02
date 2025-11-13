// Profile types
export interface ProfileResponse {
  accountID: number;
  accountName: string;
  accountEmail: string;
  accountRole: number;
  roleName: string;
}

export interface UpdateProfileRequest {
  accountName: string;
  newPassword?: string; // Optional - only if changing password
}

