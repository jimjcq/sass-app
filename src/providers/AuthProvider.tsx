

import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  login as loginService,
  logout as logoutService,
  getCurrentUser,
  type LoginCredentials,
  type AuthUser,
  type AuthTenant,
} from "../services/auth.service";

import { AuthContext } from "./AuthContext";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [tenant, setTenant] = useState<AuthTenant | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const checkSession = async () => {
      try {
        const response = await getCurrentUser();

        if (!active) return;

        if (response?.success && response.data) {
          const currentUser = response.data;

          setUser({
            id: currentUser.id,
            name: currentUser.name,
            email: currentUser.email,
            role: currentUser.role,
          });

          setTenant(currentUser.tenant);
        }
      } catch (error) {
        console.error("Error verificando sesión:", error);
      } finally {
        if (active) setLoading(false);
      }
    };

    void checkSession();

    return () => {
      active = false;
    };
  }, []);

  const login = async (credentials: LoginCredentials) => {
    const response = await loginService(credentials);

    if (!response.data) {
      throw new Error("No se recibieron los datos de la sesión");
    }

    setUser(response.data.user);
    setTenant(response.data.tenant);
  };

  const logout = async () => {
    await logoutService();
    setUser(null);
    setTenant(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        tenant,
        loading,
        isAuthenticated: Boolean(user && tenant),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

