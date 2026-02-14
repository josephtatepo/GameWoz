import { Layout } from "@/components/layout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Zap, MapPin, Calendar, Edit2, Hexagon, Heart, MessageSquare, Crown, Palette } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { WozPlusModal } from "@/components/woz-plus-modal";

const BADGES = [
  { icon: "🏰", label: "Founder" },
  { icon: "🌱", label: "Gardener" },
  { icon: "🎨", label: "Artist" },
];

const STATS = [
  { label: "WozBucks", value: "1,420", icon: Zap },
  { label: "Neighborhoods", value: "4", icon: Hexagon },
  { label: "Days Active", value: "12", icon: Calendar },
];

// Mock User Posts
const MY_POSTS = [
  {
    id: 101,
    content: "Working on a new isometric engine in Rust. The memory management is tricky but rewarding. 🦀",
    likes: 45,
    replies: 3,
    time: "1d ago"
  },
  {
    id: 102,
    content: "Just minted my first neighborhood! Come hang out in #PixelArt.",
    likes: 120,
    replies: 15,
    time: "3d ago"
  }
];

export default function Profile() {
  const [isEditing, setIsEditing] = useState(false);
  const [isPro, setIsPro] = useState(false); // Mock pro state

  return (
    <Layout>
      <div className="relative mb-20">
        {/* Cover Image */}
        <div className="h-48 bg-gradient-to-r from-primary/20 via-primary/10 to-background border-b border-border/50 relative overflow-hidden group">
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-40 mix-blend-overlay" />
          {isPro && <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/10 to-transparent animate-pulse" />}
          
          <div className="absolute bottom-4 right-4 flex gap-2">
            {isPro ? (
               <button className="bg-black/20 backdrop-blur-md text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-black/30 transition-colors flex items-center gap-2">
                <Palette className="w-3 h-3" /> Customize Theme
              </button>
            ) : (
              <WozPlusModal />
            )}
            <button className="bg-black/20 backdrop-blur-md text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-black/30 transition-colors flex items-center gap-2">
              <Edit2 className="w-3 h-3" /> Edit Cover
            </button>
          </div>
        </div>

        {/* Avatar & Info */}
        <div className="absolute -bottom-16 left-6 flex flex-col sm:flex-row sm:items-end gap-4">
          <div className="relative group">
            <Avatar className={cn(
              "w-32 h-32 border-4 border-background shadow-xl relative overflow-hidden",
              isPro && "ring-2 ring-offset-2 ring-yellow-500 ring-offset-background"
            )}>
              <AvatarImage src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop" />
              <AvatarFallback>PW</AvatarFallback>
            </Avatar>
            {isPro && (
               <div className="absolute -top-2 -right-2 bg-yellow-500 text-white p-1.5 rounded-full shadow-lg border-2 border-background z-10">
                 <Crown className="w-3 h-3 fill-current" />
               </div>
            )}
            <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer text-white font-bold text-xs backdrop-blur-sm z-20">
              Change
            </div>
          </div>
          <div className="mb-2 mt-2 sm:mt-0">
            <div className="flex items-center gap-3">
               <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground flex items-center gap-2">
                 Pixel Wizard
                 {isPro && <Crown className="w-5 h-5 text-yellow-500 fill-current" />}
               </h1>
               <Dialog open={isEditing} onOpenChange={setIsEditing}>
                 <DialogTrigger asChild>
                   <button className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors">
                     <Edit2 className="w-4 h-4" />
                   </button>
                 </DialogTrigger>
                 <DialogContent className="w-[95%] sm:max-w-[425px] rounded-xl">
                   <div className="space-y-4">
                     <h2 className="text-lg font-bold">Edit Profile</h2>
                     <div className="space-y-2">
                       <label className="text-sm font-medium">Display Name</label>
                       <input className="w-full bg-muted/50 border border-border rounded-lg px-3 py-2" defaultValue="Pixel Wizard" />
                     </div>
                     <div className="space-y-2">
                       <label className="text-sm font-medium">Bio</label>
                       <textarea className="w-full bg-muted/50 border border-border rounded-lg px-3 py-2 min-h-[100px]" defaultValue="Building isometric worlds one pixel at a time..." />
                     </div>
                     <button onClick={() => setIsEditing(false)} className="w-full bg-primary text-primary-foreground py-2 rounded-lg font-bold">
                       Save Changes
                     </button>
                   </div>
                 </DialogContent>
               </Dialog>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <span className="font-mono text-sm">@pixel_wizard</span>
              <span className="text-xs px-1.5 py-0.5 bg-muted rounded-md border border-border">ID #10492</span>
              {!isPro && (
                <span 
                  onClick={() => document.getElementById("woz-plus-trigger")?.click()}
                  className="text-[10px] text-yellow-500 font-bold cursor-pointer hover:underline ml-2"
                >
                  Upgrade to Woz+
                </span>
              )}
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
              <div className="text-xs text-muted-foreground tracking-wider">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Badges */}
        <div className="mb-8">
           <h3 className="text-sm font-bold tracking-wider text-muted-foreground mb-4 flex items-center gap-2">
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
                "pb-3 text-sm font-bold transition-colors relative",
                i === 0 
                  ? "text-primary" 
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab}
              {i === 0 && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
              )}
            </button>
          ))}
        </div>

        {/* Content Feed */}
        <div className="space-y-4">
          {MY_POSTS.map(post => (
            <div key={post.id} className="p-4 rounded-2xl border border-border/50 bg-card/30">
              <p className="mb-3 text-sm leading-relaxed">{post.content}</p>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Heart className="w-3 h-3" /> {post.likes}</span>
                <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" /> {post.replies}</span>
                <span>{post.time}</span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </Layout>
  );
}
