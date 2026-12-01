import {
  createContext, useCallback, useContext, useEffect, useMemo, useState,
} from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router";
import {
  ADMIN_PASSWORD_CHANGE_REQUIRED_EVENT,
  ADMIN_UNAUTHORIZED_EVENT,
  loginAdmin,
} from "../api/adminClient";

interface AuthContextValue {
  token: string | null;
  isAuthenticated: boolean;
  passwordChangeRequired: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  completePasswordChange: () => void;
  logout: () => void;
}
interface AuthProviderProps { children: ReactNode }

const TOKEN_STORAGE_KEY = "adminToken";
const AuthContext = createContext<AuthContextValue | null>(null);

function getStoredToken(): string | null {
  const token = window.localStorage.getItem(TOKEN_STORAGE_KEY);
  return token?.trim() ? token : null;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const navigate = useNavigate();
  const [token, setToken] = useState<string | null>(getStoredToken);
  const [passwordChangeRequired, setPasswordChangeRequired] = useState(false);

  const logout = useCallback((): void => {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setPasswordChangeRequired(false);
    navigate("/admin/login", { replace: true });
  }, [navigate]);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    const result = await loginAdmin(email, password);
    window.localStorage.setItem(TOKEN_STORAGE_KEY, result.token);
    setToken(result.token);
    setPasswordChangeRequired(result.passwordChangeRequired);
    return result.passwordChangeRequired;
  }, []);

  const completePasswordChange = useCallback((): void => {
    setPasswordChangeRequired(false);
  }, []);

  useEffect(() => {
    window.addEventListener(ADMIN_UNAUTHORIZED_EVENT, logout);
    const requirePasswordChange = () => {
      setPasswordChangeRequired(true);
      navigate("/admin/change-password", { replace: true });
    };
    window.addEventListener(
      ADMIN_PASSWORD_CHANGE_REQUIRED_EVENT,
      requirePasswordChange,
    );
    return () => {
      window.removeEventListener(ADMIN_UNAUTHORIZED_EVENT, logout);
      window.removeEventListener(
        ADMIN_PASSWORD_CHANGE_REQUIRED_EVENT,
        requirePasswordChange,
      );
    };
  }, [logout, navigate]);

  const value = useMemo(() => ({
    token,
    isAuthenticated: token !== null,
    passwordChangeRequired,
    login,
    completePasswordChange,
    logout,
  }), [completePasswordChange, login, logout, passwordChangeRequired, token]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
