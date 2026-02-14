import { Link, useLocation } from "wouter";
import { Home, Compass, User, Zap, Plus, Bell, Play, Settings, Map, Sliders, MessageSquare, Crosshair } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeStore } from "@/components/theme-store";
import { CreatePostModal } from "@/components/create-post-modal";

export function Sidebar({ currentHoodId }: { currentHoodId?: string }) {
  const [location] = useLocation();

  const navItems = [
    { icon: Home, label: "Home", href: "/" },
    { icon: Map, label: "Map", href: "/map" },
    { icon: Play, label: "Videos", href: "/videos" },
    { icon: MessageSquare, label: "Comms", href: "/messages" },
    { icon: Crosshair, label: "Bounties", href: "/bounties" },
    { icon: Bell, label: "Pulse", href: "/notifications" },
    { icon: Zap, label: "Wallet", href: "/wallet" },
    { icon: Sliders, label: "Tuner", href: "/tuner" },
    { icon: User, label: "Profile", href: "/profile" },
    { icon: Settings, label: "Settings", href: "/settings" },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 h-screen sticky top-0 p-6 border-r border-border/50 bg-background/30 backdrop-blur-[30px] shadow-[0_0_40px_-10px_rgba(0,0,0,0.1)] z-50">
      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-2">
          <h1 
            className="text-3xl font-bold tracking-tight font-logo text-sidebar-foreground glass-text"
            data-text="GameWoz"
          >
            GameWoz
          </h1>
        </div>
        <ThemeStore />
      </div>

      <nav className="space-y-2 flex-1">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group cursor-pointer",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:translate-x-1"
                )}
              >
                <item.icon className={cn("w-5 h-5", isActive ? "stroke-[2.5px]" : "stroke-2")} />
                <span className="font-medium">{item.label}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto">
        <CreatePostModal defaultHoodId={currentHoodId}>
          <button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-3 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-2">
            <Plus className="w-5 h-5" />
            <span>New Post</span>
          </button>
        </CreatePostModal>
      </div>
    </aside>
  );
}
