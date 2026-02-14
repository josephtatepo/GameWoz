import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Image, Loader2, Sparkles, Zap, Lock, Palette, Check } from "lucide-react";
import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";

export function CreatePostModal({ children, defaultHoodId }: { children: React.ReactNode, defaultHoodId?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [content, setContent] = useState("");
  const [selectedHoodId, setSelectedHoodId] = useState(defaultHoodId || "systems");
  const [isPosting, setIsPosting] = useState(false);
  const { toast } = useToast();

  const { data: neighborhoods } = useQuery({
    queryKey: ["/api/neighborhoods"],
    queryFn: async () => {
      const res = await fetch("/api/neighborhoods");
      return res.json();
    },
  });

  const hoods = neighborhoods || [];

  useEffect(() => {
    if (isOpen && defaultHoodId && defaultHoodId !== "all") {
      setSelectedHoodId(defaultHoodId);
    }
  }, [isOpen, defaultHoodId]);

  const postMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ content, neighborhoodId: selectedHoodId }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to post");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      setIsOpen(false);
      setContent("");
      const hoodName = hoods.find((h: any) => h.id === selectedHoodId)?.name || selectedHoodId;
      toast({
        title: "TRANSMISSION SENT TO " + hoodName.toUpperCase(),
        description: "SIGNAL ESTABLISHED.",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Transmission Failed",
        description: err.message || "Content may have been flagged by the Vibe Tuner.",
        variant: "destructive",
      });
    },
  });

  const handlePost = () => {
    if (!content) return;
    postMutation.mutate();
  };

  const selectedHood = hoods.find((h: any) => h.id === selectedHoodId);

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
              0 <Zap className="w-3 h-3 fill-current" />
            </span>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex gap-4">
            <div className="w-12 h-12 bg-neutral-900 border border-white/10 flex items-center justify-center text-xl shrink-0">
              <span className="grayscale">{selectedHood?.icon || "📡"}</span>
            </div>
            <textarea
              data-testid="input-post-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={`ENTER SIGNAL DATA FOR ${(selectedHood?.name || "NETWORK").toUpperCase()}...`}
              className="flex-1 min-h-[150px] bg-transparent resize-none focus:outline-none placeholder:text-neutral-600 text-lg font-mono text-white leading-relaxed p-0 border-none focus:ring-0"
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-widest text-neutral-500 font-mono">Select Frequency</label>
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
              {hoods.map((hood: any) => (
                <button
                  key={hood.id}
                  onClick={() => setSelectedHoodId(hood.id)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 border text-xs font-bold transition-all whitespace-nowrap uppercase tracking-wider font-display",
                    selectedHoodId === hood.id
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
              data-testid="button-transmit-post"
              onClick={handlePost}
              disabled={!content || postMutation.isPending}
              className={cn(
                "px-8 py-3 font-black transition-all flex items-center gap-2 uppercase tracking-widest text-sm border",
                content
                  ? "bg-primary text-black border-primary hover:bg-white hover:border-white"
                  : "bg-neutral-900 text-neutral-600 border-neutral-800 cursor-not-allowed"
              )}
            >
              {postMutation.isPending ? (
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
