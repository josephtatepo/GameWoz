import { Layout } from "@/components/layout";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { Map, MapPin, Users, Hash, Navigation } from "lucide-react";
import { cn } from "@/lib/utils";

const DISTRICTS = [
  { id: "pixel", name: "Pixel District", x: 20, y: 20, color: "bg-pink-500", icon: "👾", pop: "12k" },
  { id: "tech", name: "Silicon Valley", x: 60, y: 30, color: "bg-blue-500", icon: "💻", pop: "45k" },
  { id: "art", name: "Creative Commons", x: 40, y: 60, color: "bg-purple-500", icon: "🎨", pop: "28k" },
  { id: "chill", name: "Cozy Corner", x: 80, y: 70, color: "bg-orange-500", icon: "☕", pop: "8k" },
  { id: "retro", name: "Arcade Alley", x: 30, y: 80, color: "bg-red-500", icon: "🕹️", pop: "15k" },
];

export default function WorldMap() {
  return (
    <Layout>
      <div className="h-[calc(100vh-64px)] md:h-screen w-full relative bg-[#0a0a0a] overflow-hidden">
        
        {/* Map UI Overlay */}
        <div className="absolute top-4 left-4 z-20 pointer-events-none">
          <div className="glass-panel px-4 py-2 rounded-xl flex items-center gap-2">
            <Map className="w-4 h-4 text-primary" />
            <span className="font-bold font-display text-sm">Woz-Map v1.0</span>
          </div>
        </div>

        <div className="absolute bottom-24 md:bottom-8 right-4 z-20 flex flex-col gap-2">
           <button className="p-3 glass-panel rounded-full hover:bg-background/50 transition-colors">
            <Navigation className="w-5 h-5 text-primary" />
           </button>
        </div>

        {/* Grid Background */}
        <div className="absolute inset-0 opacity-20" 
             style={{ 
               backgroundImage: `linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)`,
               backgroundSize: '40px 40px'
             }} 
        />
        
        {/* Interactive Map Area */}
        <div className="absolute inset-0 flex items-center justify-center overflow-auto">
          <div className="relative w-[150%] md:w-full max-w-2xl aspect-square p-8 transform scale-75 md:scale-100 origin-center">
            {/* Connecting Lines (Decor) */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
              <line x1="20%" y1="20%" x2="60%" y2="30%" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
              <line x1="60%" y1="30%" x2="40%" y2="60%" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
              <line x1="40%" y1="60%" x2="80%" y2="70%" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
              <line x1="40%" y1="60%" x2="30%" y2="80%" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
            </svg>

            {/* Nodes */}
            {DISTRICTS.map((district) => (
              <motion.div
                key={district.id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
                style={{ left: `${district.x}%`, top: `${district.y}%` }}
                whileHover={{ scale: 1.1 }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
              >
                {/* Ping Animation */}
                <div className={cn("absolute inset-0 rounded-full opacity-20 animate-ping", district.color)} />
                
                {/* Hexagon Node */}
                <Link href={`/neighborhood/${district.id}`}>
                  <div className={cn(
                    "relative w-16 h-16 md:w-20 md:h-20 flex flex-col items-center justify-center rounded-2xl shadow-lg border-2 border-white/10 backdrop-blur-md transition-colors",
                    "bg-background/40 hover:bg-background/60 group-hover:border-primary/50"
                  )}>
                    <div className="text-2xl md:text-3xl mb-1">{district.icon}</div>
                    <div className={cn("w-1.5 h-1.5 rounded-full mb-1", district.color)} />
                  </div>
                </Link>

                {/* Label Tooltip */}
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 glass-panel px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none">
                  <div className="font-bold text-sm text-center">{district.name}</div>
                  <div className="text-[10px] text-muted-foreground flex items-center justify-center gap-1">
                    <Users className="w-3 h-3" /> {district.pop}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

      </div>
    </Layout>
  );
}
