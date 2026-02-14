import { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Check, Sparkles, User, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";

// Step 1: Interest Matrix
const INTERESTS = [
  { id: "pixel", label: "Pixel Art", emoji: "👾" },
  { id: "cozy", label: "Cozy UI", emoji: "☕" },
  { id: "shaders", label: "Shader Dev", emoji: "💻" },
  { id: "synth", label: "Synthwave", emoji: "🎹" },
  { id: "gardening", label: "Digital Gardening", emoji: "🌱" },
  { id: "rust", label: "Rustacean", emoji: "🦀" },
  { id: "mech", label: "Mech Keys", emoji: "⌨️" },
  { id: "arch", label: "Brutalism", emoji: "🏛️" },
];

export default function Onboarding() {
  const { login } = useAuth();
  const [step, setStep] = useState(1);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [handle, setHandle] = useState("");
  const [loading, setLoading] = useState(false);
  const [, setLocation] = useLocation();

  const toggleInterest = (id: string) => {
    if (selectedInterests.includes(id)) {
      setSelectedInterests(prev => prev.filter(i => i !== id));
    } else {
      if (selectedInterests.length < 3) {
        setSelectedInterests(prev => [...prev, id]);
      }
    }
  };

  const handleNext = () => {
    setStep(prev => prev + 1);
  };

  const handleComplete = () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      // Ensure we have at least one interest, fallback to 'pixel' if somehow empty
      const finalInterests = selectedInterests.length > 0 ? selectedInterests : ["pixel"];
      login(false, finalInterests);
      setLocation("/");
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
       <div className="absolute inset-0 z-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay pointer-events-none" />
      
      <div className="w-full max-w-md relative z-10">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <span className="text-xs font-bold tracking-widest text-muted-foreground">System Handshake</span>
          </div>
          <div className="h-1 w-full bg-muted rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-primary"
              initial={{ width: "0%" }}
              animate={{ width: step === 1 ? "33%" : step === 2 ? "66%" : "100%" }}
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="text-center">
                <h1 className="text-3xl font-display font-bold mb-2">Signal Tuning</h1>
                <p className="text-muted-foreground">Select up to 3 interests to calibrate your initial feed.</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {INTERESTS.map((interest) => (
                  <button
                    key={interest.id}
                    onClick={() => toggleInterest(interest.id)}
                    className={cn(
                      "p-4 rounded-xl border text-left transition-all relative overflow-hidden group",
                      selectedInterests.includes(interest.id)
                        ? "border-primary bg-primary/5 ring-1 ring-primary/50"
                        : "border-border/50 bg-card hover:border-primary/30"
                    )}
                  >
                    <div className="text-2xl mb-2">{interest.emoji}</div>
                    <div className="font-bold text-sm">{interest.label}</div>
                    {selectedInterests.includes(interest.id) && (
                      <div className="absolute top-2 right-2 text-primary">
                        <Check className="w-4 h-4" />
                      </div>
                    )}
                  </button>
                ))}
              </div>

              <button
                onClick={handleNext}
                disabled={selectedInterests.length === 0}
                className="w-full py-4 bg-primary disabled:opacity-50 text-primary-foreground rounded-xl font-bold shadow-lg flex items-center justify-center gap-2 hover:-translate-y-1 transition-all"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="text-center">
                <h1 className="text-3xl font-display font-bold mb-2">Claim Identity</h1>
                <p className="text-muted-foreground">Your handle is your unique signature in the Woz.</p>
              </div>

              <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm">
                <label className="text-xs font-bold tracking-wider text-muted-foreground mb-2 block">
                  Desired Handle
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">@</span>
                  <input
                    type="text"
                    value={handle}
                    onChange={(e) => setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
                    className="w-full bg-background border border-border rounded-xl py-3 pl-8 pr-4 font-mono text-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50"
                    placeholder="username"
                    autoFocus
                  />
                </div>
                {handle.length > 3 && (
                  <div className="mt-2 flex items-center gap-2 text-green-500 text-xs font-bold">
                    <Check className="w-3 h-3" /> Available
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                 <button
                  onClick={() => setStep(1)}
                  className="px-6 py-4 border border-border rounded-xl font-bold hover:bg-muted transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleNext}
                  disabled={handle.length < 3}
                  className="flex-1 py-4 bg-primary disabled:opacity-50 text-primary-foreground rounded-xl font-bold shadow-lg flex items-center justify-center gap-2 hover:-translate-y-1 transition-all"
                >
                  Claim Handle <Sparkles className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center space-y-8"
            >
              <div className="relative inline-block">
                <div className="w-24 h-24 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                  <User className="w-10 h-10 text-primary" />
                </div>
                <div className="absolute -bottom-2 -right-2 bg-background p-1.5 rounded-full border border-border shadow-sm">
                  <div className="bg-green-500 rounded-full p-1">
                     <Check className="w-4 h-4 text-white" />
                  </div>
                </div>
              </div>

              <div>
                <h1 className="text-3xl font-display font-bold mb-2">Welcome, @{handle}</h1>
                <p className="text-muted-foreground">Your citizen ID has been minted.</p>
              </div>

              <div className="bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 rounded-2xl p-6">
                 <div className="flex items-center justify-between mb-2">
                   <span className="text-xs font-bold tracking-wider text-muted-foreground">Genesis Grant</span>
                   <Zap className="w-4 h-4 text-primary fill-primary" />
                 </div>
                 <div className="text-4xl font-display font-bold text-foreground">+500</div>
                 <div className="text-sm text-primary font-bold mt-1">WozBucks Added to Wallet</div>
              </div>

              <button
                onClick={handleComplete}
                disabled={loading}
                className="w-full py-4 bg-primary text-primary-foreground rounded-xl font-bold shadow-lg flex items-center justify-center gap-2 hover:-translate-y-1 transition-all"
              >
                {loading ? "Initializing..." : "Enter GameWoz"}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
