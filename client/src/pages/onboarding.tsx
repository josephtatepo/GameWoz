import { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft, Check, Sparkles, Mail, Lock, Eye, EyeOff, Palette, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { useTheme, BaseTheme } from "@/components/theme-provider";
import { fetchWithAuth } from "@/lib/api";

const PROVIDERS = [
  { id: "google" as const, label: "Google", icon: "G", bg: "bg-white text-black hover:bg-neutral-100", comingSoon: false },
  { id: "discord" as const, label: "Discord", icon: "D", bg: "bg-[#5865F2] text-white hover:bg-[#4752C4]", comingSoon: false },
  { id: "github" as const, label: "GitHub", icon: "⌘", bg: "bg-[#24292f] text-white hover:bg-[#3b434b] border border-white/10", comingSoon: false },
  { id: "spotify" as const, label: "Spotify", icon: "♫", bg: "bg-[#1DB954] text-white hover:bg-[#1aa34a]", comingSoon: false },
];

const INTERESTS = [
  { id: "art", label: "Art & Illustration", emoji: "🎨" },
  { id: "code", label: "Programming", emoji: "💻" },
  { id: "music", label: "Music Production", emoji: "🎵" },
  { id: "photo", label: "Photography", emoji: "📷" },
  { id: "writing", label: "Writing", emoji: "✍️" },
  { id: "gamedev", label: "Game Development", emoji: "🎮" },
  { id: "design", label: "Design & UX", emoji: "🎯" },
  { id: "video", label: "Video & Film", emoji: "🎬" },
  { id: "3d", label: "3D & Architecture", emoji: "🏗️" },
  { id: "craft", label: "DIY & Crafts", emoji: "🧶" },
];

const BUILDER_TYPES = [
  { id: "artist", label: "Artist", emoji: "🎨", desc: "I create visual art, illustrations, or designs", color: "from-rose-500/20 to-pink-500/10", border: "border-rose-500/30" },
  { id: "developer", label: "Developer", emoji: "💻", desc: "I build software, apps, or websites", color: "from-sky-500/20 to-blue-500/10", border: "border-sky-500/30" },
  { id: "musician", label: "Musician", emoji: "🎵", desc: "I produce music, beats, or sound", color: "from-violet-500/20 to-purple-500/10", border: "border-violet-500/30" },
  { id: "photographer", label: "Photographer", emoji: "📷", desc: "I capture moments and tell visual stories", color: "from-amber-500/20 to-yellow-500/10", border: "border-amber-500/30" },
  { id: "writer", label: "Writer", emoji: "✍️", desc: "I write stories, essays, or content", color: "from-emerald-500/20 to-green-500/10", border: "border-emerald-500/30" },
  { id: "gamedev", label: "Game Dev", emoji: "🎮", desc: "I create games and interactive experiences", color: "from-cyan-500/20 to-teal-500/10", border: "border-cyan-500/30" },
  { id: "architect", label: "Architect", emoji: "🏗️", desc: "I design spaces, structures, or 3D worlds", color: "from-orange-500/20 to-amber-500/10", border: "border-orange-500/30" },
  { id: "creator", label: "Creator", emoji: "🎭", desc: "I do a bit of everything — multi-disciplinary", color: "from-fuchsia-500/20 to-pink-500/10", border: "border-fuchsia-500/30" },
];

const GENDERS = [
  { id: "male", label: "Male" },
  { id: "female", label: "Female" },
  { id: "croissant", label: "Croissant 🥐" },
  { id: "other", label: "Other" },
];

const THEMES = [
  { id: "default" as BaseTheme, name: "Default", colors: ["#0a0a0a", "#ffffff"] },
  { id: "creamy" as BaseTheme, name: "Creamy", colors: ["#F7F2E8", "#C08457"] },
  { id: "dracula" as BaseTheme, name: "Dracula", colors: ["#282a36", "#bd93f9"] },
  { id: "nord" as BaseTheme, name: "Nord", colors: ["#2e3440", "#88c0d0"] },
  { id: "afro" as BaseTheme, name: "AfroKaviar", colors: ["#050505", "#D4AF37"] },
  { id: "cyber" as BaseTheme, name: "Cyberpunk", colors: ["#FCEE0A", "#000000"] },
];

export default function Onboarding() {
  const { signInWithProvider, signUpWithEmail, signInWithEmail, loginAsGuest, user, session, refreshUser } = useAuth();
  const [, setLocation] = useLocation();
  const { theme, setTheme } = useTheme();
  const [loading, setLoading] = useState<string | null>(null);
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [emailSuccess, setEmailSuccess] = useState("");

  const [step, setStep] = useState<"login" | "profile" | "interests" | "theme">("login");
  const [profileName, setProfileName] = useState("");
  const [profileHandle, setProfileHandle] = useState("");
  const [profileGender, setProfileGender] = useState("");
  const [profileBuilderType, setProfileBuilderType] = useState("");
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  if (user && !user.isGuest && step === "login") {
    if (!user.builderType && !user.gender) {
      setStep("profile");
      setProfileName(user.displayName || "");
      setProfileHandle(user.handle || "");
      return null;
    }
    setLocation("/");
    return null;
  }

  const handleProvider = async (provider: "google" | "discord" | "github" | "spotify") => {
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

  const toggleInterest = (id: string) => {
    setSelectedInterests(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      const updates: any = {};
      if (profileName.trim()) updates.displayName = profileName.trim();
      if (profileHandle.trim()) updates.handle = profileHandle.trim();
      if (profileGender) updates.gender = profileGender;
      if (profileBuilderType) updates.builderType = profileBuilderType;
      if (selectedInterests.length > 0) updates.interests = selectedInterests;

      await fetchWithAuth("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify(updates),
      });
      await refreshUser();
    } catch (e) {
    }
    setSaving(false);
  };

  const handleProfileNext = async () => {
    await saveProfile();
    setStep("interests");
  };

  const handleInterestsNext = async () => {
    await saveProfile();
    setStep("theme");
  };

  const handleFinish = async () => {
    await saveProfile();
    setLocation("/");
  };

  const stepVariants = {
    initial: { opacity: 0, x: 30 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -30 },
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 z-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay pointer-events-none" />
      
      <div className="w-full max-w-md relative z-10">
        <AnimatePresence mode="wait">
          {step === "login" && (
            <motion.div key="login" variants={stepVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.3 }}>
              <div className="mb-8 text-center">
                <div className="inline-flex items-center gap-2 mb-4">
                  <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  <span className="text-xs font-medium tracking-wide text-muted-foreground">
                    Welcome to GameWoz
                  </span>
                </div>
                <h1 className="text-3xl font-display font-bold mb-2">Join the Community</h1>
                <p className="text-muted-foreground">Sign in to start building, creating, and connecting.</p>
              </div>

              <div className="space-y-3">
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
              </div>

              <div className="mt-6 flex items-center gap-4">
                <div className="h-px flex-1 bg-border" />
                <span className="text-xs text-muted-foreground">or</span>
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
                <span className="text-xs text-muted-foreground">or</span>
                <div className="h-px flex-1 bg-border" />
              </div>

              <button
                data-testid="button-explore-guest"
                onClick={() => loginAsGuest()}
                className="w-full mt-4 py-3 border border-border/50 rounded-xl font-bold text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all cursor-pointer"
              >
                Browse as Guest
              </button>

              <p className="mt-6 text-center text-xs text-muted-foreground">
                By signing in, you agree to the community guidelines.
              </p>
            </motion.div>
          )}

          {step === "profile" && (
            <motion.div key="profile" variants={stepVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.3 }}>
              <div className="mb-8 text-center">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <User className="w-6 h-6 text-primary" />
                </div>
                <h1 className="text-2xl font-display font-bold mb-2" data-testid="text-profile-setup-title">Set Up Your Profile</h1>
                <p className="text-muted-foreground text-sm">Tell us a bit about yourself. You can change these later in Settings.</p>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Display Name</label>
                  <input
                    data-testid="input-display-name"
                    type="text"
                    placeholder="How should we call you?"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full py-3 px-4 rounded-xl bg-muted/30 border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-1.5 block">Handle</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">@</span>
                    <input
                      data-testid="input-handle"
                      type="text"
                      placeholder="yourhandle"
                      value={profileHandle}
                      onChange={(e) => setProfileHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
                      className="w-full py-3 pl-9 pr-4 rounded-xl bg-muted/30 border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Gender</label>
                  <div className="grid grid-cols-2 gap-2">
                    {GENDERS.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        data-testid={`button-gender-${g.id}`}
                        onClick={() => setProfileGender(g.id)}
                        className={cn(
                          "py-2.5 px-4 rounded-xl border text-sm font-medium transition-all cursor-pointer",
                          profileGender === g.id
                            ? "bg-primary text-primary-foreground border-primary"
                            : "border-border/50 text-muted-foreground hover:border-primary/30 hover:text-foreground"
                        )}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">What kind of Builder are you?</label>
                  <div className="grid grid-cols-2 gap-2">
                    {BUILDER_TYPES.map((bt) => (
                      <button
                        key={bt.id}
                        type="button"
                        data-testid={`button-builder-${bt.id}`}
                        onClick={() => setProfileBuilderType(bt.id)}
                        className={cn(
                          "group relative p-3 rounded-xl border text-left transition-all cursor-pointer overflow-hidden",
                          profileBuilderType === bt.id
                            ? `border-2 ${bt.border} bg-gradient-to-br ${bt.color}`
                            : "border-border/50 hover:border-primary/20"
                        )}
                      >
                        <span className="text-lg">{bt.emoji}</span>
                        <div className="text-sm font-medium mt-1">{bt.label}</div>
                        <div className="text-[10px] text-muted-foreground leading-tight mt-0.5">{bt.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                data-testid="button-profile-next"
                onClick={handleProfileNext}
                disabled={saving}
                className="w-full mt-6 py-3 rounded-xl font-bold bg-primary text-primary-foreground hover:bg-primary/90 transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {saving ? "Saving..." : "Next"} <ArrowRight className="w-4 h-4" />
              </button>

              <button
                data-testid="button-skip-profile"
                onClick={() => { setStep("interests"); }}
                className="w-full mt-2 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                Skip for now
              </button>
            </motion.div>
          )}

          {step === "interests" && (
            <motion.div key="interests" variants={stepVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.3 }}>
              <div className="mb-8 text-center">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-6 h-6 text-primary" />
                </div>
                <h1 className="text-2xl font-display font-bold mb-2" data-testid="text-interests-title">Choose Your Interests</h1>
                <p className="text-muted-foreground text-sm">We'll use these to recommend hoods and tailor your feed. Pick as many as you like.</p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {INTERESTS.map((interest) => (
                  <button
                    key={interest.id}
                    type="button"
                    data-testid={`button-interest-${interest.id}`}
                    onClick={() => toggleInterest(interest.id)}
                    className={cn(
                      "py-3 px-4 rounded-xl border text-sm font-medium transition-all cursor-pointer flex items-center gap-2",
                      selectedInterests.includes(interest.id)
                        ? "bg-primary text-primary-foreground border-primary"
                        : "border-border/50 text-muted-foreground hover:border-primary/30 hover:text-foreground"
                    )}
                  >
                    <span className="text-lg">{interest.emoji}</span>
                    <span className="text-left flex-1">{interest.label}</span>
                    {selectedInterests.includes(interest.id) && <Check className="w-4 h-4" />}
                  </button>
                ))}
              </div>

              <div className="flex gap-2 mt-6">
                <button
                  data-testid="button-interests-back"
                  onClick={() => setStep("profile")}
                  className="py-3 px-4 rounded-xl border border-border/50 text-muted-foreground hover:text-foreground transition-all cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  data-testid="button-interests-next"
                  onClick={handleInterestsNext}
                  disabled={saving}
                  className="flex-1 py-3 rounded-xl font-bold bg-primary text-primary-foreground hover:bg-primary/90 transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {saving ? "Saving..." : "Next"} <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <button
                data-testid="button-skip-interests"
                onClick={() => setStep("theme")}
                className="w-full mt-2 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                Skip for now
              </button>
            </motion.div>
          )}

          {step === "theme" && (
            <motion.div key="theme" variants={stepVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.3 }}>
              <div className="mb-8 text-center">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Palette className="w-6 h-6 text-primary" />
                </div>
                <h1 className="text-2xl font-display font-bold mb-2" data-testid="text-theme-title">Choose Your Vibe</h1>
                <p className="text-muted-foreground text-sm">Pick a theme that feels like you. You can change this anytime in Settings.</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    data-testid={`button-theme-${t.id}`}
                    onClick={() => setTheme(t.id)}
                    className={cn(
                      "p-4 rounded-xl border text-left transition-all cursor-pointer",
                      theme === t.id
                        ? "border-primary ring-1 ring-primary/20 bg-primary/5"
                        : "border-border/50 hover:border-primary/30"
                    )}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      {t.colors.map((c, i) => (
                        <div key={i} className="w-5 h-5 rounded-full border border-border/30 shadow-sm" style={{ backgroundColor: c }} />
                      ))}
                    </div>
                    <div className="font-bold text-sm">{t.name}</div>
                    {theme === t.id && (
                      <div className="flex items-center gap-1 mt-1 text-xs text-primary">
                        <Check className="w-3 h-3" /> Active
                      </div>
                    )}
                  </button>
                ))}
              </div>

              <div className="flex gap-2 mt-6">
                <button
                  data-testid="button-theme-back"
                  onClick={() => setStep("interests")}
                  className="py-3 px-4 rounded-xl border border-border/50 text-muted-foreground hover:text-foreground transition-all cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  data-testid="button-finish"
                  onClick={handleFinish}
                  disabled={saving}
                  className="flex-1 py-3 rounded-xl font-bold bg-primary text-primary-foreground hover:bg-primary/90 transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {saving ? "Saving..." : "Let's Go!"} <Sparkles className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {step !== "login" && (
          <div className="flex justify-center gap-2 mt-6">
            {["profile", "interests", "theme"].map((s) => (
              <div key={s} className={cn(
                "w-2 h-2 rounded-full transition-colors",
                s === step ? "bg-primary" : "bg-muted"
              )} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
