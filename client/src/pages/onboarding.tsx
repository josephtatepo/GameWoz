import { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";

const PROVIDERS = [
  { id: "google" as const, label: "Google", icon: "G", bg: "bg-white text-black hover:bg-neutral-100", comingSoon: false },
  { id: "apple" as const, label: "Apple", icon: "", bg: "bg-black text-white border border-white/20", comingSoon: true },
  { id: "twitter" as const, label: "X", icon: "𝕏", bg: "bg-black text-white border border-white/20", comingSoon: true },
  { id: "discord" as const, label: "Discord", icon: "D", bg: "bg-[#5865F2] text-white hover:bg-[#4752C4]", comingSoon: false },
];

const INTERESTS = [
  { id: "systems", label: "Systems Engineering", emoji: "🔌" },
  { id: "voxel", label: "Voxel Architects", emoji: "🏗️" },
  { id: "logic", label: "Logic Gates", emoji: "💾" },
  { id: "pixel", label: "Pixel Art", emoji: "👾" },
  { id: "shader", label: "Shader Dev", emoji: "💻" },
  { id: "cozy", label: "Cozy UI", emoji: "☕" },
];

export default function Onboarding() {
  const { signInWithProvider, loginAsGuest, user } = useAuth();
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState<string | null>(null);

  if (user && !user.isGuest) {
    setLocation("/");
    return null;
  }

  const handleProvider = async (provider: "google" | "apple" | "twitter" | "discord") => {
    setLoading(provider);
    await signInWithProvider(provider);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 z-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay pointer-events-none" />
      
      <div className="w-full max-w-md relative z-10">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <span className="text-xs font-bold tracking-widest text-muted-foreground">
              SYSTEM HANDSHAKE
            </span>
          </div>
          <h1 className="text-3xl font-display font-bold mb-2">Enter the Network</h1>
          <p className="text-muted-foreground">Sign in to claim your citizen ID and join the builder community.</p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="space-y-3"
        >
          {PROVIDERS.map((provider, i) => (
            <motion.button
              key={provider.id}
              data-testid={`button-login-${provider.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.1 }}
              onClick={() => !provider.comingSoon && handleProvider(provider.id)}
              disabled={loading !== null || provider.comingSoon}
              className={cn(
                "w-full py-4 px-6 rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition-all",
                provider.comingSoon ? "opacity-40 cursor-not-allowed" : "cursor-pointer disabled:opacity-50",
                provider.bg
              )}
            >
              <span className="text-xl font-bold w-6 text-center">{provider.icon}</span>
              {provider.comingSoon
                ? `${provider.label} — Coming Soon`
                : loading === provider.id
                  ? "Connecting..."
                  : `Continue with ${provider.label}`}
            </motion.button>
          ))}
        </motion.div>

        <div className="mt-8 flex items-center gap-4">
          <div className="h-px flex-1 bg-border" />
          <span className="text-xs font-mono text-muted-foreground">OR</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <button
          data-testid="button-explore-guest"
          onClick={() => loginAsGuest()}
          className="w-full mt-6 py-3 border border-border/50 rounded-xl font-bold text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all cursor-pointer"
        >
          Explore as Guest
        </button>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          By signing in, you agree to the community guidelines and signal protocol.
        </p>
      </div>
    </div>
  );
}
