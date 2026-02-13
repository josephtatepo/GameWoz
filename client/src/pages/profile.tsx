import { Layout } from "@/components/layout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Zap, MapPin, Calendar, Edit2, Hexagon } from "lucide-react";
import { cn } from "@/lib/utils";

const BADGES = [
  { icon: "🏰", label: "Founder" },
  { icon: "🌱", label: "Gardener" },
  { icon: "🎨", label: "Artist" },
];

const STATS = [
  { label: "Woz Credits", value: "1,420", icon: Zap },
  { label: "Neighborhoods", value: "4", icon: Hexagon },
  { label: "Days Active", value: "12", icon: Calendar },
];

export default function Profile() {
  return (
    <Layout>
      <div className="relative mb-20">
        {/* Cover Image */}
        <div className="h-48 bg-gradient-to-r from-primary/20 via-primary/10 to-background border-b border-border/50 relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-40 mix-blend-overlay" />
          <div className="absolute bottom-4 right-4">
            <button className="bg-black/20 backdrop-blur-md text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-black/30 transition-colors flex items-center gap-2">
              <Edit2 className="w-3 h-3" /> Edit Cover
            </button>
          </div>
        </div>

        {/* Avatar & Info */}
        <div className="absolute -bottom-16 left-6 flex items-end gap-4">
          <div className="relative group">
            <Avatar className="w-32 h-32 border-4 border-background shadow-xl">
              <AvatarImage src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop" />
              <AvatarFallback>PW</AvatarFallback>
            </Avatar>
            <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer text-white font-bold text-xs backdrop-blur-sm">
              Change
            </div>
          </div>
          <div className="mb-2">
            <h1 className="text-3xl font-display font-bold text-foreground">Pixel Wizard</h1>
            <div className="flex items-center gap-2 text-muted-foreground">
              <span className="font-mono text-sm">@pixel_wizard</span>
              <span className="text-xs px-1.5 py-0.5 bg-muted rounded-md border border-border">ID #10492</span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 pb-20">
        {/* Bio */}
        <p className="text-muted-foreground mb-8 max-w-lg leading-relaxed">
          Building isometric worlds one pixel at a time. Founder of <span className="text-primary hover:underline cursor-pointer">#PixelArt</span>. 
          Believer in cozy software. 👾✨
        </p>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {STATS.map((stat) => (
            <div key={stat.label} className="p-4 rounded-2xl border border-border/50 bg-card/50 flex flex-col items-center justify-center text-center gap-1 hover:border-primary/20 transition-colors">
              <stat.icon className="w-5 h-5 text-primary mb-1" />
              <div className="text-2xl font-bold font-display">{stat.value}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Badges */}
        <div className="mb-8">
           <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4 flex items-center gap-2">
             <div className="w-1 h-4 bg-primary rounded-full" />
             Citizenship Badges
           </h3>
           <div className="flex gap-3">
             {BADGES.map((badge) => (
               <div key={badge.label} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-muted/50 border border-border/50 text-sm font-medium">
                 <span>{badge.icon}</span>
                 <span>{badge.label}</span>
               </div>
             ))}
             <button className="px-3 py-2 rounded-xl border border-dashed border-border text-sm text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors">
               + Add Badge
             </button>
           </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-border/50 flex gap-6 mb-6">
          {["Posts", "Media", "Replies", "Likes"].map((tab, i) => (
            <button 
              key={tab}
              className={cn(
                "pb-3 text-sm font-bold border-b-2 transition-colors",
                i === 0 
                  ? "border-primary text-primary" 
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content Placeholder */}
        <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground border-2 border-dashed border-border/50 rounded-2xl bg-muted/20">
          <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-3">
            <Edit2 className="w-5 h-5 opacity-50" />
          </div>
          <p>No recent activity in this timeline.</p>
        </div>

      </div>
    </Layout>
  );
}
