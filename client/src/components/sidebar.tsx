import { Link, useLocation } from "wouter";
import { Home, Compass, User, Zap, Plus, Bell, Play, Settings, Map, Crosshair, MessageSquare, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeStore } from "@/components/theme-store";
import { CreatePostModal } from "@/components/create-post-modal";
import { useAuth } from "@/lib/auth";

export function Sidebar({ currentHoodId }: { currentHoodId?: string }) {
  const [location] = useLocation();
  const { user } = useAuth();

  const navItems = [
    { icon: Home, label: "Home", href: "/" },
    { icon: Map, label: "Map", href: "/map" },
    { icon: MessageSquare, label: "Comms", href: "/messages" },
    { icon: Play, label: "Videos", href: "/videos" },
    { icon: Crosshair, label: "Bounties", href: "/bounties" },
    { icon: Bell, label: "Pulse", href: "/notifications" },
    { icon: Zap, label: "Wallet", href: "/wallet" },
    { icon: User, label: "Profile", href: "/profile" },
    { icon: Settings, label: "Settings", href: "/settings" },
    ...(user?.role === "god" ? [{ icon: Shield, label: "Admin", href: "/admin" }] : []),
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 h-screen sticky top-0 border-r border-border bg-background z-50">
      <div className="flex flex-col mb-0 border-b border-border">
        <div className="p-6 pb-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 bg-primary rounded-none animate-pulse" />
            <h1 
              className="text-3xl font-black tracking-tighter font-display uppercase leading-none"
            >
              GAMEWOZ
            </h1>
          </div>
          <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-widest pl-4">
            System v2.0.4
          </div>
        </div>
        <div className="px-6 pb-6">
           <ThemeStore />
        </div>
      </div>

      <nav className="flex-col flex-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-4 px-6 py-5 transition-all duration-200 group cursor-pointer border-b border-border hover:bg-white/5",
                  isActive
                    ? "bg-white text-black font-bold border-white"
                    : "text-neutral-400 hover:text-white"
                )}
              >
                <item.icon className={cn("w-5 h-5", isActive ? "stroke-[2.5px]" : "stroke-1")} />
                <span className="font-bold uppercase tracking-widest text-xs font-display">{item.label}</span>
                {isActive && <div className="ml-auto w-2 h-2 bg-black rounded-full" />}
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-border p-6">
        <CreatePostModal defaultHoodId={currentHoodId}>
          <button className="w-full bg-primary text-black py-4 font-black transition-all flex items-center justify-center gap-2 uppercase tracking-widest text-xs border border-transparent hover:bg-white hover:text-black hover:border-white">
            <Plus className="w-4 h-4" />
            <span>Init Post</span>
          </button>
        </CreatePostModal>
      </div>
    </aside>
  );
}
