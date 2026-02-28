import { Link, useLocation } from "wouter";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Zap, Globe2, LayoutTemplate, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useRef } from "react";
import { Hero3D } from "@/components/hero-3d";

export default function Landing() {
  const { loginAsGuest } = useAuth();
  const [, setLocation] = useLocation();
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const handleExplore = () => {
    loginAsGuest();
  };

  const marqueeText = " // THE CULTURAL OPERATING SYSTEM // SIGNAL OVER NOISE // OWN YOUR DATA // CURATED COMMUNITIES // VIBE TUNER ENABLED";
  
  return (
    <div ref={containerRef} className="relative min-h-screen glass-bg text-white selection:bg-primary/30 font-sans">
      <nav className="fixed top-0 left-0 right-0 z-50 glass-panel rounded-b-[20px] px-4 sm:px-6 py-4 sm:py-6 flex items-center justify-between max-w-[1400px] mx-auto border-t-0 border-x-0">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 sm:w-3 sm:h-3 bg-white rounded-full animate-pulse" />
          <span className="font-display font-bold text-lg sm:text-xl tracking-tight">GAMEWOZ</span>
        </div>
        <div className="flex items-center gap-4 sm:gap-8">
          <button onClick={() => document.getElementById('manifesto')?.scrollIntoView({ behavior: 'smooth' })} className="hidden md:block text-sm font-medium tracking-wide opacity-60 hover:opacity-100 transition-opacity cursor-pointer">MANIFESTO</button>
          <button onClick={() => document.getElementById('neighborhoods')?.scrollIntoView({ behavior: 'smooth' })} className="hidden md:block text-sm font-medium tracking-wide opacity-60 hover:opacity-100 transition-opacity cursor-pointer">THE NEIGHBORHOODS</button>
          <Link href="/onboarding">
            <button className="text-sm font-bold tracking-wide hover:underline decoration-2 underline-offset-4">LOG IN</button>
          </Link>
        </div>
      </nav>

      <main className="relative pt-24 sm:pt-32 pb-12 sm:pb-20 px-4 sm:px-6 max-w-[1400px] mx-auto">
        <Hero3D />
        
        <section className="min-h-[70vh] sm:min-h-[85vh] flex flex-col justify-between mb-16 sm:mb-24 relative z-10 pointer-events-none">
          <div className="space-y-2 pointer-events-auto">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="flex items-center gap-3 text-xs sm:text-sm font-mono opacity-60 mb-6 sm:mb-8"
            >
              <span>[ SYSTEM STATUS: ONLINE ]</span>
              <span className="h-px flex-1 bg-white/20" />
              <span>v0.1.0</span>
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-[12vw] sm:text-7xl md:text-[8vw] leading-[0.85] font-display font-black tracking-tighter uppercase relative z-30"
            >
              FINALLY,<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-neutral-400 to-white">SOCIAL</span> <br />
              FOR <span className="text-primary italic">BUILDERS</span>.
            </motion.h1>
          </div>

          <div className="grid md:grid-cols-12 gap-6 sm:gap-8 items-end pointer-events-auto mt-8 sm:mt-0">
            <div className="md:col-span-5">
              <p className="text-base sm:text-xl md:text-2xl leading-relaxed text-neutral-400 font-light">
                Escape the algorithmic noise. Inhabit curated Digital Neighborhoods governed by creativity, reputation, and good vibes.
              </p>
            </div>
            <div className="md:col-span-7 flex flex-col sm:flex-row sm:justify-end gap-3 sm:gap-4">
               <Link href="/onboarding">
                 <button className="w-full sm:w-auto bg-white text-black px-6 sm:px-8 py-3 sm:py-4 rounded-[20px] font-bold text-base sm:text-lg hover:bg-neutral-200 transition-colors flex items-center justify-center gap-2 cursor-pointer">
                   ENTER SYSTEM <ArrowRight className="w-5 h-5" />
                 </button>
               </Link>
               <button 
                 onClick={handleExplore}
                 className="w-full sm:w-auto glass-card border border-white/20 px-6 sm:px-8 py-3 sm:py-4 rounded-[20px] font-bold text-base sm:text-lg hover:bg-white/10 transition-colors cursor-pointer"
               >
                 EXPLORE GUEST
               </button>
            </div>
          </div>
        </section>

        <div className="border-y border-white/10 py-4 sm:py-6 mb-16 sm:mb-32 overflow-hidden glass-panel rounded-[20px] mx-4 sm:mx-6">
          <motion.div 
            animate={{ x: [0, -1000] }}
            transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
            className="whitespace-nowrap font-display text-2xl sm:text-4xl font-bold opacity-50"
          >
            {marqueeText.repeat(10)}
          </motion.div>
        </div>

        <section id="manifesto" className="mb-20 sm:mb-40 pt-10 sm:pt-20">
          <div className="flex items-end justify-between mb-8 sm:mb-16 border-b border-white/20 pb-4">
             <h2 className="text-2xl sm:text-4xl font-display font-bold uppercase">The Protocol</h2>
             <span className="font-mono text-xs sm:text-sm opacity-60 hidden sm:inline">CORE_MECHANICS</span>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
            {[
              { id: "01", title: "Sovereignty", desc: "Own your identity across the network. No platform lock-in. Your reputation travels with you." },
              { id: "02", title: "Curation", desc: "Signal over noise. Human moderation amplified by Vibe Tuner AI to keep discussions high-context." },
              { id: "03", title: "Value", desc: "Proof of Value consensus. Earn WozBucks for contributions, not just engagement baiting." }
            ].map((item) => (
              <div key={item.id} className="group glass-card p-6 rounded-[20px] hover:border-white transition-colors duration-500">
                <span className="text-xs font-mono opacity-40 mb-4 block group-hover:text-primary transition-colors">/{item.id}</span>
                <h3 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 font-display uppercase group-hover:translate-x-2 transition-transform duration-300">{item.title}</h3>
                <p className="text-neutral-400 leading-relaxed text-sm sm:text-base group-hover:text-white transition-colors">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section id="neighborhoods" className="mb-20 sm:mb-40 pt-10 sm:pt-20">
          <div className="flex items-end justify-between mb-8 sm:mb-16 border-b border-white/20 pb-4">
             <h2 className="text-2xl sm:text-4xl font-display font-bold uppercase">Join the Network</h2>
             <span className="font-mono text-xs sm:text-sm opacity-60 hidden sm:inline">NEIGHBORHOODS</span>
          </div>

          <div className="space-y-0">
            {[
              { name: "Create Your Hood", desc: "Start your own community and invite builders who share your passion." },
              { name: "Earn WozBucks", desc: "Post, like, complete bounties — every action earns you credits." },
              { name: "Build Together", desc: "Collaborate in neighborhoods, share projects, and level up." },
            ].map((item, i) => (
              <div key={i} className="group glass-card py-6 sm:py-8 px-6 rounded-[20px] flex flex-col md:flex-row md:items-center justify-between hover:bg-white/5 transition-colors mb-4">
                 <div className="mb-2 md:mb-0">
                   <div className="flex items-center gap-3 mb-1">
                     <span className="text-xs font-mono opacity-40">/{String(i+1).padStart(2, '0')}</span>
                     <h3 className="text-xl sm:text-3xl font-display font-bold">{item.name}</h3>
                   </div>
                   <p className="text-neutral-500 text-sm sm:text-base">{item.desc}</p>
                 </div>
              </div>
            ))}
          </div>
        </section>

        <section className="min-h-[40vh] sm:min-h-[50vh] flex flex-col items-center justify-center text-center glass-card rounded-[20px] py-12 sm:py-16 px-6">
          <p className="font-mono text-xs sm:text-sm opacity-60 mb-6 sm:mb-8">READY TO INITIALIZE?</p>
          <Link href="/onboarding">
            <h2 className="text-[15vw] sm:text-[12vw] leading-none font-display font-black tracking-tighter hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-primary hover:to-white transition-all cursor-pointer">
              LET'S BUILD
            </h2>
          </Link>
          <div className="mt-8 sm:mt-12 flex items-center gap-4 sm:gap-8">
             <div className="flex -space-x-3 sm:-space-x-4">
               {[1,2,3,4].map(i => (
                 <div key={i} className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 border-white/30 glass-card flex items-center justify-center text-xs font-bold">
                    U{i}
                 </div>
               ))}
             </div>
             <p className="text-sm sm:text-lg">Join <span className="font-bold">42,893</span> others inside.</p>
          </div>
        </section>

      </main>
    </div>
  );
}
