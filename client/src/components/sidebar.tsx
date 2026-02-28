import { Link, useLocation } from "wouter";
import { Home, User, Zap, Plus, Bell, Settings, Map, Crosshair, MessageSquare, Shield, Crown } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeStore } from "@/components/theme-store";
import { CreatePostModal } from "@/components/create-post-modal";
import { useAuth } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";

export function Sidebar({ currentHoodId }: { currentHoodId?: string }) {
  const [location] = useLocation();
  const { user } = useAuth();

  const { data: neighborhoods } = useQuery({
    queryKey: ["/api/neighborhoods"],
    queryFn: async () => {
      const res = await fetch("/api/neighborhoods");
      return res.json();
    },
  });

  const hoods = (neighborhoods || []) as any[];
  const joinedHoods = hoods.filter((h: any) => user?.joinedHoods?.includes(h.id));
  const discoverHoods = hoods.filter((h: any) => !user?.joinedHoods?.includes(h.id)).slice(0, 3);

  const navItems = [
    { icon: Home, label: "Home", href: "/" },
    { icon: Map, label: "Hoods", href: "/map" },
    { icon: MessageSquare, label: "Comms", href: "/messages" },
    { icon: Crosshair, label: "Bounties", href: "/bounties" },
    { icon: Bell, label: "Pulse", href: "/notifications" },
    { icon: Zap, label: "Wallet", href: "/wallet" },
    { icon: User, label: "Profile", href: "/profile" },
    { icon: Settings, label: "Settings", href: "/settings" },
    ...(user?.role === "god" ? [{ icon: Shield, label: "Admin", href: "/admin" }] : []),
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 h-screen sticky top-0 border-r border-white/10 glass-panel rounded-r-[20px] z-50">
      <div className="flex flex-col mb-0 border-b border-white/10">
        <div className="p-6 pb-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 bg-primary rounded-none animate-pulse" />
            <h1 className="text-3xl font-black tracking-tighter font-display uppercase leading-none">
              GAMEWOZ
            </h1>
          </div>
          <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-widest pl-4">
            System v0.1.0
          </div>
        </div>
        <div className="px-6 pb-4">
           <ThemeStore />
        </div>
      </div>

      <nav className="flex-col flex-1 overflow-y-auto scrollbar-transparent">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-4 px-6 py-4 transition-all duration-200 group cursor-pointer border-b border-white/10 hover:bg-white/5",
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

        {joinedHoods.length > 0 && (
          <div className="border-t border-white/10">
            <div className="px-6 py-3">
              <span className="text-[9px] font-mono uppercase tracking-widest text-muted-foreground">Your Hoods</span>
            </div>
            {joinedHoods.map((hood: any) => {
              const isActive = location === `/neighborhood/${hood.id}`;
              return (
                <Link key={hood.id} href={`/neighborhood/${hood.id}`}>
                  <div
                    className={cn(
                      "flex items-center gap-3 px-6 py-3 transition-all cursor-pointer border-b border-white/5 hover:bg-white/5",
                      isActive
                        ? "bg-white/10 text-white border-white/20"
                        : "text-neutral-400 hover:text-white"
                    )}
                  >
                    <span className="text-lg">{hood.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="text-[11px] font-bold uppercase tracking-wide truncate">{hood.name}</span>
                        {hood.founderId === user?.id && <Crown className="w-3 h-3 text-yellow-500 flex-shrink-0" />}
                      </div>
                      <span className="text-[9px] text-muted-foreground font-mono">{hood.memberCount} citizens</span>
                    </div>
                    <span className={cn(
                      "text-[8px] px-1 py-0.5 border font-mono uppercase",
                      hood.accessMode === "closed" ? "text-red-400 border-red-400/30" : "text-green-400 border-green-400/30"
                    )}>
                      {hood.accessMode === "closed" ? "CLOSED" : "OPEN"}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {discoverHoods.length > 0 && (
          <div className="border-t border-white/10">
            <div className="px-6 py-3">
              <span className="text-[9px] font-mono uppercase tracking-widest text-muted-foreground">Discover</span>
            </div>
            {discoverHoods.map((hood: any) => (
              <Link key={hood.id} href={`/neighborhood/${hood.id}`}>
                <div className="flex items-center gap-3 px-6 py-3 transition-all cursor-pointer border-b border-white/5 hover:bg-white/5 text-neutral-500 hover:text-white">
                  <span className="text-lg">{hood.icon}</span>
                  <div className="flex-1 min-w-0">
                    <span className="text-[11px] font-bold uppercase tracking-wide truncate block">{hood.name}</span>
                    <span className="text-[9px] text-muted-foreground font-mono">{hood.memberCount} citizens</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </nav>

      <div className="mt-auto border-t border-white/10 p-4 space-y-2">
        <CreatePostModal defaultHoodId={currentHoodId}>
          <button className="w-full bg-primary text-black py-3 font-black transition-all flex items-center justify-center gap-2 uppercase tracking-widest text-xs border border-transparent hover:bg-white hover:text-black hover:border-white">
            <Plus className="w-4 h-4" />
            <span>Post</span>
          </button>
        </CreatePostModal>
      </div>
    </aside>
  );
}
