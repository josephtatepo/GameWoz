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
  pixel: {
    id: "pixel",
    name: "Pixel Art",
    desc: "Low-res masterpieces and sprite work.",
    cover: "/assets/pixel-cover.png",
    members: "12.4k",
    icon: "👾",
    posts: [
      {
        id: 1,
        author: "pixel_wizard",
        handle: "@pixel_wizard",
        avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        hood: "Pixel Art",
        content: "Just finished this isometric cozy room. Spent way too long on the lighting details but I think it captures the vibe perfectly. 🕯️✨",
        image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80",
        likes: 124,
        replies: 12,
        credits: 450,
        time: "2h ago"
      },
      {
         id: 10,
         author: "8bit_hero",
         handle: "@8bit_hero",
         avatar: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=100&h=100&fit=crop",
         hood: "Pixel Art",
         content: "Anyone participating in the upcoming jam? Thinking of going with a limited palette constraint.",
         image: null,
         likes: 42,
         replies: 8,
         credits: 200,
         time: "5h ago"
      }
    ]
  },
  shader: {
    id: "shader",
    name: "Shader Dev",
    desc: "GLSL wizardry, raymarching, and procedural beauty. If it runs at 60fps, we love it.",
    cover: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&q=80",
    members: "8.2k",
    icon: "💻",
    posts: [
      {
        id: 20,
        author: "glsl_god",
        handle: "@shader_guru",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
        hood: "Shader Dev",
        content: "Finally optimized my raymarching loop. The SDF calculations were killing the frame rate on mobile. Look at this smooth transition! 🌊",
        image: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=800&q=80",
        likes: 230,
        replies: 45,
        credits: 890,
        time: "1h ago"
      }
    ]
  },
  cozy: {
    id: "cozy",
    name: "Cozy UI",
    desc: "Soft interfaces, warm gradients, and non-stressful computing. Digital hygge.",
    cover: "https://images.unsplash.com/photo-1519750783826-e2420f4d687f?w=1200&q=80",
    members: "15.1k",
    icon: "☕",
    posts: [
      {
        id: 30,
        author: "ui_softy",
        handle: "@soft_pixels",
        avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
        hood: "Cozy UI",
        content: "Working on a new color palette inspired by latte art. What do you think of these warm neutrals? 🍂",
        image: "https://images.unsplash.com/photo-1507608616759-54f48f0af0ee?w=800&q=80",
        likes: 892,
        replies: 120,
        credits: 1500,
        time: "30m ago"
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
        <div className="flex gap-4">
          <Avatar className="w-12 h-12 border border-border rounded-none">
            <AvatarImage src={post.avatar} />
            <AvatarFallback className="rounded-none">{post.author[0].toUpperCase()}</AvatarFallback>
          </Avatar>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="font-bold text-foreground hover:underline cursor-pointer text-base">{post.author}</span>
                <span className="text-muted-foreground text-sm font-mono">{post.handle}</span>
                <span className="text-muted-foreground text-xs font-mono uppercase tracking-wide">[{post.time}]</span>
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); handleInteraction("access options"); }}
                className="text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>
            
            <div className="mb-3">
               <span className="inline-flex items-center px-2 py-0.5 border border-primary/20 text-[10px] font-bold uppercase tracking-wider text-primary mb-2">
                 {post.hood}
               </span>
               <p className="text-base leading-relaxed whitespace-pre-wrap">{post.content}</p>
            </div>
            
            {post.image && (
              <div className="mb-4 overflow-hidden border border-border shadow-sm relative group/image">
                <img src={post.image} alt="Post content" className="w-full h-auto object-cover max-h-[500px]" />
              </div>
            )}
            
            <div className="flex items-center justify-between mt-4 text-muted-foreground pr-4">
              <button 
                onClick={(e) => { e.stopPropagation(); handleInteraction("like"); }}
                className={cn(
                  "flex items-center gap-2 hover:text-primary transition-colors text-xs font-mono uppercase tracking-wide",
                  liked && "text-primary font-bold"
                )}
              >
                <Heart className={cn("w-4 h-4", liked && "fill-current")} />
                <span>{post.likes + (liked ? 1 : 0)} LIKES</span>
              </button>
              
              <button 
                onClick={(e) => { e.stopPropagation(); handleInteraction("reply"); }}
                className="flex items-center gap-2 hover:text-white transition-colors text-xs font-mono uppercase tracking-wide"
              >
                <MessageSquare className="w-4 h-4" />
                <span>{post.replies} REPLIES</span>
              </button>
              
              <button 
                onClick={(e) => { e.stopPropagation(); handleInteraction("repost"); }}
                className="flex items-center gap-2 hover:text-white transition-colors text-xs font-mono uppercase tracking-wide"
              >
                <Repeat className="w-4 h-4" />
                <span>REPOST</span>
              </button>
              
              <button 
                onClick={(e) => { e.stopPropagation(); handleInteraction("share"); }}
                className="flex items-center gap-2 hover:text-white transition-colors text-xs font-mono uppercase tracking-wide"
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
  const id = params?.id || "pixel";
  const data = HOODS[id] || HOODS["pixel"]; // Fallback to pixel if not found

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
