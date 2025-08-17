// Generic API types

export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string;
  success: boolean;
}

export interface DatabaseQuery {
  where?: Record<string, unknown>;
  fields?: string[] | Record<string, unknown>;
  limit?: number;
  offset?: number;
  orderBy?: Record<string, 'ASC' | 'DESC'>;
}

export interface DatabaseUpdateRequest {
  fields: Record<string, unknown>;
}

export interface DatabaseUpdateResponse {
  id: string | number;
  sequence: number;
  createdAt: string;
  createdBy: string;
  modifiedAt: string;
  modifiedBy: string;
  fields: Record<string, unknown>;
}

export interface DatabaseResponse<T = unknown> {
  data?: T[];
  success: boolean;
  error?: string;
  total?: number;
}

// Interface for API responses that might contain errors
export interface ApiErrorResponse {
  error?: boolean | string;
  message?: string;
  jwt?: string;
  user_id?: string;
}