import { Layout } from "@/components/layout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, Zap, UserPlus, Star, Bell, MessageSquare, Megaphone } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth";
import { fetchWithAuth } from "@/lib/api";

export default function Notifications() {
  const { user } = useAuth();
  const [filter, setFilter] = useState("all");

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
      case "reply": return <MessageSquare className="w-3 h-3 fill-current" />;
      default: return <Bell className="w-3 h-3" />;
    }
  };

  const getIconColor = (type: string) => {
    switch (type) {
      case "tip": return "bg-yellow-500 text-black";
      case "system": return "bg-primary text-primary-foreground";
      case "follow": return "bg-blue-500 text-white";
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
      <header className="sticky top-0 z-40 glass-panel rounded-b-[20px] border-b border-white/10 p-4">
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
          {["all", "broadcasts", "reply", "tip", "system", "follow"].map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={cn(
                "px-3 py-1.5 rounded-[20px] text-xs font-bold capitalize transition-colors border",
                filter === type
                  ? "bg-primary text-primary-foreground border-primary"
                  : "glass-card border-white/20 hover:bg-white/10 text-muted-foreground hover:text-foreground"
              )}
            >
              {type === "all" ? "All Activity" : type === "broadcasts" ? "Broadcasts" : type + "s"}
            </button>
          ))}
        </div>
      </header>

      <div className="divide-y divide-border/50 pb-20">
        {(filter === "all" || filter === "broadcasts") && (pulseMessages || []).length > 0 && (
          <>
            {(pulseMessages || []).map((msg: any) => (
              <div key={`pulse-${msg.id}`} data-testid={`card-pulse-${msg.id}`} className="p-4 flex gap-4 glass-card rounded-[20px] border border-yellow-500/20 hover:bg-yellow-500/10 transition-colors my-2">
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
                "p-4 flex gap-4 glass-card rounded-[20px] border border-white/10 transition-colors hover:bg-white/5 group cursor-pointer my-2",
                !notif.read && "border-primary/30"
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
