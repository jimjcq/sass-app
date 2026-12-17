


import { createContext } from "react";
import type {
  LoginCredentials,
  AuthUser,
  AuthTenant,
} from "../services/auth.service";

export interface AuthContextType {
  user: AuthUser | null;
  tenant: AuthTenant | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | null>(null);

