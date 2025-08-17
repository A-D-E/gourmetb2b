// API Response Types based on PRD requirements

export interface AuthRegisterRequest {
  mail: string;
  password: string;
}

export interface AuthRegisterResponse {
  message: string;
}

export interface AuthLoginRequest {
  mail: string;
  password: string;
}

export interface AuthLoginResponse {
  jwt: string;
  user_id: string;
}

export interface ApiError {
  message: string;
  status?: number;
  details?: unknown;
}