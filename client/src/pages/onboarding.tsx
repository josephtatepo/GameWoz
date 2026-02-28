import { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Check, Sparkles, Mail, Lock, Eye, EyeOff } from "lucide-react";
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
  const { signInWithProvider, signUpWithEmail, signInWithEmail, loginAsGuest, user } = useAuth();
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState<string | null>(null);
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [emailSuccess, setEmailSuccess] = useState("");

  if (user && !user.isGuest) {
    setLocation("/");
    return null;
  }

  const handleProvider = async (provider: "google" | "apple" | "twitter" | "discord") => {
    setLoading(provider);
    await signInWithProvider(provider);
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError("");
    setEmailSuccess("");

    if (!email || !password) {
      setEmailError("Email and password are required.");
      return;
    }
    if (password.length < 6) {
      setEmailError("Password must be at least 6 characters.");
      return;
    }

    setLoading("email");
    if (isSignUp) {
      const result = await signUpWithEmail(email, password);
      if (result.error) {
        setEmailError(result.error);
      } else {
        setEmailSuccess("Check your email for a confirmation link!");
      }
    } else {
      const result = await signInWithEmail(email, password);
      if (result.error) {
        setEmailError(result.error);
      }
    }
    setLoading(null);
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

        <div className="mt-6 flex items-center gap-4">
          <div className="h-px flex-1 bg-border" />
          <span className="text-xs font-mono text-muted-foreground">OR</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <AnimatePresence mode="wait">
          {!showEmailForm ? (
            <motion.button
              key="email-toggle"
              data-testid="button-show-email-form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowEmailForm(true)}
              className="w-full mt-4 py-4 px-6 rounded-xl font-bold text-lg flex items-center justify-center gap-3 border border-border/50 text-muted-foreground hover:text-foreground hover:bg-muted/30 transition-all cursor-pointer"
            >
              <Mail className="w-5 h-5" />
              Continue with Email
            </motion.button>
          ) : (
            <motion.form
              key="email-form"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleEmailSubmit}
              className="mt-4 space-y-3"
            >
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  data-testid="input-email"
                  type="email"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full py-3 pl-11 pr-4 rounded-xl bg-muted/30 border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors"
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  data-testid="input-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Password (min 6 characters)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full py-3 pl-11 pr-11 rounded-xl bg-muted/30 border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors"
                />
                <button
                  type="button"
                  data-testid="button-toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {emailError && (
                <p data-testid="text-email-error" className="text-sm text-red-500 px-1">{emailError}</p>
              )}
              {emailSuccess && (
                <p data-testid="text-email-success" className="text-sm text-green-500 px-1">{emailSuccess}</p>
              )}

              <button
                data-testid="button-email-submit"
                type="submit"
                disabled={loading === "email"}
                className="w-full py-3 rounded-xl font-bold bg-primary text-primary-foreground hover:bg-primary/90 transition-all cursor-pointer disabled:opacity-50"
              >
                {loading === "email" ? "Processing..." : isSignUp ? "Create Account" : "Sign In"}
              </button>

              <p className="text-center text-sm text-muted-foreground">
                {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
                <button
                  type="button"
                  data-testid="button-toggle-signup"
                  onClick={() => { setIsSignUp(!isSignUp); setEmailError(""); setEmailSuccess(""); }}
                  className="text-primary hover:underline cursor-pointer font-bold"
                >
                  {isSignUp ? "Sign In" : "Sign Up"}
                </button>
              </p>
            </motion.form>
          )}
        </AnimatePresence>

        <div className="mt-4 flex items-center gap-4">
          <div className="h-px flex-1 bg-border" />
          <span className="text-xs font-mono text-muted-foreground">OR</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <button
          data-testid="button-explore-guest"
          onClick={() => loginAsGuest()}
          className="w-full mt-4 py-3 border border-border/50 rounded-xl font-bold text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all cursor-pointer"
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
