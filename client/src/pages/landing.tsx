import { Link, useLocation } from "wouter";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Zap, Globe2, LayoutTemplate, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useRef } from "react";
import { Hero3D } from "@/components/hero-3d";

export default function Landing() {
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const handleExplore = () => {
    login(true); // Login as guest
    setLocation("/");
  };

  const marqueeText = " // THE CULTURAL OPERATING SYSTEM // SIGNAL OVER NOISE // OWN YOUR DATA // CURATED COMMUNITIES // VIBE TUNER ENABLED";
  
  return (
    <div ref={containerRef} className="relative min-h-screen bg-black text-white selection:bg-primary/30 font-sans">
      {/* Sticky Header */}
      <nav className="fixed top-0 left-0 right-0 z-50 mix-blend-difference px-6 py-6 flex items-center justify-between max-w-[1400px] mx-auto">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 bg-white rounded-full animate-pulse" />
          <span className="font-display font-bold text-xl tracking-tight">GAMEWOZ</span>
        </div>
        <div className="flex items-center gap-8">
          <button onClick={() => document.getElementById('manifesto')?.scrollIntoView({ behavior: 'smooth' })} className="hidden md:block text-sm font-medium tracking-wide opacity-60 hover:opacity-100 transition-opacity cursor-pointer">MANIFESTO</button>
          <button onClick={() => document.getElementById('neighborhoods')?.scrollIntoView({ behavior: 'smooth' })} className="hidden md:block text-sm font-medium tracking-wide opacity-60 hover:opacity-100 transition-opacity cursor-pointer">THE NEIGHBORHOODS</button>
          <Link href="/onboarding">
            <button className="text-sm font-bold tracking-wide hover:underline decoration-2 underline-offset-4">LOG IN</button>
          </Link>
        </div>
      </nav>

      <main className="relative pt-32 pb-20 px-6 max-w-[1400px] mx-auto">
        <Hero3D />
        
        {/* Hero Section */}
        <section className="min-h-[85vh] flex flex-col justify-between mb-24 relative z-10 pointer-events-none">
          <div className="space-y-2 pointer-events-auto">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="flex items-center gap-3 text-sm font-mono opacity-60 mb-8"
            >
              <span>[ SYSTEM STATUS: ONLINE ]</span>
              <span className="h-px flex-1 bg-white/20" />
              <span>v2.0.4</span>
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-7xl md:text-[8vw] leading-[0.85] font-display font-black tracking-tighter uppercase relative z-30"
            >
              FINALLY,<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-neutral-400 to-white">SOCIAL</span> <br />
              FOR <span className="text-primary italic">BUILDERS</span>.
            </motion.h1>
          </div>

          <div className="grid md:grid-cols-12 gap-8 items-end pointer-events-auto">
            <div className="md:col-span-5">
              <p className="text-xl md:text-2xl leading-relaxed text-neutral-400 font-light">
                Escape the algorithmic noise. Inhabit curated Digital Neighborhoods governed by creativity, reputation, and good vibes.
              </p>
            </div>
            <div className="md:col-span-7 flex justify-end gap-4">
               <Link href="/onboarding">
                 <button className="bg-white text-black px-8 py-4 rounded-none font-bold text-lg hover:bg-neutral-200 transition-colors flex items-center gap-2 cursor-pointer">
                   ENTER SYSTEM <ArrowRight className="w-5 h-5" />
                 </button>
               </Link>
               <button 
                 onClick={handleExplore}
                 className="border border-white/20 px-8 py-4 rounded-none font-bold text-lg hover:bg-white/10 transition-colors cursor-pointer"
               >
                 EXPLORE GUEST
               </button>
            </div>
          </div>
        </section>

        {/* Marquee */}
        <div className="border-y border-white/10 py-6 mb-32 overflow-hidden bg-white/5 -mx-6">
          <motion.div 
            animate={{ x: [0, -1000] }}
            transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
            className="whitespace-nowrap font-display text-4xl font-bold opacity-50"
          >
            {marqueeText.repeat(10)}
          </motion.div>
        </div>

        {/* The Method (01, 02, 03) */}
        <section id="manifesto" className="mb-40 pt-20">
          <div className="flex items-end justify-between mb-16 border-b border-white/20 pb-4">
             <h2 className="text-4xl font-display font-bold uppercase">The Protocol</h2>
             <span className="font-mono text-sm opacity-60">CORE_MECHANICS</span>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { id: "01", title: "Sovereignty", desc: "Own your identity across the network. No platform lock-in. Your reputation travels with you." },
              { id: "02", title: "Curation", desc: "Signal over noise. Human moderation amplified by Vibe Tuner AI to keep discussions high-context." },
              { id: "03", title: "Value", desc: "Proof of Value consensus. Earn WozBucks for contributions, not just engagement baiting." }
            ].map((item) => (
              <div key={item.id} className="group border-t border-white/10 pt-6 hover:border-white transition-colors duration-500">
                <span className="text-xs font-mono opacity-40 mb-4 block group-hover:text-primary transition-colors">/{item.id}</span>
                <h3 className="text-2xl font-bold mb-4 font-display uppercase group-hover:translate-x-2 transition-transform duration-300">{item.title}</h3>
                <p className="text-neutral-400 leading-relaxed group-hover:text-white transition-colors">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Neighborhoods List */}
        <section id="neighborhoods" className="mb-40 pt-20">
          <div className="flex items-end justify-between mb-16 border-b border-white/20 pb-4">
             <h2 className="text-4xl font-display font-bold uppercase">Neighborhoods</h2>
             <span className="font-mono text-sm opacity-60">ACTIVE_NODES</span>
          </div>

          <div className="space-y-0">
            {[
              { name: "Pixel Art", status: "OPEN", count: "12.4k", desc: "Low-res masterpieces" },
              { name: "Shader Dev", status: "OPEN", count: "8.2k", desc: "GLSL wizardry & math" },
              { name: "Cozy UI", status: "OPEN", count: "15.1k", desc: "Digital hygge interfaces" },
              { name: "Retro Gaming", status: "CLOSED", count: "FULL", desc: "Waitlist only" },
            ].map((hood, i) => (
              <div key={i} className="group border-b border-white/10 py-8 flex flex-col md:flex-row md:items-center justify-between hover:bg-white/5 transition-colors -mx-4 px-4 cursor-pointer">
                 <div className="mb-4 md:mb-0">
                   <div className="flex items-center gap-3 mb-1">
                     <h3 className="text-3xl font-display font-bold">{hood.name}</h3>
                     <span className={`text-[10px] px-2 py-0.5 border ${hood.status === 'OPEN' ? 'border-green-500 text-green-500' : 'border-red-500 text-red-500'} rounded-full font-mono uppercase`}>
                       {hood.status}
                     </span>
                   </div>
                   <p className="text-neutral-500">{hood.desc}</p>
                 </div>
                 
                 <div className="flex items-center gap-12 font-mono text-sm">
                   <span className="opacity-60">{hood.count} CITIZENS</span>
                   <ArrowUpRight className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity -translate-x-2 group-hover:translate-x-0 duration-300" />
                 </div>
              </div>
            ))}
          </div>
        </section>

        {/* Big CTA Footer */}
        <section className="min-h-[50vh] flex flex-col items-center justify-center text-center border-t border-white/20">
          <p className="font-mono text-sm opacity-60 mb-8">READY TO INITIALIZE?</p>
          <Link href="/onboarding">
            <h2 className="text-[12vw] leading-none font-display font-black tracking-tighter hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-primary hover:to-white transition-all cursor-pointer">
              LET'S BUILD
            </h2>
          </Link>
          <div className="mt-12 flex items-center gap-8">
             <div className="flex -space-x-4">
               {[1,2,3,4].map(i => (
                 <div key={i} className="w-12 h-12 rounded-full border-2 border-black bg-neutral-800 flex items-center justify-center text-xs font-bold">
                    U{i}
                 </div>
               ))}
             </div>
             <p className="text-lg">Join <span className="font-bold">42,893</span> others inside.</p>
          </div>
        </section>

      </main>
    </div>
  );
}
