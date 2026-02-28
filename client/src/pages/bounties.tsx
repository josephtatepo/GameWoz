import { Layout } from "@/components/layout";
import { Crosshair, CheckCircle2, Clock, Trophy, Star, Users, Plus, Zap, Send, X, ThumbsUp, ThumbsDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth";
import { fetchWithAuth } from "@/lib/api";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Bounties() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [showCreate, setShowCreate] = useState(false);
  const [submitNote, setSubmitNote] = useState<{ [id: number]: string }>({});
  const [showSubmit, setShowSubmit] = useState<number | null>(null);
  const [newBounty, setNewBounty] = useState({ title: "", description: "", reward: "100", difficulty: "Easy", total: "1", expiresAt: "" });
  const [filter, setFilter] = useState<"all" | "available" | "active" | "submitted" | "completed">("all");

  const { data: bounties, isLoading } = useQuery({
    queryKey: ["/api/bounties"],
    queryFn: async () => {
      const res = await fetch("/api/bounties");
      return res.json();
    },
  });

  const { data: usersCache } = useQuery({
    queryKey: ["/api/bounties/users"],
    queryFn: async () => {
      const allBounties = bounties || [];
      const userIds = new Set<number>();
      allBounties.forEach((b: any) => {
        if (b.createdBy) userIds.add(b.createdBy);
        if (b.assignedUserId) userIds.add(b.assignedUserId);
      });
      const results: Record<number, any> = {};
      await Promise.all(Array.from(userIds).map(async (id) => {
        const res = await fetch(`/api/users/${id}`);
        if (res.ok) results[id] = await res.json();
      }));
      return results;
    },
    enabled: !!bounties && bounties.length > 0,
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
      const res = await fetchWithAuth(`/api/bounties/${bountyId}/claim`, { method: "POST" });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to claim");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bounties"] });
      toast({ title: "Bounty claimed!", description: "Complete the task and submit your work." });
    },
    onError: (err: Error) => {
      toast({ title: "Failed", description: err.message, variant: "destructive" });
    },
  });

  const submitMutation = useMutation({
    mutationFn: async ({ bountyId, note }: { bountyId: number; note: string }) => {
      const res = await fetchWithAuth(`/api/bounties/${bountyId}/submit`, {
        method: "POST",
        body: JSON.stringify({ note }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to submit");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bounties"] });
      setShowSubmit(null);
      setSubmitNote({});
      toast({ title: "Work submitted!", description: "Waiting for creator approval." });
    },
    onError: (err: Error) => {
      toast({ title: "Failed", description: err.message, variant: "destructive" });
    },
  });

  const approveMutation = useMutation({
    mutationFn: async (bountyId: number) => {
      const res = await fetchWithAuth(`/api/bounties/${bountyId}/approve`, { method: "POST" });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to approve");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bounties"] });
      toast({ title: "Bounty approved!", description: "WozBucks have been paid out." });
    },
    onError: (err: Error) => {
      toast({ title: "Failed", description: err.message, variant: "destructive" });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async (bountyId: number) => {
      const res = await fetchWithAuth(`/api/bounties/${bountyId}/reject`, { method: "POST" });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to reject");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bounties"] });
      toast({ title: "Submission rejected", description: "Bounty is back to available." });
    },
    onError: (err: Error) => {
      toast({ title: "Failed", description: err.message, variant: "destructive" });
    },
  });

  const allBounties = bounties || [];
  const myActiveBounties = allBounties.filter((b: any) => (b.status === "active" || b.status === "submitted") && b.assignedUserId === user?.id);
  const pendingApproval = allBounties.filter((b: any) => b.status === "submitted" && b.createdBy === user?.id);

  const filteredBounties = filter === "all" ? allBounties : allBounties.filter((b: any) => b.status === filter);

  const getIcon = (difficulty: string) => {
    switch (difficulty) {
      case "Easy": return Star;
      case "Hard": return Crosshair;
      case "Expert": return Trophy;
      default: return Users;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "available": return { label: "Open", color: "text-green-400 bg-green-400/10 border-green-400/30" };
      case "active": return { label: "In Progress", color: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30" };
      case "submitted": return { label: "Review", color: "text-blue-400 bg-blue-400/10 border-blue-400/30" };
      case "completed": return { label: "Done", color: "text-primary bg-primary/10 border-primary/30" };
      default: return { label: status, color: "text-muted-foreground bg-muted/10 border-border" };
    }
  };

  const getUserInfo = (userId: number | null) => {
    if (!userId || !usersCache) return null;
    return usersCache[userId] || null;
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
        <div className="flex gap-2 mt-3 overflow-x-auto">
          {(["all", "available", "active", "submitted", "completed"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full border transition-colors whitespace-nowrap",
                filter === f ? "bg-primary/20 text-primary border-primary/30" : "text-muted-foreground border-border hover:border-primary/20"
              )}
            >
              {f === "all" ? "All" : f === "submitted" ? "Review" : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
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

        {pendingApproval.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold tracking-wider text-blue-400 uppercase flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Pending Your Approval ({pendingApproval.length})
            </h3>
            {pendingApproval.map((bounty: any) => {
              const assignee = getUserInfo(bounty.assignedUserId);
              return (
                <div key={bounty.id} className="p-4 rounded-xl border border-blue-400/30 bg-blue-400/5 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-sm">{bounty.title}</h4>
                      <p className="text-xs text-muted-foreground mt-1">{bounty.description}</p>
                    </div>
                    <span className="font-bold font-display text-primary shrink-0 ml-3">{bounty.reward} WB</span>
                  </div>
                  {assignee && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Avatar className="w-5 h-5 rounded-none border border-border">
                        <AvatarImage src={assignee.avatar || ""} />
                        <AvatarFallback className="rounded-none text-[8px]">{(assignee.username || "?")[0].toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <span>Submitted by <span className="text-foreground font-bold">@{assignee.handle || assignee.username}</span></span>
                    </div>
                  )}
                  {bounty.submissionNote && (
                    <div className="p-3 bg-white/5 border border-white/10 rounded-lg text-xs font-mono">
                      "{bounty.submissionNote}"
                    </div>
                  )}
                  <div className="flex gap-2">
                    <button
                      data-testid={`button-approve-${bounty.id}`}
                      onClick={() => approveMutation.mutate(bounty.id)}
                      disabled={approveMutation.isPending}
                      className="flex items-center gap-1.5 px-4 py-2 bg-green-500 text-white text-xs font-bold rounded-lg hover:bg-green-600 transition-colors"
                    >
                      <ThumbsUp className="w-3 h-3" />
                      Approve & Pay
                    </button>
                    <button
                      data-testid={`button-reject-${bounty.id}`}
                      onClick={() => rejectMutation.mutate(bounty.id)}
                      disabled={rejectMutation.isPending}
                      className="flex items-center gap-1.5 px-4 py-2 bg-red-500/20 text-red-400 text-xs font-bold rounded-lg hover:bg-red-500/30 transition-colors"
                    >
                      <ThumbsDown className="w-3 h-3" />
                      Reject
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {myActiveBounties.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold tracking-wider text-yellow-400 uppercase flex items-center gap-2">
              <Zap className="w-4 h-4" />
              Your Active Bounties ({myActiveBounties.length})
            </h3>
            {myActiveBounties.map((bounty: any) => {
              const creator = getUserInfo(bounty.createdBy);
              return (
                <div key={bounty.id} className="p-4 rounded-xl border border-yellow-400/30 bg-yellow-400/5 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-sm">{bounty.title}</h4>
                      <p className="text-xs text-muted-foreground mt-1">{bounty.description}</p>
                    </div>
                    <span className="font-bold font-display text-primary shrink-0 ml-3">{bounty.reward} WB</span>
                  </div>
                  {creator && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>Posted by</span>
                      <Avatar className="w-5 h-5 rounded-none border border-border">
                        <AvatarImage src={creator.avatar || ""} />
                        <AvatarFallback className="rounded-none text-[8px]">{(creator.username || "?")[0].toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <span className="text-foreground font-bold">@{creator.handle || creator.username}</span>
                    </div>
                  )}
                  {bounty.status === "submitted" ? (
                    <div className="p-3 bg-blue-400/10 border border-blue-400/20 rounded-lg text-xs font-mono text-blue-400">
                      Submitted — waiting for approval
                    </div>
                  ) : (
                    <>
                      {showSubmit === bounty.id ? (
                        <div className="space-y-2">
                          <textarea
                            data-testid={`input-submit-note-${bounty.id}`}
                            value={submitNote[bounty.id] || ""}
                            onChange={(e) => setSubmitNote({ ...submitNote, [bounty.id]: e.target.value })}
                            placeholder="Describe what you did to complete this bounty..."
                            className="w-full p-3 bg-muted/20 border border-border rounded-lg text-sm resize-none h-20 focus:outline-none focus:border-primary/50"
                          />
                          <div className="flex gap-2">
                            <button
                              data-testid={`button-confirm-submit-${bounty.id}`}
                              onClick={() => submitMutation.mutate({ bountyId: bounty.id, note: submitNote[bounty.id] || "" })}
                              disabled={!submitNote[bounty.id]?.trim() || submitMutation.isPending}
                              className="flex items-center gap-1.5 px-4 py-2 bg-primary text-primary-foreground text-xs font-bold rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
                            >
                              <Send className="w-3 h-3" />
                              {submitMutation.isPending ? "Submitting..." : "Submit Work"}
                            </button>
                            <button
                              onClick={() => { setShowSubmit(null); setSubmitNote({}); }}
                              className="px-4 py-2 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          data-testid={`button-submit-work-${bounty.id}`}
                          onClick={() => setShowSubmit(bounty.id)}
                          className="flex items-center gap-1.5 px-4 py-2 bg-primary/20 text-primary text-xs font-bold rounded-lg hover:bg-primary/30 transition-colors"
                        >
                          <Send className="w-3 h-3" />
                          Submit Work
                        </button>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="grid gap-4">
          <h3 className="text-sm font-bold tracking-wider text-muted-foreground uppercase mt-4">
            {filter === "all" ? "All Contracts" : `${filter.charAt(0).toUpperCase() + filter.slice(1)} Contracts`}
          </h3>

          {isLoading ? (
            <div className="p-12 text-center text-muted-foreground font-mono text-sm animate-pulse">[LOADING BOUNTIES...]</div>
          ) : filteredBounties.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground font-mono text-sm">[NO BOUNTIES FOUND]</div>
          ) : filteredBounties.map((bounty: any) => {
            const IconComponent = getIcon(bounty.difficulty);
            const statusBadge = getStatusBadge(bounty.status);
            const creator = getUserInfo(bounty.createdBy);
            const assignee = getUserInfo(bounty.assignedUserId);
            const isMyBounty = bounty.assignedUserId === user?.id;
            const iCreated = bounty.createdBy === user?.id;

            return (
              <div key={bounty.id} data-testid={`card-bounty-${bounty.id}`} className={cn(
                "group p-4 rounded-xl border flex flex-col gap-3 transition-all relative overflow-hidden",
                bounty.status === 'completed'
                  ? "bg-primary/5 border-primary/20 opacity-70"
                  : "bg-card/30 border-border/50 hover:bg-card/50 hover:border-primary/30"
              )}>
                <div className={cn(
                  "absolute left-0 top-0 bottom-0 w-1 h-full",
                  bounty.difficulty === 'Easy' ? "bg-green-500" :
                  bounty.difficulty === 'Hard' ? "bg-orange-500" : "bg-red-500"
                )} />

                <div className="flex items-start gap-4">
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border border-border/50",
                    bounty.status === 'completed' ? "bg-primary/20 text-primary" : "bg-muted/50 text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors"
                  )}>
                    {bounty.status === 'completed' ? <CheckCircle2 className="w-6 h-6" /> : <IconComponent className="w-6 h-6" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h4 className={cn("font-bold text-sm", bounty.status === 'completed' && "line-through text-muted-foreground")}>{bounty.title}</h4>
                      <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full border", statusBadge.color)}>{statusBadge.label}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{bounty.description}</p>
                    <div className="flex items-center gap-3 mt-2 flex-wrap">
                      {creator && (
                        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                          <Avatar className="w-4 h-4 rounded-none border border-border">
                            <AvatarImage src={creator.avatar || ""} />
                            <AvatarFallback className="rounded-none text-[7px]">{(creator.username || "?")[0].toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <span>by @{creator.handle || creator.username}</span>
                        </div>
                      )}
                      {assignee && bounty.status !== "available" && (
                        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                          <Avatar className="w-4 h-4 rounded-none border border-border">
                            <AvatarImage src={assignee.avatar || ""} />
                            <AvatarFallback className="rounded-none text-[7px]">{(assignee.username || "?")[0].toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <span>claimed by @{assignee.handle || assignee.username}</span>
                        </div>
                      )}
                      <div className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {bounty.expiresAt}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className={cn("font-bold font-display text-lg", bounty.status === 'completed' ? "text-muted-foreground" : "text-foreground")}>
                      {bounty.reward} <span className="text-xs">WB</span>
                    </div>
                    <div className="text-[10px] text-muted-foreground uppercase">{bounty.difficulty}</div>
                  </div>
                </div>

                {bounty.status === 'available' && user && !user.isGuest && !iCreated && (
                  <button
                    data-testid={`button-claim-${bounty.id}`}
                    onClick={() => claimMutation.mutate(bounty.id)}
                    disabled={claimMutation.isPending}
                    className="w-full py-2 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground rounded-lg text-xs font-bold transition-colors"
                  >
                    {claimMutation.isPending ? "Claiming..." : "Claim Bounty"}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Layout>
  );
}
