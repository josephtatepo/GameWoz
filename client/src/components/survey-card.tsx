import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, CheckCircle2, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { id: "themes", label: "Custom Profile Themes", icon: "🎨" },
  { id: "pinning", label: "Pin Posts to Global", icon: "📌" },
  { id: "private", label: "Create Private Hoods", icon: "🔒" },
  { id: "avatars", label: "Animated Avatars", icon: "👾" },
];

export function SurveyCard() {
  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (!selected) return;
    // Mock submission
    setTimeout(() => {
      setSubmitted(true);
    }, 600);
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-background to-primary/5 p-6 shadow-sm sm:my-6">
      <div className="absolute top-0 right-0 p-3 opacity-10">
        <Zap className="w-24 h-24 rotate-12" />
      </div>

      <AnimatePresence mode="wait">
        {!submitted ? (
          <motion.div
            key="question"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="relative z-10"
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-primary/10 text-primary text-xs font-bold px-2 py-1 rounded-full uppercase tracking-wider">
                Founder Quest
              </span>
              <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                Reward: <span className="text-primary font-bold">+50 WozBucks</span>
              </span>
            </div>

            <h3 className="text-xl font-display font-bold mb-2">Shape the Economy</h3>
            <p className="text-muted-foreground text-sm mb-6">
              We're expanding the Woz-Economy. What premium feature would you actually spend your WozBucks on?
            </p>

            <div className="space-y-3 mb-6">
              {OPTIONS.map((option) => (
                <button
                  key={option.id}
                  onClick={() => setSelected(option.id)}
                  className={cn(
                    "w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left group",
                    selected === option.id
                      ? "border-primary bg-primary/5 shadow-sm ring-1 ring-primary/20"
                      : "border-border/50 bg-background/50 hover:bg-background hover:border-primary/50"
                  )}
                >
                  <span className="text-lg">{option.icon}</span>
                  <span className="font-medium text-sm flex-1">{option.label}</span>
                  {selected === option.id ? (
                    <CheckCircle2 className="w-5 h-5 text-primary fill-primary/10" />
                  ) : (
                    <Circle className="w-5 h-5 text-muted-foreground/30 group-hover:text-primary/50" />
                  )}
                </button>
              ))}
            </div>

            <button
              onClick={handleSubmit}
              disabled={!selected}
              className={cn(
                "w-full py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2",
                selected
                  ? "bg-primary text-primary-foreground shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                  : "bg-muted text-muted-foreground cursor-not-allowed"
              )}
            >
              <span>Submit Vote</span>
              {selected && <Zap className="w-4 h-4 fill-current" />}
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-8 relative z-10"
          >
            <div className="w-16 h-16 bg-green-500/10 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-500/20">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-display font-bold mb-2">Feedback Received!</h3>
            <p className="text-muted-foreground mb-6">
              Your voice helps shape the future of GameWoz.
            </p>
            
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full font-bold border border-primary/20 animate-pulse">
              <Zap className="w-5 h-5 fill-current" />
              <span>+50 WozBucks Added</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
