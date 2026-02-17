import { Layout } from "@/components/layout";
import { Crosshair, CheckCircle2, Clock, Trophy, ArrowRight, Star, Users, Plus, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth";
import { fetchWithAuth } from "@/lib/api";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Bounties() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [showCreate, setShowCreate] = useState(false);
  const [newBounty, setNewBounty] = useState({ title: "", description: "", reward: "100", difficulty: "Easy", total: "1", expiresAt: "" });

  const { data: bounties, isLoading } = useQuery({
    queryKey: ["/api/bounties"],
    queryFn: async () => {
      const res = await fetch("/api/bounties");
      return res.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof newBounty) => {
      const res = await fetchWithAuth("/api/bounties", {
        method: "POST",
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to create bounty");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bounties"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
      setShowCreate(false);
      setNewBounty({ title: "", description: "", reward: "100", difficulty: "Easy", total: "1", expiresAt: "" });
      toast({ title: "Bounty created!", description: "Your bounty is now live on the board." });
    },
    onError: (err: Error) => {
      toast({ title: "Failed", description: err.message, variant: "destructive" });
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
        <div className="flex items-center justify-between">
          <h2 data-testid="text-bounty-title" className="text-xl font-bold font-display flex items-center gap-2">
            <Crosshair className="w-5 h-5 text-primary" />
            Bounty Board
          </h2>
          {user && !user.isGuest && (
            <button
              data-testid="button-create-bounty"
              onClick={() => setShowCreate(!showCreate)}
              className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              Post Bounty
            </button>
          )}
        </div>
      </header>

      <div className="p-4 space-y-6 pb-20">
        {showCreate && (
          <div className="glass-panel p-6 rounded-2xl border border-primary/20 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-widest font-display flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary" />
              Create Bounty
            </h3>
            <input
              data-testid="input-bounty-title"
              type="text"
              value={newBounty.title}
              onChange={(e) => setNewBounty({ ...newBounty, title: e.target.value })}
              placeholder="Bounty title..."
              className="w-full p-3 bg-muted/20 border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 text-sm"
            />
            <textarea
              data-testid="input-bounty-description"
              value={newBounty.description}
              onChange={(e) => setNewBounty({ ...newBounty, description: e.target.value })}
              placeholder="Describe what needs to be done..."
              className="w-full p-3 bg-muted/20 border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 text-sm resize-none h-24"
            />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs text-muted-foreground font-bold mb-1 block">Reward (WB)</label>
                <input
                  data-testid="input-bounty-reward"
                  type="number"
                  value={newBounty.reward}
                  onChange={(e) => setNewBounty({ ...newBounty, reward: e.target.value })}
                  className="w-full p-2 bg-muted/20 border border-border rounded-lg text-sm font-mono focus:outline-none focus:border-primary/50"
                  min="10"
                  max="100000"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground font-bold mb-1 block">Difficulty</label>
                <select
                  data-testid="select-bounty-difficulty"
                  value={newBounty.difficulty}
                  onChange={(e) => setNewBounty({ ...newBounty, difficulty: e.target.value })}
                  className="w-full p-2 bg-muted/20 border border-border rounded-lg text-sm focus:outline-none focus:border-primary/50"
                >
                  <option value="Easy">Easy</option>
                  <option value="Hard">Hard</option>
                  <option value="Expert">Expert</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground font-bold mb-1 block">Steps</label>
                <input
                  data-testid="input-bounty-total"
                  type="number"
                  value={newBounty.total}
                  onChange={(e) => setNewBounty({ ...newBounty, total: e.target.value })}
                  className="w-full p-2 bg-muted/20 border border-border rounded-lg text-sm font-mono focus:outline-none focus:border-primary/50"
                  min="1"
                  max="100"
                />
              </div>
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-muted-foreground font-mono">Cost: {parseInt(newBounty.reward || "0").toLocaleString()} WB from your wallet</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowCreate(false)}
                  className="px-4 py-2 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  data-testid="button-submit-bounty"
                  onClick={() => createMutation.mutate(newBounty)}
                  disabled={!newBounty.title || !newBounty.description || createMutation.isPending}
                  className="px-4 py-2 bg-primary text-primary-foreground text-xs font-bold rounded-lg hover:bg-primary/90 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {createMutation.isPending ? "Creating..." : "Post Bounty"}
                </button>
              </div>
            </div>
          </div>
        )}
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
