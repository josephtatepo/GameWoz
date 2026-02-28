import { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "./queryClient";
import { getSupabase } from "./supabase";
import type { SupabaseClient, Session } from "@supabase/supabase-js";

type UserData = {
  id: number;
  username: string;
  handle?: string | null;
  displayName: string;
  bio: string;
  avatar: string;
  coverPhoto?: string;
  email?: string;
  role: string;
  balance: number;
  interests: string[];
  joinedHoods: string[];
  isGuest?: boolean;
};

type AuthState = {
  user: UserData | null;
  loading: boolean;
  session: Session | null;
  signInWithProvider: (provider: "google" | "twitter" | "discord") => Promise<void>;
  signUpWithEmail: (email: string, password: string) => Promise<{ error?: string }>;
  signInWithEmail: (email: string, password: string) => Promise<{ error?: string }>;
  loginAsGuest: () => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthState>({
  user: null,
  loading: true,
  session: null,
  signInWithProvider: async () => {},
  signUpWithEmail: async () => ({}),
  signInWithEmail: async () => ({}),
  loginAsGuest: () => {},
  logout: () => {},
  refreshUser: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserData | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const supabaseRef = useRef<SupabaseClient | null>(null);

  const fetchAppUser = useCallback(async (accessToken: string) => {
    try {
      const res = await fetch("/api/auth/me", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data);
        return data;
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    let subscription: { unsubscribe: () => void } | null = null;

    getSupabase().then(async (sb) => {
      supabaseRef.current = sb;

      const { data: { session: s } } = await sb.auth.getSession();
      setSession(s);
      if (s?.access_token) {
        await fetchAppUser(s.access_token);
      }
      setLoading(false);

      const { data: { subscription: sub } } = sb.auth.onAuthStateChange((_event, s) => {
        setSession(s);
        if (s?.access_token) {
          fetchAppUser(s.access_token);
        } else {
          setUser(null);
        }
      });
      subscription = sub;
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, [fetchAppUser]);

  const signInWithProvider = async (provider: "google" | "twitter" | "discord") => {
    const sb = supabaseRef.current || await getSupabase();
    // Supabase uses "x" for X/Twitter OAuth 2.0
    const supabaseProvider = provider === "twitter" ? "x" : provider;
    const { error } = await sb.auth.signInWithOAuth({
      provider: supabaseProvider,
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (error) {
      toast({ title: "Login failed", description: error.message, variant: "destructive" });
    }
  };

  const signUpWithEmail = async (email: string, password: string): Promise<{ error?: string }> => {
    const sb = supabaseRef.current || await getSupabase();
    const { data, error } = await sb.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: window.location.origin },
    });
    if (error) {
      return { error: error.message };
    }
    if (data?.session?.access_token) {
      setSession(data.session);
      await fetchAppUser(data.session.access_token);
    }
    return {};
  };

  const signInWithEmail = async (email: string, password: string): Promise<{ error?: string }> => {
    const sb = supabaseRef.current || await getSupabase();
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) {
      return { error: error.message };
    }
    return {};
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
    const sb = supabaseRef.current || await getSupabase();
    await sb.auth.signOut();
    setUser(null);
    setSession(null);
    queryClient.clear();
    setLocation("/welcome");
    toast({ title: "Logged out", description: "See you next time!" });
  };

  const refreshUser = async () => {
    if (session?.access_token) {
      await fetchAppUser(session.access_token);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, session, signInWithProvider, signUpWithEmail, signInWithEmail, loginAsGuest, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
