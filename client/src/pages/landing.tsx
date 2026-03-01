import { Link, useLocation } from "wouter";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Zap, Globe2, LayoutTemplate, CheckCircle2, Palette, Check } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useRef, useState } from "react";
import { Hero3D } from "@/components/hero-3d";
import { useTheme, BaseTheme } from "@/components/theme-provider";
import { cn } from "@/lib/utils";

const LANDING_THEMES = [
  { id: "default" as BaseTheme, name: "Default", colors: ["#0a0a0a", "#ffffff"] },
  { id: "creamy" as BaseTheme, name: "Creamy", colors: ["#F7F2E8", "#C08457"] },
  { id: "dracula" as BaseTheme, name: "Dracula", colors: ["#282a36", "#bd93f9"] },
  { id: "nord" as BaseTheme, name: "Nord", colors: ["#2e3440", "#88c0d0"] },
  { id: "afro" as BaseTheme, name: "AfroKaviar", colors: ["#050505", "#D4AF37"] },
  { id: "cyber" as BaseTheme, name: "Cyberpunk", colors: ["#FCEE0A", "#000000"] },
];

export default function Landing() {
  const { loginAsGuest } = useAuth();
  const [, setLocation] = useLocation();
  const { theme, setTheme } = useTheme();
  const [showThemes, setShowThemes] = useState(false);
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const handleExplore = () => {
    loginAsGuest();
  };

  const marqueeText = " ✦ Create ✦ Share ✦ Collaborate ✦ Build ✦ Inspire ✦ Connect ✦ Explore ✦ Grow";
  
  return (
    <div ref={containerRef} className="relative min-h-screen bg-background text-foreground selection:bg-primary/30 font-sans">
      <nav className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 py-4 sm:py-6 flex items-center justify-between max-w-[1400px] mx-auto">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 sm:w-3 sm:h-3 bg-primary rounded-full animate-pulse" />
          <span className="font-display font-bold text-lg sm:text-xl tracking-tight">GameWoz</span>
        </div>
        <div className="flex items-center gap-3 sm:gap-6">
          <button onClick={() => document.getElementById('manifesto')?.scrollIntoView({ behavior: 'smooth' })} className="hidden md:block text-sm font-medium opacity-60 hover:opacity-100 transition-opacity cursor-pointer" data-testid="link-about">About</button>
          <button onClick={() => document.getElementById('neighborhoods')?.scrollIntoView({ behavior: 'smooth' })} className="hidden md:block text-sm font-medium opacity-60 hover:opacity-100 transition-opacity cursor-pointer" data-testid="link-hoods">Hoods</button>
          <div className="relative">
            <button 
              onClick={() => setShowThemes(!showThemes)}
              className="p-2 rounded-xl transition-all duration-200 hover:bg-primary/10 active:scale-95 group"
              title="Switch Theme"
              data-testid="button-theme-toggle"
            >
              <Palette className="w-5 h-5 opacity-60 group-hover:opacity-100" />
            </button>
            {showThemes && (
              <motion.div 
                initial={{ opacity: 0, y: -8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="absolute right-0 top-12 bg-card border border-border rounded-xl p-3 shadow-2xl z-50 min-w-[180px]"
              >
                <p className="text-xs text-muted-foreground mb-2 px-1">Choose a vibe</p>
                {LANDING_THEMES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => { setTheme(t.id); setShowThemes(false); }}
                    className={cn(
                      "flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm transition-colors text-left",
                      theme === t.id ? "bg-primary/10 font-medium" : "hover:bg-muted"
                    )}
                    data-testid={`button-theme-${t.id}`}
                  >
                    <div className="flex gap-1">
                      {t.colors.map((c, i) => (
                        <div key={i} className="w-3.5 h-3.5 rounded-full border border-border/40" style={{ backgroundColor: c }} />
                      ))}
                    </div>
                    <span className="flex-1">{t.name}</span>
                    {theme === t.id && <Check className="w-3.5 h-3.5 text-primary" />}
                  </button>
                ))}
              </motion.div>
            )}
          </div>
          <Link href="/onboarding">
            <button className="text-sm font-bold hover:underline decoration-2 underline-offset-4" data-testid="link-login">Log In</button>
          </Link>
        </div>
      </nav>

      {showThemes && <div className="fixed inset-0 z-40" onClick={() => setShowThemes(false)} />}

      <main className="relative pt-24 sm:pt-32 pb-12 sm:pb-20 px-4 sm:px-6 max-w-[1400px] mx-auto">
        <Hero3D />
        
        <section className="min-h-[70vh] sm:min-h-[85vh] flex flex-col justify-between mb-16 sm:mb-24 relative z-10 pointer-events-none">
          <div className="space-y-2 pointer-events-auto">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="flex items-center gap-3 text-xs sm:text-sm opacity-50 mb-6 sm:mb-8"
            >
              <span>Welcome to GameWoz</span>
              <span className="h-px flex-1 bg-foreground/10" />
              <span>v0.1.0</span>
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-[12vw] sm:text-7xl md:text-[8vw] leading-[0.85] font-display font-black tracking-tight relative z-30"
              data-testid="text-hero-title"
            >
              Finally,<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary/60 to-primary">Social</span> <br />
              for <span className="text-primary italic">Builders</span>.
            </motion.h1>
          </div>

          <div className="grid md:grid-cols-12 gap-6 sm:gap-8 items-end pointer-events-auto mt-8 sm:mt-0">
            <div className="md:col-span-5">
              <p className="text-base sm:text-xl md:text-2xl leading-relaxed text-muted-foreground font-light">
                A creative space for makers, artists, and dreamers. Build communities, share your work, and connect with people who get it.
              </p>
            </div>
            <div className="md:col-span-7 flex flex-col sm:flex-row sm:justify-end gap-3 sm:gap-4">
               <Link href="/onboarding">
                 <button data-testid="button-get-started" className="w-full sm:w-auto bg-primary text-primary-foreground px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg hover:opacity-90 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg">
                   Get Started <ArrowRight className="w-5 h-5" />
                 </button>
               </Link>
               <button 
                 onClick={handleExplore}
                 data-testid="button-browse-guest"
                 className="w-full sm:w-auto border border-border px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg hover:bg-muted transition-colors cursor-pointer"
               >
                 Browse as Guest
               </button>
            </div>
          </div>
        </section>

        <div className="border-y border-border/50 py-4 sm:py-6 mb-16 sm:mb-32 overflow-hidden bg-muted/30 -mx-4 sm:-mx-6 rounded-2xl">
          <motion.div 
            animate={{ x: [0, -1000] }}
            transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
            className="whitespace-nowrap font-display text-2xl sm:text-4xl font-bold text-primary/20"
          >
            {marqueeText.repeat(10)}
          </motion.div>
        </div>

        <section id="manifesto" className="mb-20 sm:mb-40 pt-10 sm:pt-20">
          <div className="mb-8 sm:mb-12">
            <span className="text-xs font-medium text-primary/60 tracking-wide mb-2 block">How it works</span>
            <h2 className="text-2xl sm:text-4xl font-display font-bold" data-testid="text-protocol-title">Built for Creators</h2>
            <p className="text-muted-foreground mt-2 max-w-lg">Whether you code, draw, design, build, or dream — this is your space.</p>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-5 sm:gap-6">
            {[
              { id: "01", title: "Your Identity", desc: "Own your profile and reputation across every community. No algorithms deciding who sees your work.", color: "from-violet-500/20 to-fuchsia-500/10" },
              { id: "02", title: "Quality Over Noise", desc: "AI-assisted moderation keeps conversations meaningful. Real discussions, not engagement bait.", color: "from-sky-500/20 to-cyan-500/10" },
              { id: "03", title: "Earn as You Create", desc: "Every post, like, and completed bounty earns you WozBucks. Your creativity has real value here.", color: "from-amber-500/20 to-orange-500/10" }
            ].map((item) => (
              <div key={item.id} className={cn("group relative rounded-2xl border border-border/50 p-6 hover:border-primary/30 transition-all duration-300 overflow-hidden")} data-testid={`card-protocol-${item.id}`}>
                <div className={cn("absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-500", item.color)} />
                <div className="relative">
                  <span className="text-xs font-medium text-primary/50 mb-4 block">/{item.id}</span>
                  <h3 className="text-xl sm:text-2xl font-bold mb-3 font-display">{item.title}</h3>
                  <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="neighborhoods" className="mb-20 sm:mb-40 pt-10 sm:pt-20">
          <div className="mb-8 sm:mb-12">
            <span className="text-xs font-medium text-primary/60 tracking-wide mb-2 block">Get involved</span>
            <h2 className="text-2xl sm:text-4xl font-display font-bold" data-testid="text-hoods-title">Join Your People</h2>
            <p className="text-muted-foreground mt-2 max-w-lg">Find your crew, build your hood, and grow together.</p>
          </div>

          <div className="grid sm:grid-cols-3 gap-5 sm:gap-6">
            {[
              { name: "Start a Hood", desc: "Create a community around your passion — art, code, music, games, anything.", emoji: "🏠", color: "from-emerald-500/20 to-teal-500/10" },
              { name: "Earn WozBucks", desc: "Post, like, complete bounties — every action earns you credits you can spend.", emoji: "✨", color: "from-amber-500/20 to-yellow-500/10" },
              { name: "Create Together", desc: "Collaborate in neighborhoods, share projects, get feedback, and level up.", emoji: "🎨", color: "from-pink-500/20 to-rose-500/10" },
            ].map((item, i) => (
              <div key={i} className={cn("group relative rounded-2xl border border-border/50 p-6 hover:border-primary/30 transition-all duration-300 overflow-hidden")} data-testid={`card-hood-${i}`}>
                <div className={cn("absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-500", item.color)} />
                <div className="relative">
                  <span className="text-3xl mb-4 block">{item.emoji}</span>
                  <h3 className="text-xl sm:text-2xl font-display font-bold mb-2">{item.name}</h3>
                  <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-20 sm:mb-40">
          <div className="mb-8 sm:mb-12 text-center">
            <span className="text-xs font-medium text-primary/60 tracking-wide mb-2 block">For everyone</span>
            <h2 className="text-2xl sm:text-4xl font-display font-bold" data-testid="text-for-everyone">Made for Every Kind of Builder</h2>
            <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
              Pick a theme that fits your vibe, join a hood that matches your style, and start creating.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { emoji: "🎨", title: "Artists", desc: "Post works-in-progress and finished pieces. Create hoods for critique and collaboration. Claim bounties for album covers, character designs, and UI art.", color: "from-rose-500/20 to-pink-500/10", border: "hover:border-rose-500/30" },
              { emoji: "💻", title: "Developers", desc: "Share projects and dev logs. Create hoods for open source and frontend wizardry. Post bounties for code reviews, bug fixes, and feature builds.", color: "from-sky-500/20 to-blue-500/10", border: "hover:border-sky-500/30" },
              { emoji: "🎵", title: "Musicians", desc: "Post tracks and production breakdowns. Create hoods for beat makers and songwriters. Claim bounties for original music, scoring, and sound design.", color: "from-violet-500/20 to-purple-500/10", border: "hover:border-violet-500/30" },
              { emoji: "📷", title: "Photographers", desc: "Use your profile as a visual portfolio. Create hoods for street photography or landscapes. Claim bounties for product shots, portraits, and events.", color: "from-amber-500/20 to-yellow-500/10", border: "hover:border-amber-500/30" },
              { emoji: "✍️", title: "Writers", desc: "Post fiction, essays, poetry, or worldbuilding lore. Create hoods for microfiction or game lore. Claim bounties for dialogue, narrative design, and copywriting.", color: "from-emerald-500/20 to-green-500/10", border: "hover:border-emerald-500/30" },
              { emoji: "🎮", title: "Game Devs", desc: "Post devlogs, screenshots, and gameplay clips. Your hoods become mini-studios. Post bounties for pixel art, music, sound effects, writing, and QA testing.", color: "from-cyan-500/20 to-teal-500/10", border: "hover:border-cyan-500/30" },
              { emoji: "🏗️", title: "Architects", desc: "Post renders, floor plans, and concept sketches. Create hoods for sustainable design or tiny homes. Claim bounties for 3D modeling and environment design.", color: "from-orange-500/20 to-amber-500/10", border: "hover:border-orange-500/30" },
              { emoji: "🎭", title: "Creators", desc: "The multi-disciplinary wildcard. Join multiple hoods, post varied content, and be the connective tissue between communities. You make the platform alive.", color: "from-fuchsia-500/20 to-pink-500/10", border: "hover:border-fuchsia-500/30" },
            ].map((item, i) => (
              <div key={i} className={cn("group relative rounded-2xl border border-border/50 p-5 transition-all duration-300 overflow-hidden", item.border)} data-testid={`card-builder-${i}`}>
                <div className={cn("absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-500", item.color)} />
                <div className="relative">
                  <span className="text-2xl mb-3 block">{item.emoji}</span>
                  <h3 className="text-lg font-bold font-display mb-2">{item.title}</h3>
                  <p className="text-muted-foreground text-xs leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="min-h-[40vh] sm:min-h-[50vh] flex flex-col items-center justify-center text-center py-12 sm:py-0">
          <p className="text-sm text-muted-foreground mb-6 sm:mb-8">Ready to find your people?</p>
          <Link href="/onboarding">
            <h2 className="text-[13vw] sm:text-[10vw] leading-none font-display font-black tracking-tight hover:text-primary transition-colors cursor-pointer" data-testid="text-cta-build">
              Let's Build
            </h2>
          </Link>
          <div className="mt-8 sm:mt-12 flex items-center gap-4 sm:gap-8">
             <div className="flex -space-x-3 sm:-space-x-4">
               {["🎨", "💻", "🎵", "✨"].map((emoji, i) => (
                 <div key={i} className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 border-background bg-muted flex items-center justify-center text-lg">
                    {emoji}
                 </div>
               ))}
             </div>
             <p className="text-sm sm:text-lg text-muted-foreground">Join builders of every kind.</p>
          </div>
        </section>

      </main>
    </div>
  );
}
