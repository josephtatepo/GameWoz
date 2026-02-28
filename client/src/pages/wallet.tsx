import { Layout } from "@/components/layout";
import { Zap, TrendingUp, History, ShoppingBag, ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { Card } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { fetchWithAuth } from "@/lib/api";

export default function Wallet() {
  const { user } = useAuth();

  const { data: walletData, isLoading } = useQuery({
    queryKey: ["/api/wallet"],
    queryFn: async () => {
      const res = await fetchWithAuth("/api/wallet");
      if (!res.ok) return { balance: 0, entries: [] };
      return res.json();
    },
    enabled: !!user && !user.isGuest,
  });

  const balance = walletData?.balance || user?.balance || 0;
  const entries = walletData?.entries || [];

  const earned = entries
    .filter((e: any) => e.amount > 0)
    .reduce((sum: number, e: any) => sum + e.amount, 0);

  const timeAgo = (date: string) => {
    const now = new Date();
    const then = new Date(date);
    const diff = Math.floor((now.getTime() - then.getTime()) / 1000);
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  return (
    <Layout>
      <header className="sticky top-0 z-40 bg-background/30 backdrop-blur-[30px] shadow-[0_0_40px_-10px_rgba(0,0,0,0.1)] border-b border-border/50 p-4">
        <h2 data-testid="text-wallet-title" className="text-xl font-bold font-display flex items-center gap-2">
          <Zap className="w-5 h-5 fill-primary text-primary" />
          Woz-Wallet
        </h2>
      </header>

      <div className="p-4 space-y-6 pb-20">
        <div className="liquid-glass rounded-2xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-32 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-primary/30 transition-colors duration-500" />
          <div className="relative z-10">
            <div className="text-muted-foreground text-sm font-bold tracking-wider mb-1 uppercase">Total Balance</div>
            <div data-testid="text-balance" className="text-3xl sm:text-5xl font-display font-bold text-foreground mb-4 glass-text" data-text={balance.toLocaleString()}>
              {balance.toLocaleString()}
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="glass-panel p-4 border-none">
            <div className="flex items-center gap-2 text-green-500 mb-1">
              <TrendingUp className="w-4 h-4" />
              <span className="text-xs font-bold">Earned</span>
            </div>
            <div className="text-2xl font-bold font-display">{earned}</div>
            <div className="text-xs text-muted-foreground">Total earned</div>
          </Card>
          <Card className="glass-panel p-4 border-none">
             <div className="flex items-center gap-2 text-primary mb-1">
              <ShoppingBag className="w-4 h-4" />
              <span className="text-xs font-bold">{entries.length} txns</span>
            </div>
            <div className="text-2xl font-bold font-display">{entries.length}</div>
            <div className="text-xs text-muted-foreground">Total transactions</div>
          </Card>
        </div>

        <div>
          <h3 className="text-sm font-bold tracking-wider text-muted-foreground mb-4 uppercase">Ledger</h3>
          <div className="space-y-3">
            {isLoading ? (
              <div className="p-6 text-center text-muted-foreground font-mono text-sm animate-pulse">[LOADING LEDGER...]</div>
            ) : entries.length > 0 ? (
              entries.map((tx: any) => (
                <div key={tx.id} className="flex items-center justify-between p-3 rounded-xl bg-card/30 border border-border/50 hover:bg-card/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${tx.amount > 0 ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                      {tx.amount > 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                    </div>
                    <div>
                      <div className="font-bold text-sm">{tx.reason}</div>
                      <div className="text-xs text-muted-foreground">{timeAgo(tx.createdAt)}</div>
                    </div>
                  </div>
                  <div className={`font-mono font-bold ${tx.amount > 0 ? 'text-green-500' : 'text-foreground'}`}>
                    {tx.amount > 0 ? `+${tx.amount}` : tx.amount}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-muted-foreground font-mono text-sm">[NO TRANSACTIONS]</div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
