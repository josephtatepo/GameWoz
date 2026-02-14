import { Sidebar } from "./sidebar";
import { RightPanel } from "./right-panel";
import { MobileNav } from "./mobile-nav";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useEffect } from "react";

interface LayoutProps {
  children: React.ReactNode;
  currentHoodId?: string;
}

export function Layout({ children, currentHoodId }: LayoutProps) {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    // Redirect to landing if not authenticated at all
    if (user === null) {
      setLocation("/welcome");
    } else if (user.joinedHoods.length === 0 && !user.isGuest) {
      // If user is logged in but hasn't joined any hoods, redirect to onboarding
      // Exception: Onboarding page itself (layout isn't used there usually, but just in case)
      setLocation("/onboarding");
    }
  }, [user, setLocation]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/20">
      <div className="flex max-w-7xl mx-auto">
        <Sidebar currentHoodId={currentHoodId} />
        
        <main className="flex-1 min-w-0 border-x border-border/0 md:border-border/50 min-h-screen relative pb-20 md:pb-0">
          <div className="max-w-[600px] mx-auto w-full">
            {children}
          </div>
        </main>
        
        <RightPanel />
      </div>
      <MobileNav currentHoodId={currentHoodId} />
    </div>
  );
}
