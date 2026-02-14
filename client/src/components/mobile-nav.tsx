import { Link, useLocation } from "wouter";
import { 
  Home, Map, User, Plus, MessageSquare, 
  Menu, Play, Bell, Zap, Sliders, Settings, Crosshair, X, Grid
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeStore } from "@/components/theme-store";
import { CreatePostModal } from "@/components/create-post-modal";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { useState } from "react";

export function MobileNav({ currentHoodId }: { currentHoodId?: string }) {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);

  const mainNavItems = [
    { icon: Home, label: "Home", href: "/" },
    { icon: Map, label: "Map", href: "/map" },
    { icon: Plus, label: "Create", href: "/create", primary: true },
    { icon: MessageSquare, label: "Comms", href: "/messages" },
  ];

  const allApps = [
    { icon: Home, label: "Home", href: "/" },
    { icon: Map, label: "World Map", href: "/map" },
    { icon: Play, label: "Videos", href: "/videos" },
    { icon: MessageSquare, label: "Comms", href: "/messages" },
    { icon: Crosshair, label: "Bounties", href: "/bounties" },
    { icon: Bell, label: "Pulse", href: "/notifications" },
    { icon: Zap, label: "Wallet", href: "/wallet" },
    { icon: Sliders, label: "Tuner", href: "/tuner" },
    { icon: User, label: "Profile", href: "/profile" },
    { icon: Settings, label: "Settings", href: "/settings" },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-background/80 backdrop-blur-xl border-t border-border flex items-center justify-around px-4 z-50 pb-safe">
      <div className="absolute -top-16 right-4">
        <div className="bg-background/80 backdrop-blur-md shadow-sm border border-border/50 rounded-xl">
           <ThemeStore />
        </div>
      </div>
      
      {mainNavItems.map((item) => {
        const isActive = location === item.href;
        
        if (item.primary) {
          return (
            <CreatePostModal key={item.href} defaultHoodId={currentHoodId}>
              <button className="bg-primary text-primary-foreground p-3 rounded-full shadow-lg shadow-primary/30 transform -translate-y-4 hover:scale-105 active:scale-95 transition-all">
                <item.icon className="w-6 h-6 stroke-[2.5px]" />
              </button>
            </CreatePostModal>
          );
        }

        return (
          <Link key={item.href} href={item.href}>
            <div className={cn(
              "flex flex-col items-center justify-center w-12 h-12 rounded-full transition-colors cursor-pointer",
              isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
            )}>
              <item.icon className={cn("w-6 h-6", isActive && "fill-current/10")} />
            </div>
          </Link>
        );
      })}

      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger asChild>
          <div className={cn(
            "flex flex-col items-center justify-center w-12 h-12 rounded-full transition-colors cursor-pointer",
            open ? "text-primary" : "text-muted-foreground hover:text-foreground"
          )}>
            <Grid className="w-6 h-6" />
          </div>
        </DrawerTrigger>
        <DrawerContent className="bg-background/90 backdrop-blur-3xl border-t border-border/50 max-h-[85vh]">
          <div className="mx-auto w-12 h-1.5 flex-shrink-0 rounded-full bg-muted mb-6 mt-4" />
          <div className="px-6 pb-8 overflow-y-auto">
             <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold font-display">App Grid</h2>
                <DrawerClose className="p-2 bg-muted/50 rounded-full">
                  <X className="w-5 h-5" />
                </DrawerClose>
             </div>
             
             <div className="grid grid-cols-4 gap-y-6 gap-x-2">
               {allApps.map(app => (
                 <Link key={app.href} href={app.href}>
                   <div 
                    onClick={() => setOpen(false)}
                    className="flex flex-col items-center gap-2 cursor-pointer"
                   >
                     <div className={cn(
                       "w-14 h-14 rounded-2xl flex items-center justify-center border shadow-sm transition-all active:scale-95",
                       location === app.href 
                         ? "bg-primary text-primary-foreground border-primary" 
                         : "bg-card/50 border-border/50 text-foreground hover:bg-muted"
                     )}>
                       <app.icon className="w-6 h-6" />
                     </div>
                     <span className="text-[10px] font-medium text-center leading-tight max-w-[60px] truncate w-full">
                       {app.label}
                     </span>
                   </div>
                 </Link>
               ))}
             </div>
          </div>
        </DrawerContent>
      </Drawer>
    </nav>
  );
}
