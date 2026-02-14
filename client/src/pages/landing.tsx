import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, Hexagon, Zap, Shield, Globe2, LayoutTemplate } from "lucide-react";
import { useAuth } from "@/lib/auth";

export default function Landing() {
  const { login } = useAuth();
  const [, setLocation] = useLocation();

  const handleExplore = () => {
    login(true); // Login as guest
    setLocation("/");
  };

  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden relative selection:bg-primary/30">
      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-background to-background opacity-70" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay" />
        
        {/* Floating Shapes */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-purple-500/30 rounded-full blur-[100px] animate-pulse delay-1000" />
        <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-[120px] animate-pulse delay-500" />
      </div>

      {/* Navigation */}
      <nav className="relative z-50 flex items-center justify-between px-6 py-6 max-w-7xl mx-auto backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center border border-primary/30 backdrop-blur-md">
            <Hexagon className="w-6 h-6 text-primary fill-primary/20" />
          </div>
          <span className="text-2xl font-bold font-display tracking-tight">GameWoz</span>
        </div>
        <div className="flex items-center gap-6">
          <Link href="/about">
            <span className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors hidden sm:block cursor-pointer">Manifesto</span>
          </Link>
          <Link href="/onboarding">
            <button className="px-5 py-2.5 bg-foreground text-background rounded-full font-bold text-sm hover:opacity-90 transition-opacity">
              Log In
            </button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 flex flex-col items-center justify-center min-h-[85vh] px-4 text-center max-w-5xl mx-auto">
        
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="mb-8 relative"
        >
          <div className="absolute -inset-4 bg-gradient-to-r from-primary to-purple-500 opacity-30 blur-2xl rounded-full" />
          <span className="relative px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-sm font-medium text-primary-foreground/80 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            System Online v2.0
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="text-6xl sm:text-8xl md:text-9xl font-display font-bold tracking-tighter leading-[0.9] mb-8"
        >
          The Cultural <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-br from-white via-white/80 to-white/40 drop-shadow-2xl">
            Operating System
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="text-xl md:text-2xl text-muted-foreground max-w-2xl mb-12 leading-relaxed"
        >
          Escape the algorithmic noise. Inhabit curated Digital Neighborhoods governed by creativity, reputation, and good vibes.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto"
        >
          <Link href="/onboarding">
            <button className="w-full sm:w-auto px-8 py-4 bg-primary text-primary-foreground rounded-2xl font-bold text-lg shadow-[0_0_40px_-10px_rgba(var(--primary),0.5)] hover:shadow-[0_0_60px_-10px_rgba(var(--primary),0.6)] hover:scale-105 transition-all flex items-center justify-center gap-2 group">
              Enter System
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </Link>
          <button 
            onClick={handleExplore}
            className="w-full sm:w-auto px-8 py-4 bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl font-bold text-lg hover:bg-white/10 transition-colors"
          >
            Explore Guest Mode
          </button>
        </motion.div>

        {/* Floating UI Cards Preview */}
        <motion.div
          initial={{ opacity: 0, y: 100, rotateX: 20 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
          className="mt-24 w-full max-w-4xl relative perspective-1000 hidden md:block"
        >
          <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent z-20 h-full bottom-0" />
          
          <div className="grid grid-cols-3 gap-4 transform rotate-x-12 scale-90 opacity-80 hover:opacity-100 hover:scale-100 hover:rotate-x-0 transition-all duration-700">
            {/* Card 1 */}
            <div className="bg-card/40 backdrop-blur-xl border border-white/10 p-6 rounded-3xl h-64 flex flex-col justify-between shadow-2xl">
              <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center">
                <Globe2 className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold mb-1">Spatial Navigation</h3>
                <p className="text-xs text-muted-foreground">Explore neighborhoods on an interactive world map.</p>
              </div>
            </div>
            
            {/* Card 2 (Center Highlight) */}
            <div className="bg-card/60 backdrop-blur-2xl border border-primary/20 p-6 rounded-3xl h-64 -mt-12 flex flex-col justify-between shadow-[0_0_50px_-10px_rgba(var(--primary),0.3)] relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                <LayoutTemplate className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-bold mb-1">Curated Feeds</h3>
                <p className="text-xs text-muted-foreground">No doomscrolling. Just high-signal community content.</p>
              </div>
            </div>

            {/* Card 3 */}
            <div className="bg-card/40 backdrop-blur-xl border border-white/10 p-6 rounded-3xl h-64 flex flex-col justify-between shadow-2xl">
              <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center">
                <Zap className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold mb-1">Value Economy</h3>
                <p className="text-xs text-muted-foreground">Earn WozBucks. Mint spaces. Own your digital identity.</p>
              </div>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
