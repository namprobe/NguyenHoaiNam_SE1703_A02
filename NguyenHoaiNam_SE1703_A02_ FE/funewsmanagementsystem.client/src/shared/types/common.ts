// Enums matching backend
export enum Status {
  Inactive = 0,
  Active = 1,
}

export enum AccountRole {
  Admin = 0,
  Staff = 1,
  Lecturer = 2,
}

// API Response types matching backend ApiResult
export interface ApiResult<T = unknown> {
  isSuccess?: boolean;
  data?: T;
  message: string;
  statusCode?: string;
}

// Pagination Response matching backend PaginationResponse
export interface PaginationResponse<T = unknown> {
  items: T[];
  totalItems: number;
  pageSize: number;
  currentPage: number;
  totalItemsOnPage: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

// OData Query Parameters
export interface ODataParams {
  $top?: number;
  $skip?: number;
  $filter?: string;
  $orderby?: string;
  $expand?: string;
  $select?: string;
  $count?: boolean;
  [key: string]: string | number | boolean | undefined;
}

// Form types
export interface FormState {
  isLoading: boolean;
  errors: Record<string, string>;
  success: boolean;
}

// Utility type for dropdown/select options
export interface SelectOption {
  value: string | number;
  label: string;
}

