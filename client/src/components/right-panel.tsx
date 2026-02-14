import { Zap, TrendingUp, Users } from "lucide-react";
import { Link, useLocation } from "wouter";

export function RightPanel() {
  const [, setLocation] = useLocation();

  return (
    <aside className="hidden lg:flex flex-col w-80 h-screen sticky top-0 p-6 border-l border-border bg-background gap-8">
      {/* Wallet Card */}
      <div className="border border-white p-6">
        <div className="flex items-center gap-2 text-primary font-bold mb-2 uppercase tracking-widest text-xs">
          <Zap className="w-4 h-4 fill-primary" />
          <span>WozBucks</span>
        </div>
        <div className="text-4xl font-display font-black text-foreground mb-1">1,420</div>
        <div className="text-xs text-muted-foreground uppercase tracking-wide">+50 DAILY BONUS ACTIVE</div>
        
        <Link href="/wallet">
          <button className="mt-6 w-full bg-white text-black hover:bg-neutral-200 text-xs font-bold py-3 uppercase tracking-widest transition-colors">
            Wallet Details
          </button>
        </Link>
      </div>

      {/* Trending Neighborhoods */}
      <div className="space-y-6">
        <h3 className="font-display font-bold text-sm text-muted-foreground uppercase tracking-widest flex items-center gap-2">
          <TrendingUp className="w-4 h-4" /> Trending Hoods
        </h3>
        
        <div className="space-y-0 border-t border-border">
          {[
            { name: "Systems Engineering", id: "systems" },
            { name: "Voxel Architects", id: "voxel" },
            { name: "Logic Gates", id: "logic" }
          ].map((hood, i) => (
            <Link key={hood.id} href={`/neighborhood/${hood.id}`}>
              <div className="group flex items-center gap-4 py-4 border-b border-border hover:bg-white/5 cursor-pointer transition-colors">
                <div className="w-8 h-8 flex items-center justify-center text-lg bg-white/10 text-white font-mono">
                  {["01", "02", "03"][i]}
                </div>
                <div className="flex-1">
                  <div className="font-bold text-xs uppercase tracking-widest font-display">{hood.name}</div>
                  <div className="text-[10px] text-muted-foreground font-mono">1.2k NODES</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Suggested People */}
      <div className="space-y-4">
        <h3 className="font-display font-bold text-sm text-muted-foreground uppercase tracking-widest flex items-center gap-2">
          <Users className="w-4 h-4" /> Signal Sources
        </h3>
        {/* Placeholder for suggestions */}
        <div className="p-4 border border-dashed border-border text-center text-xs text-muted-foreground uppercase tracking-wide">
          Connect to discover more builders.
        </div>
      </div>
    </aside>
  );
}
