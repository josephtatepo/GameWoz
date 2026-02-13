import { Zap, TrendingUp, Users } from "lucide-react";

export function RightPanel() {
  return (
    <aside className="hidden lg:flex flex-col w-80 h-screen sticky top-0 p-6 border-l border-border/50 bg-sidebar/30 backdrop-blur-sm gap-6">
      {/* Wallet Card */}
      <div className="bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center gap-2 text-primary font-bold mb-1">
          <Zap className="w-4 h-4 fill-primary" />
          <span className="text-xs uppercase tracking-wider">Woz Credits</span>
        </div>
        <div className="text-3xl font-display font-bold text-foreground">1,420</div>
        <div className="text-xs text-muted-foreground mt-1">+75 daily bonus active</div>
        
        <button className="mt-4 w-full bg-background/50 hover:bg-background/80 border border-primary/20 text-primary text-xs font-bold py-2 rounded-lg transition-colors">
          Wallet Details
        </button>
      </div>

      {/* Trending Neighborhoods */}
      <div className="space-y-4">
        <h3 className="font-display font-bold text-sm text-muted-foreground uppercase tracking-wider flex items-center gap-2">
          <TrendingUp className="w-4 h-4" /> Trending Hoods
        </h3>
        
        <div className="space-y-2">
          {["Pixel Art", "Cozy UI", "Shader Dev"].map((hood, i) => (
            <div key={hood} className="group flex items-center gap-3 p-3 rounded-xl hover:bg-sidebar-accent cursor-pointer transition-colors border border-transparent hover:border-border/50">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-800 dark:to-gray-700 flex items-center justify-center text-lg shadow-inner">
                {["🎨", "☕", "💻"][i]}
              </div>
              <div className="flex-1">
                <div className="font-bold text-sm">{hood}</div>
                <div className="text-xs text-muted-foreground">1.2k Locals</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Suggested People */}
      <div className="space-y-4">
        <h3 className="font-display font-bold text-sm text-muted-foreground uppercase tracking-wider flex items-center gap-2">
          <Users className="w-4 h-4" /> Who to follow
        </h3>
        {/* Placeholder for suggestions */}
        <div className="p-4 rounded-xl border border-dashed border-border text-center text-sm text-muted-foreground">
          Connect to discover more builders.
        </div>
      </div>
    </aside>
  );
}
