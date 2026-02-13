import { Layout } from "@/components/layout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, MessageSquare, Repeat, Share, MoreHorizontal, ArrowLeft, Users, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link, useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

// Mock Data for Neighborhood
const HOOD_DATA = {
  id: "pixel",
  name: "Pixel Art",
  desc: "Low-res masterpieces and sprite work.",
  cover: "/assets/pixel-cover.png",
  members: "12.4k",
  color: "from-purple-500/20 to-blue-500/20",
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
};

function PostCard({ post }: { post: any }) {
  const [liked, setLiked] = useState(false);
  const { toast } = useToast();

  const handleLike = () => {
    if (!liked) {
      setLiked(true);
      toast({
        title: "Liked post!",
        description: "You tipped 1 WozBuck to the creator.",
      });
    } else {
      setLiked(false);
    }
  };

  return (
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
            <button className="text-muted-foreground hover:text-foreground">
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
              onClick={handleLike}
              className={cn(
                "flex items-center gap-2 group transition-colors text-sm",
                liked ? "text-pink-500" : "hover:text-pink-500"
              )}
            >
              <div className={cn("p-2 rounded-full transition-colors", liked ? "bg-pink-500/10" : "group-hover:bg-pink-500/10")}>
                <Heart className={cn("w-4 h-4", liked && "fill-current")} />
              </div>
              <span>{post.likes + (liked ? 1 : 0)}</span>
            </button>
            
            <button className="flex items-center gap-2 group hover:text-blue-500 transition-colors text-sm">
              <div className="p-2 rounded-full group-hover:bg-blue-500/10 transition-colors">
                <MessageSquare className="w-4 h-4" />
              </div>
              <span>{post.replies}</span>
            </button>
            
            <button className="flex items-center gap-2 group hover:text-green-500 transition-colors text-sm">
              <div className="p-2 rounded-full group-hover:bg-green-500/10 transition-colors">
                <Repeat className="w-4 h-4" />
              </div>
            </button>
            
            <button className="flex items-center gap-2 group hover:text-foreground transition-colors text-sm">
              <div className="p-2 rounded-full group-hover:bg-foreground/10 transition-colors">
                <Share className="w-4 h-4" />
              </div>
            </button>
          </div>
        </div>
      </div>
    </Card>
  );
}

export default function Neighborhood() {
  const [joined, setJoined] = useState(false);
  const { toast } = useToast();

  const handleJoin = () => {
    setJoined(!joined);
    if (!joined) {
      toast({
        title: "Joined Pixel Art",
        description: "You are now a citizen of this neighborhood.",
      });
    }
  };

  return (
    <Layout>
      <div className="relative">
        <div className="h-48 relative overflow-hidden">
           <img src={HOOD_DATA.cover} className="w-full h-full object-cover" />
           <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
           <Link href="/explore">
             <a className="absolute top-4 left-4 bg-background/50 backdrop-blur-md p-2 rounded-full hover:bg-background/80 transition-colors">
               <ArrowLeft className="w-5 h-5" />
             </a>
           </Link>
        </div>
        
        <div className="px-6 relative -mt-12 flex items-end justify-between mb-6">
          <div>
            <div className="w-24 h-24 rounded-2xl bg-card border-4 border-background shadow-xl flex items-center justify-center text-4xl mb-3">
              👾
            </div>
            <h1 className="text-3xl font-display font-bold">{HOOD_DATA.name}</h1>
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Users className="w-4 h-4" />
              <span>{HOOD_DATA.members} Citizens</span>
            </div>
          </div>
          
          <button 
            onClick={handleJoin}
            className={cn(
              "px-6 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2 shadow-lg hover:-translate-y-0.5 active:translate-y-0",
              joined 
                ? "bg-muted text-foreground border border-border" 
                : "bg-primary text-primary-foreground hover:shadow-primary/20"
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

        <div className="px-6 pb-6 border-b border-border/50">
          <p className="text-muted-foreground leading-relaxed max-w-xl">
            {HOOD_DATA.desc}
          </p>
        </div>
        
        <div className="sm:p-4 space-y-4 pb-20">
          {HOOD_DATA.posts.map(post => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      </div>
    </Layout>
  );
}
