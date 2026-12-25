import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

import { loginPartner } from "../services/authService";
import type { PartnerUser } from "../types";

interface AuthContextType {
  user: PartnerUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PartnerUser | null>(() => {
    const savedUser = localStorage.getItem("partner_user");

    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [loading] = useState(false);

  const login = async (email: string, password: string) => {
    const response = await loginPartner({ email, password });

    const role = response.role
      .trim()
      .toUpperCase()
      .replace(/^ROLE_/, "");

    if (role !== "DELIVERY_PARTNER") {
      throw new Error(
        "Access denied. Please use a Delivery Partner account."
      );
    }

    const partner: PartnerUser = {
      userId: response.userId,
      fullName: response.fullName,
      email: response.email,
      role,
    };

    localStorage.setItem("partner_token", response.token);
    localStorage.setItem("partner_user", JSON.stringify(partner));

    setUser(partner);
  };

  const logout = () => {
    localStorage.removeItem("partner_token");
    localStorage.removeItem("partner_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}