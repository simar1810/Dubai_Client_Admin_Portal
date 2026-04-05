import type { User } from "./models";

export interface ApiResponse<T = unknown> {
  status_code: number;
  data: T;
  message: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  limitCount: number;
  skip: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  list: T[];
  pagination: PaginationMeta;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface LoginTokens {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface OtpVerifyResponse {
  isNewUser: boolean;
  accessToken?: string;
  refreshToken?: string;
  user?: User;
  registrationToken?: string;
  tenantId?: string;
}
