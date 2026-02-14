import { Layout } from "@/components/layout";
import { SurveyCard } from "@/components/survey-card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, MessageSquare, Repeat, Share, MoreHorizontal, ChevronDown, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { GuestGuard } from "@/components/guest-guard";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Mock Neighborhoods Map
const NEIGHBORHOODS_MAP: Record<string, string> = {
  "pixel": "Pixel Art",
  "cozy": "Cozy UI",
  "shader": "Shader Dev",
  "all": "All Feeds"
};

// Mock Data
const POSTS = [
  {
    id: 1,
    author: "pixel_wizard",
    handle: "@pixel_wizard",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
    hood: "Pixel Art",
    hoodId: "pixel",
    content: "Just finished this isometric cozy room. Spent way too long on the lighting details but I think it captures the vibe perfectly. 🕯️✨",
    image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80",
    likes: 124,
    replies: 12,
    credits: 450,
    time: "2h ago"
  },
  {
    id: 2,
    author: "dev_sara",
    handle: "@sara_codes",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
    hood: "Cozy UI",
    hoodId: "cozy",
    content: "Working on a new glassmorphism library for React. The key is in the backdrop-blur saturation. Check out this snippet! 💅",
    image: null,
    likes: 89,
    replies: 5,
    credits: 1200,
    time: "4h ago"
  },
  {
    id: 3,
    author: "retro_lover",
    handle: "@retro_vibes",
    avatar: "https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=100&h=100&fit=crop",
    hood: "Nostalgia",
    hoodId: "nostalgia",
    content: "Anyone else remember when the internet felt like a place you *visited* rather than a place you lived? Trying to bring that feeling back with GameWoz. 🌐",
    image: "https://images.unsplash.com/photo-1614726365723-49cfae968601?w=800&q=80",
    likes: 256,
    replies: 42,
    credits: 890,
    time: "6h ago"
  }
];

function PostCard({ post }: { post: any }) {
  const { user } = useAuth();
  const [showGuard, setShowGuard] = useState(false);
  const [guardAction, setGuardAction] = useState("");
  const [liked, setLiked] = useState(false);

  const handleInteraction = (action: string) => {
    if (user?.isGuest) {
      setGuardAction(action);
      setShowGuard(true);
      return;
    }
    
    if (action === "like this post") {
      setLiked(!liked);
    }
  };

  return (
    <>
      <GuestGuard 
        isOpen={showGuard} 
        onClose={() => setShowGuard(false)} 
        action={guardAction}
      />
      <div className="border-b border-border p-6 hover:bg-white/5 transition-colors group cursor-pointer">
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
                className="text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => { e.stopPropagation(); handleInteraction("access post options"); }}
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
                className={cn(
                  "flex items-center gap-2 hover:text-primary transition-colors text-xs font-mono uppercase tracking-wide",
                  liked && "text-primary font-bold"
                )}
                onClick={(e) => { e.stopPropagation(); handleInteraction("like this post"); }}
              >
                <Heart className={cn("w-4 h-4", liked && "fill-current")} />
                <span>{post.likes + (liked ? 1 : 0)} LIKES</span>
              </button>
              
              <button 
                className="flex items-center gap-2 hover:text-white transition-colors text-xs font-mono uppercase tracking-wide"
                onClick={(e) => { e.stopPropagation(); handleInteraction("reply to this post"); }}
              >
                <MessageSquare className="w-4 h-4" />
                <span>{post.replies} REPLIES</span>
              </button>
              
              <button 
                className="flex items-center gap-2 hover:text-white transition-colors text-xs font-mono uppercase tracking-wide"
                onClick={(e) => { e.stopPropagation(); handleInteraction("repost this"); }}
              >
                <Repeat className="w-4 h-4" />
                <span>REPOST</span>
              </button>
              
              <button 
                className="flex items-center gap-2 hover:text-white transition-colors text-xs font-mono uppercase tracking-wide"
                onClick={(e) => { e.stopPropagation(); handleInteraction("tip this post"); }}
              >
                <Zap className="w-4 h-4" />
                <span>TIP</span>
              </button>

              <button 
                className="flex items-center gap-2 hover:text-white transition-colors text-xs font-mono uppercase tracking-wide"
                onClick={(e) => { e.stopPropagation(); handleInteraction("share this"); }}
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

export default function Home() {
  const { user } = useAuth();
  const [selectedHood, setSelectedHood] = useState<string>("all");

  // Filter posts logic
  const filteredPosts = selectedHood === "all" 
    ? POSTS 
    : POSTS.filter(post => post.hoodId === selectedHood);

  const currentHoodName = NEIGHBORHOODS_MAP[selectedHood] || "All Feeds";

  return (
    <Layout currentHoodId={selectedHood}>
      <header className="sticky top-0 z-40 bg-background border-b border-border p-6 flex items-center justify-between">
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2 text-3xl font-black font-display uppercase tracking-tight hover:text-neutral-400 transition-colors focus:outline-none">
            {currentHoodName}
            <ChevronDown className="w-6 h-6 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-[200px] border-border bg-black rounded-none">
            <DropdownMenuItem onClick={() => setSelectedHood("all")} className="font-bold uppercase tracking-wider focus:bg-white focus:text-black cursor-pointer rounded-none py-3">
              All Feeds
            </DropdownMenuItem>
            {user?.joinedHoods.map(hoodId => (
              <DropdownMenuItem key={hoodId} onClick={() => setSelectedHood(hoodId)} className="uppercase tracking-wider focus:bg-white focus:text-black cursor-pointer rounded-none py-3">
                {NEIGHBORHOODS_MAP[hoodId] || hoodId}
              </DropdownMenuItem>
            ))}
            {!user?.joinedHoods.length && (
              <div className="p-3 text-xs text-muted-foreground text-center font-mono uppercase">
                Join hoods to see them here
              </div>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </header>
      
      <div className="pb-20">
        {!user?.isGuest && <SurveyCard />}

        <div className="divide-y divide-border border-b border-border">
          {filteredPosts.map(post => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
        
        {filteredPosts.length === 0 && (
           <div className="p-20 text-center text-muted-foreground border-b border-border">
             <p className="font-mono text-sm">[NO TRANSMISSIONS DETECTED]</p>
           </div>
        )}
        
        <div className="p-12 text-center text-muted-foreground">
          <p className="font-mono text-xs uppercase tracking-widest">End of Feed</p>
        </div>
      </div>
    </Layout>
  );
}
