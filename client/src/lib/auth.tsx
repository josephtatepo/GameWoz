import { createContext, useContext, useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

type AuthState = {
  user: {
    id: string;
    username: string;
    isGuest: boolean;
    joinedHoods: string[];
  } | null;
  login: (asGuest?: boolean, joinedHoods?: string[]) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthState>({
  user: null,
  login: () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthState["user"]>(null);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    // Check local storage for session
    const session = localStorage.getItem("gamewoz_session");
    if (session) {
      const data = JSON.parse(session);
      // Check expiration (14 days)
      const now = new Date().getTime();
      if (now < data.expiresAt) {
        setUser(data.user);
      } else {
        localStorage.removeItem("gamewoz_session");
      }
    }
  }, []);

  const login = (asGuest = false, joinedHoods: string[] = ["pixel", "cozy"]) => {
    const newUser = {
      id: asGuest ? "guest_123" : "user_123",
      username: asGuest ? "Guest" : "Pixel Wizard",
      isGuest: asGuest,
      joinedHoods: asGuest ? [] : joinedHoods,
    };

    // Set 14 day expiration
    const expiresAt = new Date().getTime() + 14 * 24 * 60 * 60 * 1000;
    
    if (!asGuest) {
      localStorage.setItem("gamewoz_session", JSON.stringify({
        user: newUser,
        expiresAt
      }));
      
      toast({
        title: "Welcome back!",
        description: "You are now logged in for 14 days.",
      });
    } else {
      toast({
        title: "Exploring as Guest",
        description: "You are in read-only mode.",
      });
    }

    setUser(newUser);
    setLocation("/");
  };

  const logout = () => {
    localStorage.removeItem("gamewoz_session");
    setUser(null);
    setLocation("/welcome");
    toast({
      title: "Logged out",
      description: "See you next time!",
    });
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
