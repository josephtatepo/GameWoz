import { Layout } from "@/components/layout";
import { Crosshair, CheckCircle2, Clock, Trophy, ArrowRight, Star, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth";
import { fetchWithAuth } from "@/lib/api";

export default function Bounties() {
  const { user } = useAuth();

  const { data: bounties, isLoading } = useQuery({
    queryKey: ["/api/bounties"],
    queryFn: async () => {
      const res = await fetch("/api/bounties");
      return res.json();
    },
  });

  const claimMutation = useMutation({
    mutationFn: async (bountyId: number) => {
      const res = await fetchWithAuth(`/api/bounties/${bountyId}/claim`, {
        method: "POST",
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bounties"] });
    },
  });

  const allBounties = bounties || [];
  const activeBounty = allBounties.find((b: any) => b.status === "active" && b.assignedUserId === user?.id);

  const getIcon = (difficulty: string) => {
    switch (difficulty) {
      case "Easy": return Star;
      case "Hard": return Crosshair;
      case "Expert": return Trophy;
      default: return Users;
    }
  };

  return (
    <Layout>
      <header className="sticky top-0 z-40 bg-background/30 backdrop-blur-[30px] shadow-[0_0_40px_-10px_rgba(0,0,0,0.1)] border-b border-border/50 p-4">
        <h2 data-testid="text-bounty-title" className="text-xl font-bold font-display flex items-center gap-2">
          <Crosshair className="w-5 h-5 text-primary" />
          Bounty Board
        </h2>
      </header>

      <div className="p-4 space-y-6 pb-20">
        {activeBounty && (
          <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group border-primary/20">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-transparent pointer-events-none" />
            <div className="relative z-10 flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 text-primary mb-2">
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  <span className="text-xs font-bold tracking-widest uppercase">Active Priority</span>
                </div>
                <h3 className="text-2xl font-bold font-display mb-2">{activeBounty.title}</h3>
                <p className="text-muted-foreground text-sm max-w-md mb-4">{activeBounty.description}</p>
                <div className="w-full max-w-sm bg-muted/50 rounded-full h-2 mb-2 overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${(activeBounty.progress / activeBounty.total) * 100}%` }} />
                </div>
                <div className="text-xs font-bold text-foreground">{activeBounty.progress} / {activeBounty.total} Completed</div>
              </div>
              <div className="hidden sm:flex flex-col items-end gap-2">
                <div className="text-3xl font-display font-bold text-primary">{activeBounty.reward}</div>
                <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider">WozBucks</div>
              </div>
            </div>
          </div>
        )}

        <div className="grid gap-4">
          <h3 className="text-sm font-bold tracking-wider text-muted-foreground uppercase mt-4">Available Contracts</h3>
          
          {isLoading ? (
            <div className="p-12 text-center text-muted-foreground font-mono text-sm animate-pulse">[LOADING BOUNTIES...]</div>
          ) : allBounties.filter((b: any) => b.status !== "active" || b.assignedUserId !== user?.id).map((bounty: any) => {
            const IconComponent = getIcon(bounty.difficulty);
            return (
              <div key={bounty.id} data-testid={`card-bounty-${bounty.id}`} className={cn(
                "group p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center gap-4 transition-all hover:-translate-y-1 cursor-pointer relative overflow-hidden",
                bounty.status === 'completed' 
                  ? "bg-primary/5 border-primary/20 opacity-70" 
                  : "bg-card/30 border-border/50 hover:bg-card/50 hover:border-primary/30"
              )}>
                <div className={cn(
                  "absolute left-0 top-0 bottom-0 w-1 h-full",
                  bounty.difficulty === 'Easy' ? "bg-green-500" :
                  bounty.difficulty === 'Hard' ? "bg-orange-500" : "bg-red-500"
                )} />

                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border border-border/50",
                    bounty.status === 'completed' ? "bg-primary/20 text-primary" : "bg-muted/50 text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors"
                  )}>
                    {bounty.status === 'completed' ? <CheckCircle2 className="w-6 h-6" /> : <IconComponent className="w-6 h-6" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className={cn("font-bold text-sm", bounty.status === 'completed' && "line-through text-muted-foreground")}>{bounty.title}</h4>
                    <p className="text-xs text-muted-foreground truncate">{bounty.description}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2 sm:shrink-0">
                  <div className={cn("font-bold font-display", bounty.status === 'completed' ? "text-muted-foreground" : "text-foreground")}>
                    {bounty.reward} WB
                  </div>
                  <div className="text-[10px] text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {bounty.expiresAt}
                  </div>
                </div>
                
                {bounty.status === 'available' && !user?.isGuest && (
                  <button 
                    data-testid={`button-claim-${bounty.id}`}
                    onClick={(e) => { e.stopPropagation(); claimMutation.mutate(bounty.id); }}
                    className="sm:hidden w-full py-2 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground rounded-lg text-xs font-bold transition-colors"
                  >
                    Claim
                  </button>
                )}
                
                {bounty.status === 'available' && (
                  <ArrowRight className="hidden sm:block w-5 h-5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-all" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Layout>
  );
}
