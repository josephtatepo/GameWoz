import { Link, useLocation } from "wouter";
import { Home, Compass, User, Plus, Bell, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeStore } from "@/components/theme-store";
import { CreatePostModal } from "@/components/create-post-modal";

export function MobileNav({ currentHoodId }: { currentHoodId?: string }) {
  const [location] = useLocation();

  const navItems = [
    { icon: Home, label: "Home", href: "/" },
    { icon: Compass, label: "Explore", href: "/explore" },
    { icon: Plus, label: "Create", href: "/create", primary: true },
    { icon: Play, label: "Watch", href: "/videos" },
    { icon: User, label: "Profile", href: "/profile" },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-background/80 backdrop-blur-xl border-t border-border flex items-center justify-around px-4 z-50 pb-safe">
      <div className="absolute -top-16 right-4">
        <div className="bg-background/80 backdrop-blur-md shadow-sm border border-border/50 rounded-xl">
           <ThemeStore />
        </div>
      </div>
      {navItems.map((item) => {
        const isActive = location === item.href;
        
        if (item.primary) {
          return (
            <CreatePostModal key={item.href} defaultHoodId={currentHoodId}>
              <button className="bg-primary text-primary-foreground p-3 rounded-full shadow-lg shadow-primary/30 transform -translate-y-4 hover:scale-105 active:scale-95 transition-all">
                <item.icon className="w-6 h-6 stroke-[2.5px]" />
              </button>
            </CreatePostModal>
          );
        }

        return (
          <Link key={item.href} href={item.href}>
            <div className={cn(
              "flex flex-col items-center justify-center w-12 h-12 rounded-full transition-colors cursor-pointer",
              isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
            )}>
              <item.icon className={cn("w-6 h-6", isActive && "fill-current/10")} />
            </div>
          </Link>
        );
      })}
    </nav>
  );
}
