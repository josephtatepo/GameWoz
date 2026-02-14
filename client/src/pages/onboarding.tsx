import { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Check, Sparkles, User, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";

const INTERESTS = [
  { id: "systems", label: "Systems Engineering", emoji: "🔌" },
  { id: "voxel", label: "Voxel Architects", emoji: "🏗️" },
  { id: "logic", label: "Logic Gates", emoji: "💾" },
  { id: "pixel", label: "Pixel Art", emoji: "👾" },
  { id: "shader", label: "Shader Dev", emoji: "💻" },
  { id: "cozy", label: "Cozy UI", emoji: "☕" },
];

export default function Onboarding() {
  const { register, login } = useAuth();
  const [step, setStep] = useState(1);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [handle, setHandle] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isLogin, setIsLogin] = useState(false);
  const [handleAvailable, setHandleAvailable] = useState<boolean | null>(null);

  const toggleInterest = (id: string) => {
    if (selectedInterests.includes(id)) {
      setSelectedInterests(prev => prev.filter(i => i !== id));
    } else {
      if (selectedInterests.length < 3) {
        setSelectedInterests(prev => [...prev, id]);
      }
    }
  };

  const checkUsername = async (username: string) => {
    if (username.length < 3) {
      setHandleAvailable(null);
      return;
    }
    try {
      const res = await fetch(`/api/auth/check-username/${username}`);
      const data = await res.json();
      setHandleAvailable(data.available);
    } catch {
      setHandleAvailable(null);
    }
  };

  const handleNext = () => {
    setError("");
    setStep(prev => prev + 1);
  };

  const handleComplete = async () => {
    setLoading(true);
    setError("");
    try {
      if (isLogin) {
        await login(handle, password);
      } else {
        const finalInterests = selectedInterests.length > 0 ? selectedInterests : ["systems"];
        await register(handle, password, handle, finalInterests);
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong");
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    setLoading(true);
    setError("");
    try {
      await login(handle, password);
    } catch (err: any) {
      setError(err.message || "Invalid credentials");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
       <div className="absolute inset-0 z-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay pointer-events-none" />
      
      <div className="w-full max-w-md relative z-10">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <span className="text-xs font-bold tracking-widest text-muted-foreground">
              {isLogin ? "System Login" : "System Handshake"}
            </span>
          </div>
          {!isLogin && (
            <div className="h-1 w-full bg-muted rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-primary"
                initial={{ width: "0%" }}
                animate={{ width: step === 1 ? "33%" : step === 2 ? "66%" : "100%" }}
              />
            </div>
          )}
        </div>

        {error && (
          <div className="mb-4 p-3 border border-red-500/30 bg-red-500/10 text-red-400 text-sm font-mono rounded-lg">
            {error}
          </div>
        )}

        <AnimatePresence mode="wait">
          {isLogin ? (
            <motion.div
              key="login"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="text-center">
                <h1 className="text-3xl font-display font-bold mb-2">System Login</h1>
                <p className="text-muted-foreground">Enter your credentials to reconnect.</p>
              </div>

              <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm space-y-4">
                <div>
                  <label className="text-xs font-bold tracking-wider text-muted-foreground mb-2 block">Handle</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">@</span>
                    <input
                      data-testid="input-login-handle"
                      type="text"
                      value={handle}
                      onChange={(e) => setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
                      className="w-full bg-background border border-border rounded-xl py-3 pl-8 pr-4 font-mono text-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50"
                      placeholder="username"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold tracking-wider text-muted-foreground mb-2 block">Password</label>
                  <input
                    data-testid="input-login-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-background border border-border rounded-xl py-3 px-4 font-mono text-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <button
                data-testid="button-login"
                onClick={handleLogin}
                disabled={handle.length < 3 || password.length < 4 || loading}
                className="w-full py-4 bg-primary disabled:opacity-50 text-primary-foreground rounded-xl font-bold shadow-lg flex items-center justify-center gap-2 hover:-translate-y-1 transition-all"
              >
                {loading ? "Connecting..." : "Login"} <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => { setIsLogin(false); setError(""); }}
                className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                New user? Create account
              </button>
            </motion.div>
          ) : (
            <>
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
                        data-testid={`button-interest-${interest.id}`}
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
                    data-testid="button-continue-interests"
                    onClick={handleNext}
                    disabled={selectedInterests.length === 0}
                    className="w-full py-4 bg-primary disabled:opacity-50 text-primary-foreground rounded-xl font-bold shadow-lg flex items-center justify-center gap-2 hover:-translate-y-1 transition-all"
                  >
                    Continue <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => { setIsLogin(true); setError(""); }}
                    className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Already have an account? Log in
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
                    <p className="text-muted-foreground">Choose your handle and set a password.</p>
                  </div>

                  <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm space-y-4">
                    <div>
                      <label className="text-xs font-bold tracking-wider text-muted-foreground mb-2 block">Handle</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">@</span>
                        <input
                          data-testid="input-register-handle"
                          type="text"
                          value={handle}
                          onChange={(e) => {
                            const val = e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "");
                            setHandle(val);
                            checkUsername(val);
                          }}
                          className="w-full bg-background border border-border rounded-xl py-3 pl-8 pr-4 font-mono text-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50"
                          placeholder="username"
                          autoFocus
                        />
                      </div>
                      {handle.length >= 3 && handleAvailable !== null && (
                        <div className={cn("mt-2 flex items-center gap-2 text-xs font-bold", handleAvailable ? "text-green-500" : "text-red-500")}>
                          {handleAvailable ? (
                            <><Check className="w-3 h-3" /> Available</>
                          ) : (
                            "Username taken"
                          )}
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="text-xs font-bold tracking-wider text-muted-foreground mb-2 block">Password</label>
                      <input
                        data-testid="input-register-password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-background border border-border rounded-xl py-3 px-4 font-mono text-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50"
                        placeholder="Min 4 characters"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3">
                     <button
                      onClick={() => setStep(1)}
                      className="px-6 py-4 border border-border rounded-xl font-bold hover:bg-muted transition-colors"
                    >
                      Back
                    </button>
                    <button
                      data-testid="button-claim-handle"
                      onClick={handleNext}
                      disabled={handle.length < 3 || password.length < 4 || handleAvailable === false}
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
                    data-testid="button-enter-gamewoz"
                    onClick={handleComplete}
                    disabled={loading}
                    className="w-full py-4 bg-primary text-primary-foreground rounded-xl font-bold shadow-lg flex items-center justify-center gap-2 hover:-translate-y-1 transition-all"
                  >
                    {loading ? "Initializing..." : "Enter GameWoz"}
                    {!loading && <ArrowRight className="w-4 h-4" />}
                  </button>
                </motion.div>
              )}
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
