import { Layout } from "@/components/layout";
import { Crosshair, CheckCircle2, Clock, MapPin, Trophy, ArrowRight, Star } from "lucide-react";
import { cn } from "@/lib/utils";

const BOUNTIES = [
  {
    id: 1,
    title: "Curate the Cozy Corner",
    description: "Post 5 high-quality examples of cozy UI interfaces in the #CozyUI neighborhood.",
    reward: 500,
    difficulty: "Easy",
    status: "active",
    progress: 3,
    total: 5,
    expires: "2d left",
    icon: Star
  },
  {
    id: 2,
    title: "Bug Hunter: Beta",
    description: "Report 3 valid bugs in the new Isometric Engine preview build.",
    reward: 1500,
    difficulty: "Hard",
    status: "available",
    progress: 0,
    total: 3,
    expires: "5d left",
    icon: Crosshair
  },
  {
    id: 3,
    title: "Community Greeter",
    description: "Welcome 10 new users in the Onboarding channel.",
    reward: 300,
    difficulty: "Easy",
    status: "completed",
    progress: 10,
    total: 10,
    expires: "Completed",
    icon: Users
  },
  {
    id: 4,
    title: "Shader Wizardry",
    description: "Create a shader that runs under 60fps on mobile and share the code.",
    reward: 2000,
    difficulty: "Expert",
    status: "available",
    progress: 0,
    total: 1,
    expires: "1w left",
    icon: Trophy
  }
];

import { Users } from "lucide-react";

export default function Bounties() {
  return (
    <Layout>
      <header className="sticky top-0 z-40 bg-background/30 backdrop-blur-[30px] shadow-[0_0_40px_-10px_rgba(0,0,0,0.1)] border-b border-border/50 p-4">
        <h2 className="text-xl font-bold font-display flex items-center gap-2">
          <Crosshair className="w-5 h-5 text-primary" />
          Bounty Board
        </h2>
      </header>

      <div className="p-4 space-y-6 pb-20">
        {/* Active Quest Banner */}
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group border-primary/20">
           <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-transparent pointer-events-none" />
           <div className="relative z-10 flex items-start justify-between">
             <div>
               <div className="flex items-center gap-2 text-primary mb-2">
                 <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                 <span className="text-xs font-bold tracking-widest uppercase">Active Priority</span>
               </div>
               <h3 className="text-2xl font-bold font-display mb-2">Curate the Cozy Corner</h3>
               <p className="text-muted-foreground text-sm max-w-md mb-4">
                 Help us populate the new Cozy UI neighborhood with high-quality content. 
                 Quality over quantity is the rule here.
               </p>
               
               <div className="w-full max-w-sm bg-muted/50 rounded-full h-2 mb-2 overflow-hidden">
                 <div className="h-full bg-primary w-[60%] rounded-full relative overflow-hidden">
                   <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite]" />
                 </div>
               </div>
               <div className="text-xs font-bold text-foreground">3 / 5 Posts Completed</div>
             </div>
             
             <div className="hidden sm:flex flex-col items-end gap-2">
               <div className="text-3xl font-display font-bold text-primary glass-text" data-text="500">500</div>
               <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider">WozBucks</div>
             </div>
           </div>
        </div>

        {/* Quest Grid */}
        <div className="grid gap-4">
          <h3 className="text-sm font-bold tracking-wider text-muted-foreground uppercase mt-4">Available Contracts</h3>
          
          {BOUNTIES.filter(b => b.status !== 'active').map((bounty) => (
            <div key={bounty.id} className={cn(
              "group p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center gap-4 transition-all hover:-translate-y-1 cursor-pointer relative overflow-hidden",
              bounty.status === 'completed' 
                ? "bg-primary/5 border-primary/20 opacity-70" 
                : "bg-card/30 border-border/50 hover:bg-card/50 hover:border-primary/30"
            )}>
              {/* Difficulty Stripe */}
              <div className={cn(
                "absolute left-0 top-0 bottom-0 w-1 sm:w-1 h-full",
                bounty.difficulty === 'Easy' ? "bg-green-500" :
                bounty.difficulty === 'Hard' ? "bg-orange-500" : "bg-red-500"
              )} />

              <div className="flex items-center gap-4 w-full sm:w-auto">
                <div className={cn(
                  "w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border border-border/50",
                  bounty.status === 'completed' ? "bg-primary/20 text-primary" : "bg-muted/50 text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors"
                )}>
                  {bounty.status === 'completed' ? <CheckCircle2 className="w-6 h-6" /> : <bounty.icon className="w-6 h-6" />}
                </div>

                <div className="flex-1 min-w-0 sm:hidden">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className={cn("font-bold text-sm truncate", bounty.status === 'completed' && "line-through text-muted-foreground")}>
                      {bounty.title}
                    </h4>
                  </div>
                  <div className={cn("font-bold font-display text-sm", bounty.status === 'completed' ? "text-muted-foreground" : "text-foreground")}>
                    {bounty.reward} WB
                  </div>
                </div>
              </div>

              <div className="flex-1 min-w-0 hidden sm:block">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className={cn("font-bold text-sm", bounty.status === 'completed' && "line-through text-muted-foreground")}>
                    {bounty.title}
                  </h4>
                  {bounty.status !== 'completed' && (
                    <span className={cn(
                      "text-[10px] px-1.5 py-0.5 rounded border font-bold uppercase",
                      bounty.difficulty === 'Easy' ? "border-green-500/30 text-green-500" :
                      bounty.difficulty === 'Hard' ? "border-orange-500/30 text-orange-500" : "border-red-500/30 text-red-500"
                    )}>
                      {bounty.difficulty}
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground truncate">{bounty.description}</p>
              </div>

              {/* Mobile Description */}
              <div className="sm:hidden text-xs text-muted-foreground line-clamp-2 pl-1">
                {bounty.description}
              </div>

              <div className="text-right shrink-0 hidden sm:block">
                <div className={cn("font-bold font-display", bounty.status === 'completed' ? "text-muted-foreground" : "text-foreground")}>
                  {bounty.reward} WB
                </div>
                <div className="text-[10px] text-muted-foreground flex items-center justify-end gap-1">
                  <Clock className="w-3 h-3" /> {bounty.expires}
                </div>
              </div>
              
              {/* Mobile Footer */}
              <div className="flex items-center justify-between sm:hidden pt-2 border-t border-border/30 mt-1">
                 <span className={cn(
                    "text-[10px] px-1.5 py-0.5 rounded border font-bold uppercase",
                    bounty.difficulty === 'Easy' ? "border-green-500/30 text-green-500" :
                    bounty.difficulty === 'Hard' ? "border-orange-500/30 text-orange-500" : "border-red-500/30 text-red-500"
                  )}>
                    {bounty.difficulty}
                  </span>
                  <div className="text-[10px] text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {bounty.expires}
                  </div>
              </div>
              
              {bounty.status === 'available' && (
                <ArrowRight className="hidden sm:block w-5 h-5 text-muted-foreground opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
              )}
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
