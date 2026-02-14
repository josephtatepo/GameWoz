import { Layout } from "@/components/layout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, Zap, UserPlus, Star, Bell, MessageSquare, Filter } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

const NOTIFICATIONS = [
  {
    id: 1,
    type: "tip",
    actor: "pixel_wizard",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
    content: "tipped you 5 WozBucks on your Shader post.",
    time: "2m ago",
    read: false,
  },
  {
    id: 3,
    type: "system",
    actor: "System",
    avatar: null, // System icon
    content: "You earned your Daily Dividend: +50 WozBucks.",
    time: "4h ago",
    read: true,
  },
  {
    id: 4,
    type: "follow",
    actor: "rust_crust",
    avatar: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=100&h=100&fit=crop",
    content: "started following you.",
    time: "6h ago",
    read: true,
  },
  {
    id: 5,
    type: "reply",
    actor: "dev_sara",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
    content: "replied to your comment: 'Absolutely!'",
    time: "1h ago",
    read: false,
  }
];

export default function Notifications() {
  const [filter, setFilter] = useState("all");

  const filteredNotifs = filter === "all" 
    ? NOTIFICATIONS 
    : NOTIFICATIONS.filter(n => n.type === filter);

  return (
    <Layout>
      <header className="sticky top-0 z-40 bg-background/30 backdrop-blur-[30px] shadow-[0_0_40px_-10px_rgba(0,0,0,0.1)] border-b border-border/50 p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-bold font-display">Pulse</h2>
          </div>
          <button className="text-xs font-bold text-primary hover:text-primary/80 transition-colors">
            Mark all read
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {["all", "reply", "tip", "system", "follow"].map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-bold capitalize transition-colors border",
                filter === type
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background/50 border-border hover:bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              {type === "all" ? "All Activity" : type + "s"}
            </button>
          ))}
        </div>
      </header>

      <div className="divide-y divide-border/50 pb-20">
        {filteredNotifs.length > 0 ? (
          filteredNotifs.map((notif) => (
            <div 
              key={notif.id} 
              className={cn(
                "p-4 flex gap-4 transition-colors hover:bg-muted/30 group cursor-pointer",
                !notif.read && "bg-primary/5"
              )}
            >
              <div className="relative shrink-0">
                <Avatar className="w-10 h-10 border border-border">
                  {notif.avatar ? (
                    <AvatarImage src={notif.avatar} />
                  ) : (
                    <div className="w-full h-full bg-primary/10 flex items-center justify-center text-primary">
                      <Zap className="w-5 h-5 fill-current" />
                    </div>
                  )}
                  <AvatarFallback>??</AvatarFallback>
                </Avatar>
                
                {/* Type Icon Badge */}
                <div className={cn(
                  "absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center border border-background text-[10px] shadow-sm",
                  notif.type === "tip" && "bg-yellow-500 text-black",
                  notif.type === "system" && "bg-primary text-primary-foreground",
                  notif.type === "follow" && "bg-blue-500 text-white",
                  notif.type === "reply" && "bg-green-500 text-white",
                )}>
                  {notif.type === "tip" && <Zap className="w-3 h-3 fill-current" />}
                  {notif.type === "system" && <Star className="w-3 h-3 fill-current" />}
                  {notif.type === "follow" && <UserPlus className="w-3 h-3" />}
                  {notif.type === "reply" && <MessageSquare className="w-3 h-3 fill-current" />}
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <div className="text-sm leading-snug">
                  <span className="font-bold text-foreground mr-1 hover:underline">{notif.actor}</span>
                  <span className="text-muted-foreground">{notif.content}</span>
                </div>
                <div className="text-xs text-muted-foreground mt-1.5 font-medium flex items-center gap-2">
                  <span>{notif.time}</span>
                  {notif.type === "tip" && <span className="text-yellow-500 font-bold">• 500 WB</span>}
                </div>
              </div>

              {!notif.read && (
                <div className="w-2 h-2 rounded-full bg-primary self-center shrink-0" />
              )}
            </div>
          ))
        ) : (
          <div className="p-12 text-center text-muted-foreground">
            <Bell className="w-8 h-8 mx-auto mb-3 opacity-20" />
            <p className="text-sm">No signals found on this frequency.</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
