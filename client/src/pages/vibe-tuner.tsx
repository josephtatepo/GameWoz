import { Layout } from "@/components/layout";
import { Sliders, Radio, Activity, Volume2, Eye, Shield, Cpu } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { useState } from "react";
import { Switch } from "@/components/ui/switch";

export default function VibeTuner() {
  // Equalizer States
  const [techArt, setTechArt] = useState([50]);
  const [chillHype, setChillHype] = useState([30]);
  const [retroModern, setRetroModern] = useState([70]);
  const [contentMix, setContentMix] = useState([60]); // Visuals vs Text

  return (
    <Layout>
      <header className="sticky top-0 z-40 bg-background/30 backdrop-blur-[30px] shadow-[0_0_40px_-10px_rgba(0,0,0,0.1)] border-b border-border/50 p-4">
        <h2 className="text-xl font-bold font-display flex items-center gap-2">
          <Sliders className="w-5 h-5 text-primary" />
          Vibe Tuner
        </h2>
      </header>

      <div className="p-4 space-y-8 pb-20">
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
          
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Cpu className="w-5 h-5 text-primary animate-pulse" />
            </div>
            <div>
              <h3 className="font-bold text-lg">Algorithm Override</h3>
              <p className="text-xs text-muted-foreground">Manually calibrate your discovery feed.</p>
            </div>
          </div>

          <div className="space-y-8">
            {/* Tech vs Art */}
            <div className="space-y-3">
              <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <span>Code & Tech</span>
                <span>Art & Design</span>
              </div>
              <Slider 
                value={techArt} 
                onValueChange={setTechArt} 
                max={100} 
                step={1} 
                className="cursor-pointer"
              />
            </div>

            {/* Chill vs Hype */}
            <div className="space-y-3">
              <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <span>Cozy / Chill</span>
                <span>Hype / News</span>
              </div>
              <Slider 
                value={chillHype} 
                onValueChange={setChillHype} 
                max={100} 
                step={1}
                className="cursor-pointer" 
              />
            </div>

            {/* Retro vs Modern */}
            <div className="space-y-3">
              <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <span>Retro / 8-Bit</span>
                <span>Modern / 3D</span>
              </div>
              <Slider 
                value={retroModern} 
                onValueChange={setRetroModern} 
                max={100} 
                step={1}
                className="cursor-pointer" 
              />
            </div>
          </div>
        </div>

        {/* Content Type Mix */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold tracking-wider text-muted-foreground uppercase flex items-center gap-2">
            <Activity className="w-4 h-4" /> Signal Density
          </h3>
          
          <div className="grid grid-cols-1 gap-4">
            <div className="p-4 rounded-xl bg-card/30 border border-border/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Eye className="w-5 h-5 text-muted-foreground" />
                <span className="font-medium">Visual Heavy Mode</span>
              </div>
              <Switch />
            </div>

            <div className="p-4 rounded-xl bg-card/30 border border-border/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-muted-foreground" />
                <span className="font-medium">Strict Moderation (AI)</span>
              </div>
              <Switch defaultChecked />
            </div>

             <div className="p-4 rounded-xl bg-card/30 border border-border/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Radio className="w-5 h-5 text-muted-foreground" />
                <span className="font-medium">Discovery Mode</span>
              </div>
              <Switch defaultChecked />
            </div>
          </div>
        </div>

        <button className="w-full py-4 bg-primary text-primary-foreground rounded-xl font-bold shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all flex items-center justify-center gap-2">
          <Volume2 className="w-5 h-5" />
          Apply Calibration
        </button>

        <p className="text-center text-xs text-muted-foreground">
          Next Epoch Update: 12h 43m
        </p>
      </div>
    </Layout>
  );
}
