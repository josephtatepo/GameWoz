import { Layout } from "@/components/layout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, MessageSquare, Repeat, Share, MoreHorizontal, ArrowLeft, Users, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link, useLocation, useRoute } from "wouter";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { GuestGuard } from "@/components/guest-guard";

// Mock Data for Neighborhoods
const HOODS: Record<string, any> = {
  systems: {
    id: "systems",
    name: "Systems Engineering",
    desc: "Infrastructure, backend architecture, and distributed systems. The backbone of the new web.",
    cover: "/assets/server-room.jpg",
    members: "12.4k",
    icon: "🔌",
    posts: [
      {
        id: 1,
        author: "sys_admin_01",
        handle: "@root_access",
        avatar: "/assets/circuit-board.jpg",
        hood: "Systems Engineering",
        content: "Deployed the new mesh network protocol. Latency dropped by 40%. The swarm intelligence is finally synchronizing correctly. [LOG_ID: 8472]",
        image: "/assets/server-room.jpg",
        likes: 420,
        replies: 23,
        credits: 840,
        time: "02:14:59"
      }
    ]
  },
  voxel: {
    id: "voxel",
    name: "Voxel Architects",
    desc: "Building the metaverse one cube at a time. Structure, form, and digital concrete.",
    cover: "/assets/brutalist-arch.jpg",
    members: "8.2k",
    icon: "🏗️",
    posts: [
      {
        id: 2,
        author: "voxel_builder",
        handle: "@construct_v2",
        avatar: "/assets/brutalist-arch.jpg",
        hood: "Voxel Architects",
        content: "Optimizing the rendering pipeline for the new mega-structure. We're hitting polygon limits on the legacy clusters. Need advice on culling strategies.",
        image: null,
        likes: 128,
        replies: 45,
        credits: 300,
        time: "04:20:00"
      }
    ]
  },
  logic: {
    id: "logic",
    name: "Logic Gates",
    desc: "Algorithms, competitive programming, and pure logic. If it compiles, it is truth.",
    cover: "/assets/code-matrix.jpg",
    members: "15.1k",
    icon: "💾",
    posts: [
      {
        id: 3,
        author: "logic_gate_keeper",
        handle: "@bool_true",
        avatar: "/assets/code-matrix.jpg",
        hood: "Logic Gates",
        content: "Just refactored the entire state machine. The new truth tables are cleaner than my apartment. 01101001 01100110.",
        image: "/assets/circuit-board.jpg",
        likes: 1024,
        replies: 64,
        credits: 2048,
        time: "06:00:00"
      }
    ]
  }
};

function PostCard({ post }: { post: any }) {
  const [liked, setLiked] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();
  const [showGuard, setShowGuard] = useState(false);
  const [guardAction, setGuardAction] = useState("");

  const handleInteraction = (action: string) => {
    if (user?.isGuest) {
      setGuardAction(action);
      setShowGuard(true);
      return;
    }

    if (action === "like") {
       if (!liked) {
        setLiked(true);
        toast({
          title: "Liked post!",
          description: "You tipped 1 WozBuck to the creator.",
        });
      } else {
        setLiked(false);
      }
    } else {
       toast({
         title: "Coming soon",
         description: "This feature is under construction."
       });
    }
  };

  return (
    <>
      <GuestGuard 
        isOpen={showGuard} 
        onClose={() => setShowGuard(false)} 
        action={guardAction}
      />
      <div className="border-b border-border p-6 hover:bg-white/5 transition-colors group cursor-pointer bg-background">
        <div className="flex gap-6">
          <Avatar className="w-14 h-14 border border-white/20 rounded-none bg-black">
            <AvatarImage src={post.avatar} className="grayscale group-hover:grayscale-0 transition-all duration-500" />
            <AvatarFallback className="rounded-none bg-neutral-900 text-white font-mono">{post.author[0].toUpperCase()}</AvatarFallback>
          </Avatar>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-4 flex-wrap">
                <span className="font-bold text-white hover:underline cursor-pointer text-lg font-display uppercase tracking-wide">{post.author}</span>
                <span className="text-neutral-500 text-xs font-mono">{post.handle}</span>
                <span className="text-neutral-600 text-[10px] font-mono uppercase tracking-widest border border-neutral-800 px-2 py-0.5">T-{post.time}</span>
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); handleInteraction("access options"); }}
                className="text-neutral-500 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>
            
            <div className="mb-4">
               <span className="inline-flex items-center px-2 py-1 border border-primary/40 text-[9px] font-bold uppercase tracking-widest text-primary mb-3 bg-primary/5">
                 /{post.hood}
               </span>
               <p className="text-lg leading-relaxed whitespace-pre-wrap font-light text-neutral-300">{post.content}</p>
            </div>
            
            {post.image && (
              <div className="mb-6 overflow-hidden border border-white/10 relative group/image">
                <img src={post.image} alt="Post content" className="w-full h-auto object-cover max-h-[500px] grayscale hover:grayscale-0 transition-all duration-700" />
                <div className="absolute bottom-0 left-0 right-0 h-px bg-white/20" />
                <div className="absolute top-0 left-0 bottom-0 w-px bg-white/20" />
                <div className="absolute top-0 right-0 w-2 h-2 border-r border-t border-white" />
                <div className="absolute bottom-0 left-0 w-2 h-2 border-l border-b border-white" />
              </div>
            )}
            
            <div className="flex items-center justify-between mt-6 text-neutral-500 pr-4 font-mono text-xs">
              <button 
                onClick={(e) => { e.stopPropagation(); handleInteraction("like"); }}
                className={cn(
                  "flex items-center gap-3 hover:text-primary transition-colors uppercase tracking-widest",
                  liked && "text-primary font-bold"
                )}
              >
                <Heart className={cn("w-4 h-4", liked && "fill-current")} />
                <span>{post.likes + (liked ? 1 : 0)} ACKS</span>
              </button>
              
              <button 
                onClick={(e) => { e.stopPropagation(); handleInteraction("reply"); }}
                className="flex items-center gap-3 hover:text-white transition-colors uppercase tracking-widest"
              >
                <MessageSquare className="w-4 h-4" />
                <span>{post.replies} RESP</span>
              </button>
              
              <button 
                onClick={(e) => { e.stopPropagation(); handleInteraction("repost"); }}
                className="flex items-center gap-3 hover:text-white transition-colors uppercase tracking-widest"
              >
                <Repeat className="w-4 h-4" />
                <span>ECHO</span>
              </button>
              
              <button 
                onClick={(e) => { e.stopPropagation(); handleInteraction("share"); }}
                className="flex items-center gap-3 hover:text-white transition-colors uppercase tracking-widest"
              >
                <Share className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default function Neighborhood() {
  const [match, params] = useRoute("/neighborhood/:id");
  const id = params?.id || "systems";
  const data = HOODS[id] || HOODS["systems"]; // Fallback to systems if not found

  const [joined, setJoined] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();
  const [showGuard, setShowGuard] = useState(false);

  // Reset joined state when changing neighborhoods
  useEffect(() => {
    setJoined(false);
  }, [id]);

  const handleJoin = () => {
    if (user?.isGuest) {
      setShowGuard(true);
      return;
    }

    setJoined(!joined);
    if (!joined) {
      toast({
        title: `Joined ${data.name}`,
        description: "You are now a citizen of this neighborhood.",
      });
    }
  };

  return (
    <Layout>
      <GuestGuard 
        isOpen={showGuard} 
        onClose={() => setShowGuard(false)} 
        action="join a neighborhood"
      />
      
      <div className="relative">
        <div className="h-48 relative overflow-hidden border-b border-border">
           <img src={data.cover} className="w-full h-full object-cover grayscale opacity-50 hover:grayscale-0 transition-all duration-700" />
           <div className="absolute inset-0 bg-black/20" />
           <Link href="/explore">
             <div className="absolute top-4 left-4 bg-black/50 p-2 hover:bg-black transition-colors cursor-pointer border border-white/20">
               <ArrowLeft className="w-5 h-5 text-white" />
             </div>
           </Link>
        </div>
        
        <div className="px-6 relative -mt-12 flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-6">
          <div>
            <div className="w-24 h-24 bg-black border border-border shadow-xl flex items-center justify-center text-4xl mb-4 rounded-none">
              {data.icon}
            </div>
            <h1 className="text-4xl font-display font-black uppercase tracking-tighter mb-1">{data.name}</h1>
            <div className="flex items-center gap-2 text-muted-foreground text-xs font-mono uppercase tracking-wide">
              <Users className="w-4 h-4" />
              <span>{data.members} CITIZENS</span>
            </div>
          </div>
          
          <button 
            onClick={handleJoin}
            className={cn(
              "w-full sm:w-auto px-8 py-3 font-bold transition-all flex items-center justify-center gap-2 uppercase tracking-wide text-sm border",
              joined 
                ? "bg-black text-white border-border hover:border-white" 
                : "bg-white text-black border-white hover:bg-neutral-200"
            )}
          >
            {joined ? (
              <>
                <CheckCircle2 className="w-4 h-4" /> Joined
              </>
            ) : (
              "Join Neighborhood"
            )}
          </button>
        </div>

        <div className="px-6 pb-8 border-b border-border">
          <p className="text-muted-foreground text-lg leading-relaxed max-w-2xl font-light">
            {data.desc}
          </p>
        </div>
        
        <div className="pb-20 divide-y divide-border border-b border-border">
          {data.posts.map((post: any) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      </div>
    </Layout>
  );
}
