// Authentication specific types

export interface AuthCredentials {
  mail: string;
  password: string;
}

export interface AuthResponse {
  jwt?: string;
  user_id?: string;
  token?: string; // Keep for backward compatibility
  user?: {
    id: string;
    email: string;
    name?: string;
  };
  sessionId?: string;
}

// PRD-specific authentication types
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

export interface PasswordResetRequest {
  mail: string;
}

export interface PasswordResetResponse {
  message: string;
}

export interface PasswordResetStep2Request {
  mail: string;
  resetCode: string;
  newPassword: string;
}

export interface PasswordResetStep2Response {
  message: string;
}