import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@/components/ui/dialog";
import { Zap, Paintbrush, Sparkles, CheckCircle2, Box, Palette, Smile } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export function WozOrbsModal({ children, defaultOpen = false }: { children?: React.ReactNode, defaultOpen?: boolean }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");

  const handlePurchase = (itemName: string, cost: number) => {
    setIsProcessing(true);
    // Simulate API call
    setTimeout(() => {
      setIsProcessing(false);
      toast({
        title: `Purchased ${itemName}!`,
        description: `Successfully spent ${cost} WozBucks. Check your profile to equip it.`,
      });
    }, 1000);
  };

  const ITEMS = {
    profile: [
      { id: 1, name: "Cyber Frame", cost: 500, icon: Box, color: "text-cyan-400 bg-cyan-400/10" },
      { id: 2, name: "Neon Aura", cost: 750, icon: Sparkles, color: "text-pink-400 bg-pink-400/10" },
      { id: 3, name: "Glitch Effect", cost: 1000, icon: Zap, color: "text-green-400 bg-green-400/10" },
    ],
    themes: [
      { id: 4, name: "Vaporwave", cost: 1200, icon: Palette, color: "text-purple-400 bg-purple-400/10" },
      { id: 5, name: "Matrix", cost: 1200, icon: Palette, color: "text-green-500 bg-green-500/10" },
      { id: 6, name: "Midnight", cost: 1200, icon: Palette, color: "text-blue-500 bg-blue-500/10" },
    ],
    decorations: [
      { id: 7, name: "Pixel Ghost", cost: 300, icon: Smile, color: "text-yellow-400 bg-yellow-400/10" },
      { id: 8, name: "Rocket", cost: 400, icon: Smile, color: "text-red-400 bg-red-400/10" },
    ]
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children || (
          <button className="bg-primary text-primary-foreground px-3 py-1.5 rounded-lg text-xs font-bold hover:shadow-lg hover:scale-105 transition-all flex items-center gap-2">
            <Sparkles className="w-3 h-3" /> Shop
          </button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl p-0 overflow-hidden border-border/50 bg-background/80 backdrop-blur-xl">
        <DialogTitle className="sr-only">WozBucks Shop</DialogTitle>
        <div className="flex flex-col md:flex-row h-[600px]">
          {/* Sidebar */}
          <div className="w-full md:w-48 bg-muted/30 border-r border-border/50 p-4">
             <h2 className="text-xl font-bold font-display mb-6 flex items-center gap-2">
               <Zap className="w-5 h-5 text-primary fill-current" />
               <span>Shop</span>
             </h2>
             
             <nav className="space-y-1">
               {["profile", "themes", "decorations"].map(tab => (
                 <button
                   key={tab}
                   onClick={() => setActiveTab(tab)}
                   className={cn(
                     "w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors capitalize",
                     activeTab === tab 
                       ? "bg-primary/10 text-primary" 
                       : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                   )}
                 >
                   {tab}
                 </button>
               ))}
             </nav>
             
             <div className="mt-auto pt-4 border-t border-border/50 hidden md:block">
               <div className="text-xs text-muted-foreground mb-1">Your Balance</div>
               <div className="text-xl font-bold font-display flex items-center gap-1">
                 1,420 <Zap className="w-4 h-4 fill-current text-primary" />
               </div>
             </div>
          </div>

          {/* Content */}
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              {ITEMS[activeTab as keyof typeof ITEMS].map((item) => (
                <div key={item.id} className="group relative bg-card/50 border border-border/50 rounded-xl overflow-hidden hover:border-primary/50 transition-all">
                  <div className="aspect-square flex items-center justify-center bg-muted/20 group-hover:bg-muted/30 transition-colors">
                    <div className={cn("p-4 rounded-full", item.color)}>
                      <item.icon className="w-8 h-8" />
                    </div>
                  </div>
                  
                  <div className="p-3">
                    <div className="font-bold text-sm mb-1">{item.name}</div>
                    <button 
                      onClick={() => handlePurchase(item.name, item.cost)}
                      className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground font-bold text-xs transition-colors"
                    >
                      <span>{item.cost}</span>
                      <Zap className="w-3 h-3 fill-current" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
