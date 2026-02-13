import { Layout } from "@/components/layout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, Zap, UserPlus, Star, Bell } from "lucide-react";
import { cn } from "@/lib/utils";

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
    id: 2,
    type: "like",
    actor: "cozy_cat",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
    content: "liked your comment in Cozy UI.",
    time: "15m ago",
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
];

export default function Notifications() {
  return (
    <Layout>
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-border/50 p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-primary" />
          <h2 className="text-xl font-bold font-display">Pulse</h2>
        </div>
        <button className="text-xs font-bold text-primary hover:text-primary/80 transition-colors">
          Mark all read
        </button>
      </header>

      <div className="divide-y divide-border/50">
        {NOTIFICATIONS.map((notif) => (
          <div 
            key={notif.id} 
            className={cn(
              "p-4 flex gap-4 transition-colors hover:bg-muted/30",
              !notif.read && "bg-primary/5"
            )}
          >
            <div className="relative">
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
                "absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center border border-background text-[10px]",
                notif.type === "tip" && "bg-yellow-500 text-black",
                notif.type === "like" && "bg-pink-500 text-white",
                notif.type === "system" && "bg-primary text-primary-foreground",
                notif.type === "follow" && "bg-blue-500 text-white",
              )}>
                {notif.type === "tip" && <Zap className="w-3 h-3 fill-current" />}
                {notif.type === "like" && <Heart className="w-3 h-3 fill-current" />}
                {notif.type === "system" && <Star className="w-3 h-3 fill-current" />}
                {notif.type === "follow" && <UserPlus className="w-3 h-3" />}
              </div>
            </div>

            <div className="flex-1">
              <div className="text-sm">
                <span className="font-bold text-foreground mr-1">{notif.actor}</span>
                <span className="text-muted-foreground">{notif.content}</span>
              </div>
              <div className="text-xs text-muted-foreground mt-1 font-medium">
                {notif.time}
              </div>
            </div>

            {!notif.read && (
              <div className="w-2 h-2 rounded-full bg-primary self-center" />
            )}
          </div>
        ))}
      </div>
      
      <div className="p-8 text-center text-muted-foreground text-sm">
        You're all caught up! ⚡
      </div>
    </Layout>
  );
}
