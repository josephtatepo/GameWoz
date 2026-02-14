import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "./queryClient";

type UserData = {
  id: number;
  username: string;
  displayName: string;
  bio: string;
  avatar: string;
  role: string;
  balance: number;
  interests: string[];
  joinedHoods: string[];
  isGuest?: boolean;
};

type AuthState = {
  user: UserData | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string, displayName: string, interests?: string[]) => Promise<void>;
  loginAsGuest: () => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthState>({
  user: null,
  loading: true,
  login: async () => {},
  register: async () => {},
  loginAsGuest: () => {},
  logout: () => {},
  refreshUser: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const fetchUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setUser(data);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const login = async (username: string, password: string) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ username, password }),
    });

    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "Login failed");
    }

    const data = await res.json();
    setUser(data);
    queryClient.clear();
    toast({ title: "Welcome back!", description: `Logged in as @${data.username}` });
    setLocation("/");
  };

  const register = async (username: string, password: string, displayName: string, interests: string[] = []) => {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ username, password, displayName }),
    });

    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "Registration failed");
    }

    const data = await res.json();

    if (interests.length > 0) {
      await fetch("/api/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ interests }),
      });
    }

    for (const hood of interests) {
      await fetch(`/api/neighborhoods/${hood}/join`, {
        method: "POST",
        credentials: "include",
      });
    }

    const freshRes = await fetch("/api/auth/me", { credentials: "include" });
    if (freshRes.ok) {
      const freshUser = await freshRes.json();
      setUser(freshUser);
    } else {
      setUser(data);
    }

    queryClient.clear();
    toast({ title: "Welcome!", description: "Your citizen ID has been minted." });
    setLocation("/");
  };

  const loginAsGuest = () => {
    setUser({
      id: 0,
      username: "guest",
      displayName: "Guest",
      bio: "",
      avatar: "",
      role: "guest",
      balance: 0,
      interests: [],
      joinedHoods: [],
      isGuest: true,
    });
    toast({ title: "Exploring as Guest", description: "You are in read-only mode." });
    setLocation("/");
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    setUser(null);
    queryClient.clear();
    setLocation("/welcome");
    toast({ title: "Logged out", description: "See you next time!" });
  };

  const refreshUser = async () => {
    await fetchUser();
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, loginAsGuest, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
