import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Image, MapPin, Loader2, Sparkles, Zap, Lock, Palette, Check } from "lucide-react";
import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const NEIGHBORHOODS = [
  { id: "systems", name: "Systems Eng", icon: "🔌", cost: 0 },
  { id: "voxel", name: "Voxel Arch", icon: "🏗️", cost: 0 },
  { id: "logic", name: "Logic Gates", icon: "💾", cost: 0 },
];

export function CreatePostModal({ children, defaultHoodId }: { children: React.ReactNode, defaultHoodId?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [content, setContent] = useState("");
  const [selectedHood, setSelectedHood] = useState(NEIGHBORHOODS[0]);
  const [isPosting, setIsPosting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen && defaultHoodId && defaultHoodId !== "all") {
      const hood = NEIGHBORHOODS.find(h => h.id === defaultHoodId);
      if (hood) setSelectedHood(hood);
    }
  }, [isOpen, defaultHoodId]);

  const handlePost = () => {
    if (!content) return;
    
    setIsPosting(true);
    
    // Simulate API delay
    setTimeout(() => {
      setIsPosting(false);
      setIsOpen(false);
      setContent("");
      
      toast({
        title: "TRANSMISSION SENT TO " + selectedHood.name.toUpperCase(),
        description: `SIGNAL ESTABLISHED. -${selectedHood.cost} CREDITS`,
        action: (
          <div className="flex items-center gap-1 text-primary font-bold text-sm font-mono">
            <Zap className="w-4 h-4 fill-current" />
            <span>-{selectedHood.cost}</span>
          </div>
        ),
      });
    }, 1500);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="w-[95%] sm:max-w-[600px] rounded-none p-0 gap-0 overflow-hidden border border-white/20 bg-black shadow-2xl">
        <VisuallyHidden>
          <DialogTitle>Create New Post</DialogTitle>
        </VisuallyHidden>
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/5">
          <div className="flex items-center gap-3">
             <div className="w-2 h-2 bg-primary animate-pulse" />
             <h2 className="text-lg font-display font-black uppercase tracking-widest">Init Transmission</h2>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-mono font-bold text-neutral-400 border border-white/10 px-3 py-1 uppercase tracking-widest">
            <span>Cost:</span>
            <span className="text-white flex items-center gap-1">
              {selectedHood.cost} <Zap className="w-3 h-3 fill-current" />
            </span>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex gap-4">
            <div className="w-12 h-12 bg-neutral-900 border border-white/10 flex items-center justify-center text-xl shrink-0">
              <span className="grayscale">🧙‍♂️</span>
            </div>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={`ENTER SIGNAL DATA FOR ${selectedHood.name.toUpperCase()}...`}
              className="flex-1 min-h-[150px] bg-transparent resize-none focus:outline-none placeholder:text-neutral-600 text-lg font-mono text-white leading-relaxed p-0 border-none focus:ring-0"
              autoFocus
            />
          </div>

          {/* Neighborhood Selector */}
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-widest text-neutral-500 font-mono">Select Frequency</label>
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
              {NEIGHBORHOODS.map((hood) => (
                <button
                  key={hood.id}
                  onClick={() => setSelectedHood(hood)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 border text-xs font-bold transition-all whitespace-nowrap uppercase tracking-wider font-display",
                    selectedHood.id === hood.id
                      ? "bg-white text-black border-white"
                      : "border-white/10 bg-black text-neutral-400 hover:border-white/50 hover:text-white"
                  )}
                >
                  <span className="text-base">{hood.icon}</span>
                  <span>{hood.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex items-center justify-between">
            <div className="flex gap-2">
              <button className="p-3 text-neutral-500 hover:text-white hover:bg-white/10 border border-transparent hover:border-white/20 transition-all">
                <Image className="w-5 h-5" />
              </button>
              <button className="p-3 text-neutral-500 hover:text-white hover:bg-white/10 border border-transparent hover:border-white/20 transition-all">
                <Sparkles className="w-5 h-5" />
              </button>
            </div>

            <button
              onClick={handlePost}
              disabled={!content || isPosting}
              className={cn(
                "px-8 py-3 font-black transition-all flex items-center gap-2 uppercase tracking-widest text-sm border",
                content
                  ? "bg-primary text-black border-primary hover:bg-white hover:border-white"
                  : "bg-neutral-900 text-neutral-600 border-neutral-800 cursor-not-allowed"
              )}
            >
              {isPosting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>UPLOADING...</span>
                </>
              ) : (
                <>
                  <span>TRANSMIT</span>
                  <Zap className="w-4 h-4 fill-current" />
                </>
              )}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
