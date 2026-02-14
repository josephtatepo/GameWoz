import { useState } from "react";
import { Palette, Check, Lock, Zap } from "lucide-react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/theme-provider";

const THEMES = [
  { id: "light", name: "Creamy Continuum", type: "free", colors: ["bg-[#F7F2E8]", "bg-[#C08457]"] },
  { id: "creamy-dark", name: "Creamy Continuum (Dark)", type: "free", colors: ["bg-[#2B2424]", "bg-[#C08457]"] },
  { id: "dark", name: "Neon Tech", type: "free", colors: ["bg-[#121212]", "bg-[#2CFF05]"] },
  { id: "neon-light", name: "Neon Tech (Light)", type: "free", colors: ["bg-[#FFFFFF]", "bg-[#2CFF05]"] },
  { id: "cyber", name: "Cyberpunk 2077", type: "free", cost: 0, colors: ["bg-[#FCEE0A]", "bg-[#000000]"] },
  { id: "dracula", name: "Dracula", type: "free", cost: 0, colors: ["bg-[#282a36]", "bg-[#bd93f9]"] },
  { id: "dracula-light", name: "Dracula (Light)", type: "free", cost: 0, colors: ["bg-[#F8F8F2]", "bg-[#bd93f9]"] },
  { id: "nord", name: "Nord Frost", type: "free", cost: 0, colors: ["bg-[#2e3440]", "bg-[#88c0d0]"] },
  { id: "afro", name: "AfroKaviar", type: "free", cost: 0, colors: ["bg-[#050505]", "bg-[#D4AF37]"] },
  { id: "afro-light", name: "AfroKaviar (Light)", type: "free", cost: 0, colors: ["bg-[#FFFFFF]", "bg-[#D4AF37]"] },
];

export function ThemeStore() {
  const { theme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <button
          className="p-2 rounded-xl transition-all duration-200 border border-transparent hover:bg-muted active:scale-95 group relative"
          title="Theme Store"
        >
          <Palette className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] p-0 gap-0 overflow-hidden border-border/50 bg-background/95 backdrop-blur-xl shadow-2xl">
        <div className="p-6 border-b border-border/50">
          <h2 className="text-xl font-display font-bold flex items-center gap-2">
            <Palette className="w-5 h-5 text-primary" />
            Theme Store
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            Customize your interface. Premium themes support the creators.
          </p>
        </div>

        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto">
          {THEMES.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                if (t.type === "free") setTheme(t.id as any);
              }}
              className={cn(
                "group relative p-4 rounded-xl border text-left transition-all hover:border-primary/50 overflow-hidden",
                theme === t.id ? "border-primary ring-1 ring-primary/20 bg-primary/5" : "border-border/50 bg-card/50"
              )}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex gap-1">
                  {t.colors.map((c, i) => (
                    <div key={i} className={cn("w-4 h-4 rounded-full border border-border/20 shadow-sm", c)} />
                  ))}
                </div>
                {theme === t.id && <Check className="w-4 h-4 text-primary" />}
              </div>
              
              <div className="font-bold text-sm mb-1">{t.name}</div>
              
              <div className="flex items-center justify-between mt-2">
                {t.type === "free" ? (
                  <span className="text-xs font-medium text-green-500 bg-green-500/10 px-2 py-0.5 rounded-full border border-green-500/20">
                    Free
                  </span>
                ) : (
                  <span className="text-xs font-bold text-primary flex items-center gap-1 bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20">
                    {t.cost} <Zap className="w-3 h-3 fill-current" />
                  </span>
                )}
                
                {t.type === "premium" && (
                   <Lock className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                )}
              </div>

              {/* Hover Effect */}
              {t.type === "premium" && (
                <div className="absolute inset-0 bg-background/80 backdrop-blur-[1px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                   <div className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-bold text-sm shadow-lg transform scale-95 group-hover:scale-100 transition-transform">
                     Unlock
                   </div>
                </div>
              )}
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
