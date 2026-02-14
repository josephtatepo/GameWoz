import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Image, MapPin, Loader2, Sparkles, Zap, Lock, Palette, Check } from "lucide-react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const NEIGHBORHOODS = [
  { id: "pixel", name: "Pixel Art", icon: "👾", cost: 0 },
  { id: "cozy", name: "Cozy UI", icon: "☕", cost: 0 },
  { id: "shader", name: "Shader Dev", icon: "💻", cost: 0 },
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
        title: "Posted to " + selectedHood.name,
        description: `Your post is live! -${selectedHood.cost} WozBucks`,
        action: (
          <div className="flex items-center gap-1 text-red-500 font-bold text-sm">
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
      <DialogContent className="w-[95%] sm:max-w-[500px] rounded-xl p-0 gap-0 overflow-hidden border-border/50 bg-background/95 backdrop-blur-xl shadow-2xl">
        <div className="p-4 border-b border-border/50 flex items-center justify-between">
          <h2 className="text-lg font-display font-bold">New Post</h2>
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground bg-muted/50 px-2 py-1 rounded-full border border-border/50">
            <span>Cost:</span>
            <span className="text-primary font-bold flex items-center gap-0.5">
              {selectedHood.cost} <Zap className="w-3 h-3 fill-current" />
            </span>
          </div>
        </div>

        <div className="p-4 space-y-4">
          <div className="flex gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 flex items-center justify-center text-lg">
              🧙‍♂️
            </div>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={`What are you building in ${selectedHood.name}?`}
              className="flex-1 min-h-[120px] bg-transparent resize-none focus:outline-none placeholder:text-muted-foreground/50 text-lg"
              autoFocus
            />
          </div>

          {/* Neighborhood Selector */}
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {NEIGHBORHOODS.map((hood) => (
              <button
                key={hood.id}
                onClick={() => setSelectedHood(hood)}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-all whitespace-nowrap",
                  selectedHood.id === hood.id
                    ? "bg-primary/10 border-primary text-primary"
                    : "border-border bg-background hover:bg-muted"
                )}
              >
                <span>{hood.icon}</span>
                <span>{hood.name}</span>
              </button>
            ))}
          </div>

          <div className="pt-4 border-t border-border/50 flex items-center justify-between">
            <div className="flex gap-2">
              <button className="p-2 text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-full transition-colors">
                <Image className="w-5 h-5" />
              </button>
              <button className="p-2 text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-full transition-colors">
                <Sparkles className="w-5 h-5" />
              </button>
            </div>

            <button
              onClick={handlePost}
              disabled={!content || isPosting}
              className={cn(
                "px-6 py-2 rounded-xl font-bold transition-all flex items-center gap-2",
                content
                  ? "bg-primary text-primary-foreground shadow-lg hover:shadow-primary/20 hover:-translate-y-0.5"
                  : "bg-muted text-muted-foreground cursor-not-allowed"
              )}
            >
              {isPosting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Transmitting...</span>
                </>
              ) : (
                <>
                  <span>Post</span>
                  <Zap className="w-4 h-4 fill-current opacity-50" />
                </>
              )}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
