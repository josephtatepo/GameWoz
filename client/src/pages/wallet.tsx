import { Layout } from "@/components/layout";
import { Zap, TrendingUp, History, ShoppingBag, ArrowUpRight, ArrowDownLeft, Lock } from "lucide-react";
import { Card } from "@/components/ui/card";

const TRANSACTIONS = [
  { id: 1, type: "earn", label: "Post Engagement", amount: "+450", time: "2h ago", icon: ArrowUpRight },
  { id: 2, type: "spend", label: "Minted Neighborhood", amount: "-1000", time: "1d ago", icon: ArrowDownLeft },
  { id: 3, type: "earn", label: "Genesis Grant", amount: "+500", time: "3d ago", icon: ArrowUpRight },
  { id: 4, type: "spend", label: "Theme Unlock", amount: "-200", time: "4d ago", icon: ArrowDownLeft },
];

const SHOP_ITEMS = [
  { id: 1, name: "Neon Tech Theme", cost: 500, type: "theme", owned: true },
  { id: 2, name: "Cyber Frame", cost: 500, type: "decoration", owned: false },
  { id: 3, name: "Private Hood Slot", cost: 1000, type: "feature", owned: false },
  { id: 4, name: "Animated Avatar", cost: 750, type: "cosmetic", owned: false },
];

export default function Wallet() {
  return (
    <Layout>
      <header className="sticky top-0 z-40 bg-background/30 backdrop-blur-[30px] shadow-[0_0_40px_-10px_rgba(0,0,0,0.1)] border-b border-border/50 p-4">
        <h2 className="text-xl font-bold font-display flex items-center gap-2">
          <Zap className="w-5 h-5 fill-primary text-primary" />
          Woz-Wallet
        </h2>
      </header>

      <div className="p-4 space-y-6 pb-20">
        {/* Balance Card */}
        <div className="liquid-glass rounded-2xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-32 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-primary/30 transition-colors duration-500" />
          
          <div className="relative z-10">
            <div className="text-muted-foreground text-sm font-bold tracking-wider mb-1 uppercase">Total Balance</div>
            <div className="text-5xl font-display font-bold text-foreground mb-4 glass-text" data-text="2,450">
              2,450
            </div>
            
            <div className="flex gap-3">
              <button className="flex-1 bg-primary text-primary-foreground py-2.5 rounded-xl font-bold shadow-lg hover:translate-y-[-2px] active:scale-95 transition-all flex items-center justify-center gap-2">
                <ArrowUpRight className="w-4 h-4" /> Top Up
              </button>
              <button className="flex-1 bg-card/50 border border-border/50 hover:bg-card text-foreground py-2.5 rounded-xl font-bold hover:translate-y-[-2px] active:scale-95 transition-all flex items-center justify-center gap-2">
                <History className="w-4 h-4" /> History
              </button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="glass-panel p-4 border-none">
            <div className="flex items-center gap-2 text-green-500 mb-1">
              <TrendingUp className="w-4 h-4" />
              <span className="text-xs font-bold">+12%</span>
            </div>
            <div className="text-2xl font-bold font-display">450</div>
            <div className="text-xs text-muted-foreground">Earned this week</div>
          </Card>
          <Card className="glass-panel p-4 border-none">
             <div className="flex items-center gap-2 text-primary mb-1">
              <ShoppingBag className="w-4 h-4" />
              <span className="text-xs font-bold">Level 4</span>
            </div>
            <div className="text-2xl font-bold font-display">Top 10%</div>
            <div className="text-xs text-muted-foreground">Economy Rank</div>
          </Card>
        </div>

        {/* Recent Activity */}
        <div>
          <h3 className="text-sm font-bold tracking-wider text-muted-foreground mb-4 uppercase">Recent Transactions</h3>
          <div className="space-y-3">
            {TRANSACTIONS.map(tx => (
              <div key={tx.id} className="flex items-center justify-between p-3 rounded-xl bg-card/30 border border-border/50 hover:bg-card/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${tx.type === 'earn' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                    <tx.icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-sm">{tx.label}</div>
                    <div className="text-xs text-muted-foreground">{tx.time}</div>
                  </div>
                </div>
                <div className={`font-mono font-bold ${tx.type === 'earn' ? 'text-green-500' : 'text-foreground'}`}>
                  {tx.amount}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Marketplace */}
        <div>
          <h3 className="text-sm font-bold tracking-wider text-muted-foreground mb-4 uppercase flex items-center justify-between">
            <span>Marketplace</span>
            <span className="text-primary text-xs cursor-pointer hover:underline">View All</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SHOP_ITEMS.map(item => (
              <div key={item.id} className="p-4 rounded-xl border border-border/50 bg-card/30 flex flex-col gap-3 group hover:border-primary/30 transition-all">
                <div className="flex-1">
                  <div className="font-bold text-sm mb-1">{item.name}</div>
                  <div className="text-xs text-muted-foreground capitalize">{item.type}</div>
                </div>
                
                {item.owned ? (
                  <button disabled className="w-full py-2 bg-muted/50 text-muted-foreground rounded-lg text-xs font-bold border border-transparent">
                    Owned
                  </button>
                ) : (
                  <button className="w-full py-2 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1 group-hover:shadow-lg">
                    {item.cost} <Zap className="w-3 h-3 fill-current" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
