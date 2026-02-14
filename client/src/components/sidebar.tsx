import { Link, useLocation } from "wouter";
import { Home, Compass, User, Zap, Plus, Bell, Play, Settings, Map, Crosshair } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeStore } from "@/components/theme-store";
import { CreatePostModal } from "@/components/create-post-modal";

export function Sidebar({ currentHoodId }: { currentHoodId?: string }) {
  const [location] = useLocation();

  const navItems = [
    { icon: Home, label: "Home", href: "/" },
    { icon: Map, label: "Map", href: "/map" },
    { icon: Play, label: "Videos", href: "/videos" },
    { icon: Crosshair, label: "Bounties", href: "/bounties" },
    { icon: Bell, label: "Pulse", href: "/notifications" },
    { icon: Zap, label: "Wallet", href: "/wallet" },
    { icon: User, label: "Profile", href: "/profile" },
    { icon: Settings, label: "Settings", href: "/settings" },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 h-screen sticky top-0 p-6 border-r border-border bg-background z-50">
      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 bg-primary rounded-none animate-pulse" />
          <h1 
            className="text-2xl font-bold tracking-tighter font-display uppercase"
          >
            GameWoz
          </h1>
        </div>
        <ThemeStore />
      </div>

      <nav className="space-y-1 flex-1">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3 transition-all duration-200 group cursor-pointer border border-transparent",
                  isActive
                    ? "bg-primary text-primary-foreground font-bold"
                    : "text-muted-foreground hover:text-foreground hover:border-border"
                )}
              >
                <item.icon className={cn("w-5 h-5", isActive ? "stroke-[2.5px]" : "stroke-2")} />
                <span className="font-medium uppercase tracking-wide text-sm">{item.label}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto">
        <CreatePostModal defaultHoodId={currentHoodId}>
          <button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-4 font-bold transition-all flex items-center justify-center gap-2 uppercase tracking-wide text-sm border border-transparent hover:border-white">
            <Plus className="w-5 h-5" />
            <span>New Post</span>
          </button>
        </CreatePostModal>
      </div>
    </aside>
  );
}
