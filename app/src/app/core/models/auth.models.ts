export interface User {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  emailVerified: boolean;
  createdAt: string;
}

export interface Session {
  token: string; // Always empty: the token is in HttpOnly cookie
  expiresAt: string;
}

export interface AuthData {
  user: User;
  session: Session;
}

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name?: string;
}
