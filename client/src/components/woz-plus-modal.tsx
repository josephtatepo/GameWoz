import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Zap, Crown, Paintbrush, Sparkles, CheckCircle2, Star } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export function WozPlusModal({ children, defaultOpen = false }: { children?: React.ReactNode, defaultOpen?: boolean }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleUpgrade = () => {
    setIsProcessing(true);
    // Simulate API call
    setTimeout(() => {
      setIsProcessing(false);
      setIsOpen(false);
      toast({
        title: "Welcome to Woz+ Elite!",
        description: "You have successfully upgraded. Enjoy your new powers.",
      });
    }, 1500);
  };

  const BENEFITS = [
    { icon: Sparkles, label: "Animated Profile Picture" },
    { icon: Paintbrush, label: "Custom Profile Themes" },
    { icon: Crown, label: "Exclusive Woz+ Badge" },
    { icon: Star, label: "Priority in Discovery" },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children || (
          <button className="bg-gradient-to-r from-yellow-500 to-amber-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:shadow-lg hover:scale-105 transition-all flex items-center gap-2 shadow-amber-500/20">
            <Crown className="w-3 h-3" /> Get Woz+
          </button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md p-0 overflow-hidden border-yellow-500/20 bg-background/80 backdrop-blur-xl">
        <div className="relative h-32 bg-gradient-to-br from-yellow-500/20 via-amber-500/10 to-background overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-30 mix-blend-overlay" />
          <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-20 h-20 bg-yellow-500 rounded-full blur-[50px] opacity-40 animate-pulse" />
          
          <div className="absolute inset-0 flex flex-col items-center justify-center pt-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/30 mb-2">
              <Crown className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold font-display tracking-tight text-foreground">Woz+ Access</h2>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="text-center space-y-2">
            <p className="text-muted-foreground text-sm">
              Unlock the full potential of your digital identity with premium customization and exclusive perks.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {BENEFITS.map((benefit, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-card/50 border border-border/50 hover:bg-card/80 transition-colors">
                <div className="p-2 rounded-full bg-yellow-500/10 text-yellow-500">
                  <benefit.icon className="w-4 h-4" />
                </div>
                <span className="font-medium text-sm">{benefit.label}</span>
                <CheckCircle2 className="w-4 h-4 text-green-500 ml-auto" />
              </div>
            ))}
          </div>

          <div className="pt-2">
            <button 
              onClick={handleUpgrade}
              disabled={isProcessing}
              className="w-full relative group overflow-hidden rounded-xl bg-gradient-to-r from-yellow-500 to-amber-600 p-[1px]"
            >
              <div className="relative bg-background/10 backdrop-blur-sm hover:bg-transparent transition-colors rounded-[11px] px-4 py-3">
                <div className="flex items-center justify-between text-white font-bold">
                  <span className="flex items-center gap-2">
                    {isProcessing ? "Processing..." : "Unlock Woz+"}
                  </span>
                  <div className="flex items-center gap-1.5 bg-black/20 px-2 py-1 rounded-lg text-sm">
                    <Zap className="w-3 h-3 fill-white" />
                    <span>2,000</span>
                  </div>
                </div>
              </div>
            </button>
            <p className="text-[10px] text-center text-muted-foreground mt-3">
              One-time purchase. Forever yours. No subscription fees.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
