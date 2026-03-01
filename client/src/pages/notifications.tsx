import { Layout } from "@/components/layout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Zap, UserPlus, Star, Bell, MessageSquare, Megaphone } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth";
import { fetchWithAuth } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export default function Notifications() {
  const { user } = useAuth();
  const [filter, setFilter] = useState("all");
  const { toast } = useToast();

  const { data: friendRequests } = useQuery({
    queryKey: ["/api/friends/requests"],
    queryFn: async () => {
      const res = await fetchWithAuth("/api/friends/requests");
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!user && !user.isGuest,
  });

  const acceptFriend = useMutation({
    mutationFn: async (requestId: number) => {
      const res = await fetchWithAuth(`/api/friends/accept/${requestId}`, { method: "POST" });
      if (!res.ok) throw new Error("Failed");
    },
    onSuccess: () => {
      toast({ title: "Friend request accepted!" });
      queryClient.invalidateQueries({ queryKey: ["/api/friends/requests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/friends"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
  });

  const rejectFriend = useMutation({
    mutationFn: async (requestId: number) => {
      const res = await fetchWithAuth(`/api/friends/reject/${requestId}`, { method: "POST" });
      if (!res.ok) throw new Error("Failed");
    },
    onSuccess: () => {
      toast({ title: "Friend request declined" });
      queryClient.invalidateQueries({ queryKey: ["/api/friends/requests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
  });

  const { data: notifs, isLoading } = useQuery({
    queryKey: ["/api/notifications"],
    queryFn: async () => {
      const res = await fetchWithAuth("/api/notifications");
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!user && !user.isGuest,
  });

  const { data: pulseMessages } = useQuery({
    queryKey: ["/api/pulse"],
    queryFn: async () => {
      const res = await fetch("/api/pulse");
      if (!res.ok) return [];
      return res.json();
    },
  });

  const markReadMutation = useMutation({
    mutationFn: async () => {
      await fetchWithAuth("/api/notifications/read", { method: "POST" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
  });

  const allNotifs = notifs || [];
  const filteredNotifs = filter === "all" 
    ? allNotifs 
    : allNotifs.filter((n: any) => n.type === filter);

  const getIcon = (type: string) => {
    switch (type) {
      case "tip": return <Zap className="w-3 h-3 fill-current" />;
      case "system": return <Star className="w-3 h-3 fill-current" />;
      case "follow": return <UserPlus className="w-3 h-3" />;
      case "friend_request": return <UserPlus className="w-3 h-3" />;
      case "friend_accepted": return <UserPlus className="w-3 h-3" />;
      case "reply": return <MessageSquare className="w-3 h-3 fill-current" />;
      default: return <Bell className="w-3 h-3" />;
    }
  };

  const getIconColor = (type: string) => {
    switch (type) {
      case "tip": return "bg-yellow-500 text-black";
      case "system": return "bg-primary text-primary-foreground";
      case "follow": return "bg-blue-500 text-white";
      case "friend_request": return "bg-violet-500 text-white";
      case "friend_accepted": return "bg-green-500 text-white";
      case "reply": return "bg-green-500 text-white";
      default: return "bg-neutral-500 text-white";
    }
  };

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
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-primary" />
            <h2 data-testid="text-pulse-title" className="text-xl font-bold font-display">Pulse</h2>
          </div>
          <button 
            data-testid="button-mark-read"
            onClick={() => markReadMutation.mutate()}
            className="text-xs font-bold text-primary hover:text-primary/80 transition-colors"
          >
            Mark all read
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {["all", "broadcasts", "reply", "tip", "system", "follow", "friend_request", "friend_accepted"].map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-bold capitalize transition-colors border whitespace-nowrap",
                filter === type
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background/50 border-border hover:bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              {type === "all" ? "All Activity" : type === "broadcasts" ? "Broadcasts" : type === "friend_request" ? "Friend Requests" : type === "friend_accepted" ? "Accepted" : type + "s"}
            </button>
          ))}
        </div>
      </header>

      <div className="divide-y divide-border/50 pb-20">
        {(filter === "all" || filter === "broadcasts") && (pulseMessages || []).length > 0 && (
          <>
            {(pulseMessages || []).map((msg: any) => (
              <div key={`pulse-${msg.id}`} data-testid={`card-pulse-${msg.id}`} className="p-4 flex gap-4 bg-yellow-500/5 hover:bg-yellow-500/10 transition-colors">
                <div className="relative shrink-0">
                  <div className="w-10 h-10 bg-yellow-500/20 border border-yellow-500/30 flex items-center justify-center">
                    <Megaphone className="w-5 h-5 text-yellow-500" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm leading-snug">
                    <span data-testid={`text-pulse-sender-${msg.id}`} className="font-bold text-yellow-500 mr-1">{msg.senderName}</span>
                    <span data-testid={`text-pulse-content-${msg.id}`} className="text-muted-foreground">{msg.content}</span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1.5 font-medium">
                    {timeAgo(msg.createdAt)}
                  </div>
                </div>
              </div>
            ))}
          </>
        )}

        {filter !== "broadcasts" && isLoading ? (
          <div className="p-12 text-center text-muted-foreground font-mono text-sm animate-pulse">
            [SCANNING FREQUENCIES...]
          </div>
        ) : filter !== "broadcasts" && filteredNotifs.length > 0 ? (
          filteredNotifs.map((notif: any) => (
            <div 
              key={notif.id} 
              className={cn(
                "p-4 flex gap-4 transition-colors hover:bg-muted/30 group cursor-pointer",
                !notif.read && "bg-primary/5"
              )}
            >
              <div className="relative shrink-0">
                <Avatar className="w-10 h-10 border border-border">
                  {notif.actor?.avatar ? (
                    <AvatarImage src={notif.actor.avatar} />
                  ) : (
                    <div className="w-full h-full bg-primary/10 flex items-center justify-center text-primary">
                      <Zap className="w-5 h-5 fill-current" />
                    </div>
                  )}
                  <AvatarFallback>{notif.actor?.username?.[0]?.toUpperCase() || "?"}</AvatarFallback>
                </Avatar>
                <div className={cn("absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center border border-background text-[10px] shadow-sm", getIconColor(notif.type))}>
                  {getIcon(notif.type)}
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <div className="text-sm leading-snug">
                  <span className="font-bold text-foreground mr-1 hover:underline">{notif.actor?.username || "System"}</span>
                  <span className="text-muted-foreground">{notif.content}</span>
                </div>
                {notif.type === "friend_request" && notif.actorId && (friendRequests || []).some((r: any) => r.requesterId === notif.actorId && r.status === "pending") && (
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      data-testid={`button-accept-request-${notif.actorId}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        const req = (friendRequests || []).find((r: any) => r.requesterId === notif.actorId);
                        if (req) acceptFriend.mutate(req.id);
                      }}
                      className="px-3 py-1 text-xs font-bold rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer"
                    >
                      Accept
                    </button>
                    <button
                      data-testid={`button-reject-request-${notif.actorId}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        const req = (friendRequests || []).find((r: any) => r.requesterId === notif.actorId);
                        if (req) rejectFriend.mutate(req.id);
                      }}
                      className="px-3 py-1 text-xs font-bold rounded-lg border border-border text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      Decline
                    </button>
                  </div>
                )}
                <div className="text-xs text-muted-foreground mt-1.5 font-medium">
                  {timeAgo(notif.createdAt)}
                </div>
              </div>

              {!notif.read && <div className="w-2 h-2 rounded-full bg-primary self-center shrink-0" />}
            </div>
          ))
        ) : filter !== "broadcasts" ? (
          <div className="p-12 text-center text-muted-foreground">
            <Bell className="w-8 h-8 mx-auto mb-3 opacity-20" />
            <p className="text-sm">No signals found on this frequency.</p>
          </div>
        ) : (pulseMessages || []).length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">
            <Megaphone className="w-8 h-8 mx-auto mb-3 opacity-20" />
            <p className="text-sm">No broadcasts yet.</p>
          </div>
        ) : null}
      </div>
    </Layout>
  );
}
