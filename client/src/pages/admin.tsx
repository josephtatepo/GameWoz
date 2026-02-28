import { Layout } from "@/components/layout";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { fetchWithAuth } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import {
  Shield, Users, Ban, Trash2, MessageSquare, BarChart3,
  Send, RefreshCw, UserX, UserCheck, ChevronDown, ChevronUp,
  Megaphone, AlertTriangle, Zap, Gift
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

function StatsCard({ label, value, icon: Icon }: { label: string; value: number; icon: any }) {
  return (
    <div className="glass-card rounded-[20px] border border-white/20 p-3 sm:p-6">
      <div className="flex items-center justify-between mb-1 sm:mb-2">
        <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground" />
        <span className="text-xl sm:text-3xl font-black font-display">{value}</span>
      </div>
      <p className="text-[10px] sm:text-xs font-mono uppercase tracking-widest text-muted-foreground">{label}</p>
    </div>
  );
}

function UserRow({ user, onBan, onUnban, onDelete, onGrant }: { user: any; onBan: () => void; onUnban: () => void; onDelete: () => void; onGrant: (userId: number) => void }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="border-b border-border">
      <div
        className="flex items-center gap-4 p-4 hover:bg-muted/20 cursor-pointer transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <Avatar className="w-10 h-10 border border-border rounded-none">
          <AvatarImage src={user.avatar} />
          <AvatarFallback className="rounded-none bg-muted font-mono">{(user.username || "?")[0].toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm">{user.displayName}</span>
            <span className="text-xs text-muted-foreground font-mono">@{user.username}</span>
          </div>
          <div className="text-xs text-muted-foreground font-mono">{user.email || "no email"}</div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-muted-foreground">{(user.balance || 0).toLocaleString()} WB</span>
          <span className={cn(
            "text-[10px] font-bold uppercase tracking-widest px-2 py-1 border",
            user.role === "god" ? "border-yellow-500 text-yellow-500" :
            user.role === "banned" ? "border-red-500 text-red-500" :
            user.deleted ? "border-neutral-600 text-neutral-600" :
            "border-border text-muted-foreground"
          )}>
            {user.deleted ? "DELETED" : user.role}
          </span>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
      </div>

      {expanded && (
        <div className="px-4 pb-4 space-y-3">
          <div className="grid grid-cols-2 gap-2 text-xs font-mono text-muted-foreground">
            <div>ID: {user.id}</div>
            <div>Balance: {(user.balance || 0).toLocaleString()} WB</div>
            <div>Hoods: {user.joinedHoods?.join(", ") || "none"}</div>
            <div>Joined: {new Date(user.createdAt).toLocaleDateString()}</div>
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            {!user.deleted && (
              <button
                data-testid={`button-grant-${user.id}`}
                onClick={(e) => { e.stopPropagation(); onGrant(user.id); }}
                className="flex items-center gap-2 px-3 py-2 text-xs font-bold uppercase tracking-wider bg-yellow-500/10 border border-yellow-500/30 text-yellow-500 hover:bg-yellow-500/20 transition-colors cursor-pointer"
              >
                <Gift className="w-3 h-3" /> Grant WozBucks
              </button>
            )}
            {user.role !== "god" && !user.deleted && (
              <>
                {user.role === "banned" ? (
                  <button
                    data-testid={`button-unban-${user.id}`}
                    onClick={(e) => { e.stopPropagation(); onUnban(); }}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-bold uppercase tracking-wider bg-green-500/10 border border-green-500/30 text-green-500 hover:bg-green-500/20 transition-colors cursor-pointer"
                  >
                    <UserCheck className="w-3 h-3" /> Unban
                  </button>
                ) : (
                  <button
                    data-testid={`button-ban-${user.id}`}
                    onClick={(e) => { e.stopPropagation(); onBan(); }}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-bold uppercase tracking-wider bg-red-500/10 border border-red-500/30 text-red-500 hover:bg-red-500/20 transition-colors cursor-pointer"
                  >
                    <Ban className="w-3 h-3" /> Ban
                  </button>
                )}
                <button
                  data-testid={`button-delete-${user.id}`}
                  onClick={(e) => { e.stopPropagation(); onDelete(); }}
                  className="flex items-center gap-2 px-3 py-2 text-xs font-bold uppercase tracking-wider bg-red-500/10 border border-red-500/30 text-red-500 hover:bg-red-500/20 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" /> Delete
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Admin() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "pulse">("overview");
  const [pulseContent, setPulseContent] = useState("");
  const [confirmAction, setConfirmAction] = useState<{ type: string; userId: number; username: string } | null>(null);
  const [grantModal, setGrantModal] = useState<{ userId: number; username: string } | null>(null);
  const [grantAmount, setGrantAmount] = useState("100");
  const [grantReason, setGrantReason] = useState("");

  if (!user || user.role !== "god") {
    setLocation("/");
    return null;
  }

  const { data: stats } = useQuery({
    queryKey: ["/api/admin/stats"],
    queryFn: async () => {
      const res = await fetchWithAuth("/api/admin/stats");
      return res.json();
    },
  });

  const { data: allUsers, isLoading: usersLoading } = useQuery({
    queryKey: ["/api/admin/users"],
    queryFn: async () => {
      const res = await fetchWithAuth("/api/admin/users");
      return res.json();
    },
    enabled: activeTab === "users" || activeTab === "overview",
  });

  const { data: pulseMessages } = useQuery({
    queryKey: ["/api/pulse"],
    queryFn: async () => {
      const res = await fetchWithAuth("/api/pulse");
      return res.json();
    },
    enabled: activeTab === "pulse",
  });

  const banMutation = useMutation({
    mutationFn: async (userId: number) => {
      await fetchWithAuth(`/api/admin/users/${userId}/ban`, { method: "POST" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      setConfirmAction(null);
    },
  });

  const unbanMutation = useMutation({
    mutationFn: async (userId: number) => {
      await fetchWithAuth(`/api/admin/users/${userId}/unban`, { method: "POST" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      setConfirmAction(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (userId: number) => {
      await fetchWithAuth(`/api/admin/users/${userId}`, { method: "DELETE" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      setConfirmAction(null);
    },
  });

  const grantMutation = useMutation({
    mutationFn: async ({ userId, amount, reason }: { userId: number; amount: string; reason: string }) => {
      const res = await fetchWithAuth(`/api/admin/users/${userId}/grant`, {
        method: "POST",
        body: JSON.stringify({ amount, reason }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to grant");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      setGrantModal(null);
      setGrantAmount("100");
      setGrantReason("");
    },
  });

  const pulseMutation = useMutation({
    mutationFn: async (content: string) => {
      await fetchWithAuth("/api/admin/pulse", {
        method: "POST",
        body: JSON.stringify({ content }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pulse"] });
      setPulseContent("");
    },
  });

  const tabs = [
    { id: "overview" as const, label: "Overview", icon: BarChart3 },
    { id: "users" as const, label: "Users", icon: Users },
    { id: "pulse" as const, label: "Pulse Broadcast", icon: Megaphone },
  ];

  return (
    <Layout>
      <header className="sticky top-0 z-40 bg-background border-b border-border p-4 sm:p-6">
        <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
          <Shield className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-500" />
          <h1 data-testid="text-admin-title" className="text-xl sm:text-2xl font-black font-display uppercase tracking-tight">Admin</h1>
          <span className="text-[10px] font-mono text-yellow-500 border border-yellow-500/30 px-2 py-0.5 uppercase tracking-widest hidden sm:inline">GOD MODE</span>
        </div>
        <div className="flex gap-1 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              data-testid={`button-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 text-[10px] sm:text-xs font-bold uppercase tracking-widest transition-colors cursor-pointer whitespace-nowrap",
                activeTab === tab.id
                  ? "bg-white text-black"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/30"
              )}
            >
              <tab.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.id === "pulse" ? "Pulse" : tab.label}</span>
            </button>
          ))}
        </div>
      </header>

      <div className="pb-20">
        {activeTab === "overview" && (
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatsCard label="Total Users" value={stats?.totalUsers || 0} icon={Users} />
              <StatsCard label="Total Posts" value={stats?.totalPosts || 0} icon={MessageSquare} />
              <StatsCard label="Neighborhoods" value={stats?.totalNeighborhoods || 0} icon={BarChart3} />
              <StatsCard label="Banned Users" value={stats?.bannedUsers || 0} icon={Ban} />
            </div>

            <div className="border border-border">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-widest font-display">Recent Users</h3>
                <button
                  data-testid="button-view-all-users"
                  onClick={() => setActiveTab("users")}
                  className="text-xs text-primary hover:underline cursor-pointer font-bold"
                >
                  View All
                </button>
              </div>
              {(allUsers || []).slice(0, 5).map((u: any) => (
                <UserRow
                  key={u.id}
                  user={u}
                  onBan={() => setConfirmAction({ type: "ban", userId: u.id, username: u.username })}
                  onUnban={() => unbanMutation.mutate(u.id)}
                  onDelete={() => setConfirmAction({ type: "delete", userId: u.id, username: u.username })}
                  onGrant={(id) => setGrantModal({ userId: id, username: u.username })}
                />
              ))}
              {(!allUsers || allUsers.length === 0) && (
                <div className="p-8 text-center text-muted-foreground text-sm font-mono">No users yet</div>
              )}
            </div>
          </div>
        )}

        {activeTab === "users" && (
          <div className="border-b border-border">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase tracking-widest font-display">All Users ({(allUsers || []).length})</h3>
              <button
                data-testid="button-refresh-users"
                onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] })}
                className="p-2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
            {usersLoading ? (
              <div className="p-12 text-center text-muted-foreground font-mono text-sm animate-pulse">[LOADING USERS...]</div>
            ) : (
              (allUsers || []).map((u: any) => (
                <UserRow
                  key={u.id}
                  user={u}
                  onBan={() => setConfirmAction({ type: "ban", userId: u.id, username: u.username })}
                  onUnban={() => unbanMutation.mutate(u.id)}
                  onDelete={() => setConfirmAction({ type: "delete", userId: u.id, username: u.username })}
                  onGrant={(id) => setGrantModal({ userId: id, username: u.username })}
                />
              ))
            )}
          </div>
        )}

        {activeTab === "pulse" && (
          <div className="p-6 space-y-6">
            <div className="border border-border p-6">
              <h3 className="text-sm font-bold uppercase tracking-widest font-display mb-4 flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-yellow-500" />
                Broadcast Global Message
              </h3>
              <p className="text-xs text-muted-foreground mb-4 font-mono">
                Messages appear in everyone's Pulse feed as "Kaisan"
              </p>
              <textarea
                data-testid="input-pulse-content"
                value={pulseContent}
                onChange={(e) => setPulseContent(e.target.value)}
                placeholder="Write a global message to all users..."
                className="w-full p-4 bg-muted/20 border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 resize-none h-32 font-mono text-sm"
              />
              <button
                data-testid="button-send-pulse"
                onClick={() => pulseContent.trim() && pulseMutation.mutate(pulseContent)}
                disabled={!pulseContent.trim() || pulseMutation.isPending}
                className="mt-3 flex items-center gap-2 px-6 py-3 bg-yellow-500 text-black font-bold uppercase tracking-widest text-xs hover:bg-yellow-400 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                {pulseMutation.isPending ? "Sending..." : "Broadcast"}
              </button>
            </div>

            <div className="border border-border">
              <div className="p-4 border-b border-border">
                <h3 className="text-sm font-bold uppercase tracking-widest font-display">Sent Messages</h3>
              </div>
              {(pulseMessages || []).length === 0 ? (
                <div className="p-8 text-center text-muted-foreground text-sm font-mono">No broadcasts sent yet</div>
              ) : (
                (pulseMessages || []).map((msg: any) => (
                  <div key={msg.id} className="p-4 border-b border-border last:border-b-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-bold text-yellow-500">{msg.senderName}</span>
                      <span className="text-[10px] font-mono text-muted-foreground">
                        {new Date(msg.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm text-foreground">{msg.content}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {grantModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
          <div className="bg-background border border-border p-6 max-w-sm w-full mx-4">
            <div className="flex items-center gap-2 mb-4">
              <Zap className="w-5 h-5 text-yellow-500" />
              <h3 className="font-bold uppercase tracking-widest text-sm font-display">Grant WozBucks</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Grant WozBucks to <span className="font-bold text-foreground">@{grantModal.username}</span>
            </p>
            <input
              data-testid="input-grant-amount"
              type="number"
              value={grantAmount}
              onChange={(e) => setGrantAmount(e.target.value)}
              placeholder="Amount"
              className="w-full p-3 bg-muted/20 border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 font-mono text-sm mb-3"
            />
            <input
              data-testid="input-grant-reason"
              type="text"
              value={grantReason}
              onChange={(e) => setGrantReason(e.target.value)}
              placeholder="Reason (optional)"
              className="w-full p-3 bg-muted/20 border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 font-mono text-sm mb-4"
            />
            <div className="flex gap-3">
              <button
                data-testid="button-confirm-grant"
                onClick={() => grantMutation.mutate({ userId: grantModal.userId, amount: grantAmount, reason: grantReason })}
                disabled={!grantAmount || parseInt(grantAmount) < 1 || grantMutation.isPending}
                className="flex-1 py-2 bg-yellow-500 text-black font-bold uppercase tracking-widest text-xs hover:bg-yellow-400 transition-colors cursor-pointer disabled:opacity-50"
              >
                {grantMutation.isPending ? "Granting..." : `Grant ${parseInt(grantAmount || "0").toLocaleString()} WB`}
              </button>
              <button
                data-testid="button-cancel-grant"
                onClick={() => setGrantModal(null)}
                className="flex-1 py-2 border border-border font-bold uppercase tracking-widest text-xs hover:bg-muted/30 transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
          <div className="bg-background border border-border p-6 max-w-sm w-full mx-4">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              <h3 className="font-bold uppercase tracking-widest text-sm font-display">Confirm {confirmAction.type}</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-6">
              Are you sure you want to {confirmAction.type} <span className="font-bold text-foreground">@{confirmAction.username}</span>?
              {confirmAction.type === "delete" && " This will soft-delete the account."}
            </p>
            <div className="flex gap-3">
              <button
                data-testid="button-confirm-action"
                onClick={() => {
                  if (confirmAction.type === "ban") banMutation.mutate(confirmAction.userId);
                  else if (confirmAction.type === "delete") deleteMutation.mutate(confirmAction.userId);
                }}
                className="flex-1 py-2 bg-red-500 text-white font-bold uppercase tracking-widest text-xs hover:bg-red-600 transition-colors cursor-pointer"
              >
                {confirmAction.type === "ban" ? "Ban User" : "Delete User"}
              </button>
              <button
                data-testid="button-cancel-action"
                onClick={() => setConfirmAction(null)}
                className="flex-1 py-2 border border-border font-bold uppercase tracking-widest text-xs hover:bg-muted/30 transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
