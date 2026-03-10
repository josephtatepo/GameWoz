import { Link, useLocation } from "wouter";
import { 
  Home, Map, User, Plus, MessageSquare, 
  Bell, Zap, Settings, Crosshair, X, Grid, Shield, FileText, Activity
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CreatePostModal } from "@/components/create-post-modal";
import { useAuth } from "@/lib/auth";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { useState } from "react";

export function MobileNav({ currentHoodId }: { currentHoodId?: string }) {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  const { user } = useAuth();

  const mainNavItems = [
    { icon: Home, label: "Home", href: "/" },
    { icon: Map, label: "Hoods", href: "/map" },
    { icon: Plus, label: "Create", href: "/create", primary: true },
    { icon: Bell, label: "Pulse", href: "/notifications" },
  ];

  const allApps = [
    { icon: Home, label: "Home", href: "/" },
    { icon: Map, label: "Hoods", href: "/map" },
    { icon: MessageSquare, label: "Comms", href: "/messages" },
    { icon: Crosshair, label: "Bounties", href: "/bounties" },
    { icon: Bell, label: "Pulse", href: "/notifications" },
    { icon: Zap, label: "Wallet", href: "/wallet" },
    { icon: User, label: "Profile", href: "/profile" },
    { icon: Settings, label: "Settings", href: "/settings" },
    { icon: Activity, label: "BloxPulse", href: "/bloxpulse" },
    { icon: FileText, label: "Changelog", href: "/changelog" },
    ...(user?.role === "god" ? [{ icon: Shield, label: "Admin", href: "/admin" }] : []),
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-background border-t border-border flex items-center justify-around px-2 z-50 safe-bottom">
      <div className="flex items-center justify-around w-full h-14">
        {mainNavItems.map((item) => {
          const isActive = location === item.href;
          
          if (item.primary) {
            return (
              <CreatePostModal key={item.href} defaultHoodId={currentHoodId}>
                <button className="bg-white text-black p-2.5 rounded-full shadow-lg transform -translate-y-3 active:scale-95 transition-all">
                  <item.icon className="w-5 h-5 stroke-[2.5px]" />
                </button>
              </CreatePostModal>
            );
          }

          return (
            <Link key={item.href} href={item.href}>
              <div className={cn(
                "flex flex-col items-center justify-center w-12 h-12 transition-colors cursor-pointer",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}>
                <item.icon className={cn("w-5 h-5", isActive && "fill-current/10")} />
                <span className="text-[9px] mt-0.5 font-medium">{item.label}</span>
              </div>
            </Link>
          );
        })}

        <Drawer open={open} onOpenChange={setOpen}>
          <DrawerTrigger asChild>
            <div className={cn(
              "flex flex-col items-center justify-center w-12 h-12 transition-colors cursor-pointer",
              open ? "text-primary" : "text-muted-foreground hover:text-foreground"
            )}>
              <Grid className="w-5 h-5" />
              <span className="text-[9px] mt-0.5 font-medium">More</span>
            </div>
          </DrawerTrigger>
          <DrawerContent className="bg-background border-t border-border max-h-[85vh]">
            <div className="mx-auto w-12 h-1.5 flex-shrink-0 rounded-full bg-muted mb-4 mt-3" />
            <div className="px-4 pb-6 overflow-y-auto">
               <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold">Menu</h2>
                  <DrawerClose className="p-2 rounded-lg bg-muted/50">
                    <X className="w-4 h-4" />
                  </DrawerClose>
               </div>
               
               <div className="grid grid-cols-4 gap-y-4 gap-x-2">
                 {allApps.map(app => (
                   <Link key={app.href} href={app.href}>
                     <div 
                      onClick={() => setOpen(false)}
                      className="flex flex-col items-center gap-1.5 cursor-pointer"
                     >
                       <div className={cn(
                         "w-12 h-12 rounded-xl flex items-center justify-center border shadow-sm transition-all active:scale-95",
                         location === app.href 
                           ? "bg-white text-black border-white" 
                           : "bg-background border-border text-foreground hover:bg-muted"
                       )}>
                         <app.icon className="w-5 h-5" />
                       </div>
                       <span className="text-[9px] font-medium text-center leading-tight max-w-[50px] truncate w-full">
                         {app.label}
                       </span>
                     </div>
                   </Link>
                 ))}
               </div>
            </div>
          </DrawerContent>
        </Drawer>
      </div>
    </nav>
  );
}
