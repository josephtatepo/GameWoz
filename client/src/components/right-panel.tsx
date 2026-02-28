import { Zap, TrendingUp, Users, Crown } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";
import { fetchWithAuth } from "@/lib/api";

export function RightPanel() {
  const { user } = useAuth();

  const { data: neighborhoods } = useQuery({
    queryKey: ["/api/neighborhoods"],
    queryFn: async () => {
      const res = await fetch("/api/neighborhoods");
      return res.json();
    },
  });

  const { data: walletData } = useQuery({
    queryKey: ["/api/wallet"],
    queryFn: async () => {
      const res = await fetchWithAuth("/api/wallet");
      if (!res.ok) return null;
      return res.json();
    },
    enabled: !!user && !user.isGuest,
  });

  const hoods = (neighborhoods || []) as any[];
  const trendingHoods = [...hoods].sort((a: any, b: any) => (b.memberCount || 0) - (a.memberCount || 0)).slice(0, 5);
  const balance = walletData?.balance ?? user?.balance ?? 0;

  return (
    <aside className="hidden lg:flex flex-col w-80 h-screen sticky top-0 p-6 border-l border-white/10 glass-panel rounded-l-[20px] gap-8 overflow-y-auto scrollbar-transparent">
      {!user?.isGuest && (
        <div className="glass-card rounded-[20px] p-6">
          <div className="flex items-center gap-2 text-primary font-bold mb-2 uppercase tracking-widest text-xs">
            <Zap className="w-4 h-4 fill-primary" />
            <span>WozBucks</span>
          </div>
          <div data-testid="text-wallet-balance" className="text-4xl font-display font-black text-foreground mb-1">
            {balance.toLocaleString()}
          </div>
          <div className="text-xs text-muted-foreground uppercase tracking-wide">YOUR BALANCE</div>
          <Link href="/wallet">
            <button className="mt-6 w-full bg-white text-black hover:bg-neutral-200 text-xs font-bold py-3 uppercase tracking-widest transition-colors">
              Wallet Details
            </button>
          </Link>
        </div>
      )}

      <div className="space-y-4">
        <h3 className="font-display font-bold text-sm text-muted-foreground uppercase tracking-widest flex items-center gap-2">
          <TrendingUp className="w-4 h-4" /> Top Hoods
        </h3>
        <div className="space-y-0 border-t border-white/10">
          {trendingHoods.map((hood: any, i: number) => (
            <Link key={hood.id} href={`/neighborhood/${hood.id}`}>
              <div className="group flex items-center gap-3 py-3 border-b border-white/10 hover:bg-white/5 cursor-pointer transition-colors">
                <div className="w-8 h-8 flex items-center justify-center text-lg bg-white/10 text-white font-mono text-xs">
                  {String(i + 1).padStart(2, '0')}
                </div>
                <span className="text-xl">{hood.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="font-bold text-xs uppercase tracking-widest font-display truncate">{hood.name}</span>
                    {hood.id === "gamewoz-fans" && <Crown className="w-3 h-3 text-yellow-500 flex-shrink-0" />}
                  </div>
                  <div className="text-[10px] text-muted-foreground font-mono flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {hood.memberCount} CITIZENS
                  </div>
                </div>
              </div>
            </Link>
          ))}
          {trendingHoods.length === 0 && (
            <div className="p-4 text-center text-xs text-muted-foreground font-mono uppercase">
              No neighborhoods yet
            </div>
          )}
        </div>
      </div>

      {user?.isGuest && (
        <div className="p-4 border border-dashed border-white/20 text-center glass-card rounded-[20px]">
          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">Guest Mode</p>
          <Link href="/onboarding">
            <button className="w-full bg-white text-black py-2 text-xs font-bold uppercase tracking-widest hover:bg-neutral-200 transition-colors rounded-xl">
              Sign Up
            </button>
          </Link>
        </div>
      )}
    </aside>
  );
}
