import { Layout } from "@/components/layout";
import { SurveyCard } from "@/components/survey-card";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, MessageSquare, Repeat, Share, MoreHorizontal, ChevronDown, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { GuestGuard } from "@/components/guest-guard";
import { useState, useEffect } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CreatePostModal } from "@/components/create-post-modal"; // Import to pass context if needed

// Mock Neighborhoods Map
const NEIGHBORHOODS_MAP: Record<string, string> = {
  "pixel": "Pixel Art",
  "cozy": "Cozy UI",
  "shader": "Shader Dev",
  "all": "All Feeds"
};

// Mock Data
const POSTS = [
// ... (POSTS data remains same, but maybe filterable later)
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

  const handleInteraction = (action: string) => {
    if (user?.isGuest) {
      setGuardAction(action);
      setShowGuard(true);
      return;
    }
    // Handle real interaction
  };

  return (
    <>
      <GuestGuard 
        isOpen={showGuard} 
        onClose={() => setShowGuard(false)} 
        action={guardAction}
      />
      <Card className="border-b border-border/50 bg-card/50 backdrop-blur-sm p-4 hover:bg-card/80 transition-colors rounded-none sm:rounded-2xl sm:my-4 sm:border sm:shadow-sm overflow-hidden">
        <div className="flex gap-4">
          <Avatar className="w-10 h-10 border border-border">
            <AvatarImage src={post.avatar} />
            <AvatarFallback>{post.author[0].toUpperCase()}</AvatarFallback>
          </Avatar>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-foreground hover:underline cursor-pointer">{post.author}</span>
                <span className="text-muted-foreground text-sm">{post.handle}</span>
                <span className="text-muted-foreground text-xs">• {post.time}</span>
              </div>
              <button 
                className="text-muted-foreground hover:text-foreground"
                onClick={() => handleInteraction("access post options")}
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>
            
            <div className="mb-2">
               <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-primary/10 text-primary mb-2">
                 {post.hood}
               </span>
               <p className="text-[15px] leading-relaxed whitespace-pre-wrap">{post.content}</p>
            </div>
            
            {post.image && (
              <div className="mb-3 rounded-xl overflow-hidden border border-border/50 shadow-sm relative group">
                <img src={post.image} alt="Post content" className="w-full h-auto object-cover max-h-[400px] transition-transform duration-500 group-hover:scale-[1.02]" />
              </div>
            )}
            
            <div className="flex items-center justify-between mt-3 text-muted-foreground">
              <button 
                className="flex items-center gap-2 group hover:text-primary transition-colors text-sm"
                onClick={() => handleInteraction("like this post")}
              >
                <div className="p-2 rounded-full group-hover:bg-primary/10 transition-colors">
                  <Heart className="w-4 h-4" />
                </div>
                <span>{post.likes}</span>
              </button>
              
              <button 
                className="flex items-center gap-2 group hover:text-blue-500 transition-colors text-sm"
                onClick={() => handleInteraction("reply to this post")}
              >
                <div className="p-2 rounded-full group-hover:bg-blue-500/10 transition-colors">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <span>{post.replies}</span>
              </button>
              
              <button 
                className="flex items-center gap-2 group hover:text-green-500 transition-colors text-sm"
                onClick={() => handleInteraction("repost this")}
              >
                <div className="p-2 rounded-full group-hover:bg-green-500/10 transition-colors">
                  <Repeat className="w-4 h-4" />
                </div>
              </button>
              
              <button 
                className="flex items-center gap-2 group hover:text-yellow-500 transition-colors text-sm"
                onClick={() => handleInteraction("tip this post")}
              >
                <div className="p-2 rounded-full group-hover:bg-yellow-500/10 transition-colors">
                  <Zap className="w-4 h-4" />
                </div>
                <span className="font-bold text-xs">Tip</span>
              </button>

              <button 
                className="flex items-center gap-2 group hover:text-foreground transition-colors text-sm"
                onClick={() => handleInteraction("share this")}
              >
                <div className="p-2 rounded-full group-hover:bg-foreground/10 transition-colors">
                  <Share className="w-4 h-4" />
                </div>
              </button>
            </div>
          </div>
        </div>
      </Card>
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
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-border/50 p-4 flex items-center justify-between">
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2 text-xl font-bold font-display hover:text-primary transition-colors focus:outline-none">
            {currentHoodName}
            <ChevronDown className="w-5 h-5 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-[200px]">
            <DropdownMenuItem onClick={() => setSelectedHood("all")} className="font-bold">
              All Feeds
            </DropdownMenuItem>
            {user?.joinedHoods.map(hoodId => (
              <DropdownMenuItem key={hoodId} onClick={() => setSelectedHood(hoodId)}>
                {NEIGHBORHOODS_MAP[hoodId] || hoodId}
              </DropdownMenuItem>
            ))}
            {!user?.joinedHoods.length && (
              <div className="p-2 text-xs text-muted-foreground text-center">
                Join hoods to see them here
              </div>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </header>
      
      <div className="sm:p-4 space-y-0 sm:space-y-4 pb-20">
        {!user?.isGuest && <SurveyCard />}

        {filteredPosts.map(post => (
          <PostCard key={post.id} post={post} />
        ))}
        
        {filteredPosts.length === 0 && (
           <div className="p-12 text-center text-muted-foreground">
             <p>No transmissions in this frequency yet.</p>
           </div>
        )}
        
        <div className="p-8 text-center text-muted-foreground">
          <p>You've reached the end of the block.</p>
        </div>
      </div>
    </Layout>
  );
}
