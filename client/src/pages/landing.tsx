import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, Zap, Shield, Users } from "lucide-react";
import { useAuth } from "@/lib/auth";

export default function Landing() {
  const { login } = useAuth();
  const [, setLocation] = useLocation();

  const handleExplore = () => {
    login(true); // Login as guest
    setLocation("/");
  };

  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden relative selection:bg-primary/20">
      {/* Background Elements */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] opacity-50" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-secondary/20 rounded-full blur-[120px] opacity-50" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay" />
      </div>

      <nav className="relative z-10 flex items-center justify-between px-6 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <h1 
            className="text-2xl font-bold tracking-tight font-logo glass-text"
            data-text="GameWoz"
          >
            GameWoz
          </h1>
        </div>
        <Link href="/onboarding">
          <span className="font-bold text-sm hover:text-primary transition-colors cursor-pointer">Log In</span>
        </Link>
      </nav>

      <main className="relative z-10 flex flex-col items-center justify-center min-h-[80vh] px-4 text-center max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="mb-6 inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/20 bg-primary/5 text-primary text-xs font-bold tracking-wider"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
          </span>
          Genesis Epoch Live
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
          className="text-5xl md:text-7xl lg:text-8xl font-display font-bold tracking-tighter leading-[0.9] mb-8"
        >
          The Cultural <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-orange-400">
            Operating System
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
          className="text-xl md:text-2xl text-muted-foreground max-w-2xl mb-12 leading-relaxed"
        >
          Escape the algorithmic noise. Join curated Digital Neighborhoods governed by creativity, not rage-bait.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
          className="flex flex-col sm:flex-row items-center gap-4"
        >
          <Link href="/onboarding">
            <span className="px-8 py-4 bg-primary text-primary-foreground rounded-xl font-bold text-lg shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all flex items-center gap-2 group cursor-pointer">
              Enter the System
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </span>
          </Link>
          <button 
            onClick={handleExplore}
            className="px-8 py-4 bg-background border border-border rounded-xl font-bold text-lg hover:bg-muted transition-colors"
          >
            Explore as Guest
          </button>
        </motion.div>
      </main>

      {/* Feature Grid */}
      <div className="relative z-10 bg-background/50 backdrop-blur-sm border-t border-border py-24">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-3 gap-12">
          <div className="space-y-4">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-display font-bold">Digital Neighborhoods</h3>
            <p className="text-muted-foreground">
              Sovereign micro-communities. No global feed, just high-context spaces for specific interests.
            </p>
          </div>
          <div className="space-y-4">
            <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-500">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-display font-bold">Cozy by Design</h3>
            <p className="text-muted-foreground">
              Strict "Vibe Tuner" AI moderation ensures discussions remain constructive and chill.
            </p>
          </div>
          <div className="space-y-4">
            <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center text-green-500">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-display font-bold">Woz-Economy</h3>
            <p className="text-muted-foreground">
              Earn WozBucks by contributing value. Spend them to mint new spaces. Quality over quantity.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
