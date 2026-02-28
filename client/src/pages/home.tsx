import { Layout } from "@/components/layout";
import { SurveyCard } from "@/components/survey-card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, MessageSquare, Repeat, Share, MoreHorizontal, ChevronDown, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { GuestGuard } from "@/components/guest-guard";
import { useState } from "react";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { fetchWithAuth } from "@/lib/api";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function PostCard({ post }: { post: any }) {
  const { user } = useAuth();
  const [showGuard, setShowGuard] = useState(false);
  const [guardAction, setGuardAction] = useState("");

  const likeMutation = useMutation({
    mutationFn: async () => {
      const res = await fetchWithAuth(`/api/posts/${post.id}/like`, {
        method: "POST",
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
    },
  });

  const handleInteraction = (action: string) => {
    if (user?.isGuest) {
      setGuardAction(action);
      setShowGuard(true);
      return;
    }
    
    if (action === "like this post") {
      likeMutation.mutate();
    }
  };

  const timeAgo = (date: string) => {
    const now = new Date();
    const then = new Date(date);
    const diff = Math.floor((now.getTime() - then.getTime()) / 1000);
    if (diff < 60) return `${diff}s`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    return `${Math.floor(diff / 86400)}d`;
  };

  return (
    <>
      <GuestGuard 
        isOpen={showGuard} 
        onClose={() => setShowGuard(false)} 
        action={guardAction}
      />
      <div data-testid={`card-post-${post.id}`} className="border-b border-white/10 p-4 sm:p-6 hover:bg-white/5 transition-colors group cursor-pointer">
        <div className="flex gap-3 sm:gap-6">
          <Avatar className="w-10 h-10 sm:w-14 sm:h-14 border border-white/20 rounded-none bg-black shrink-0">
            <AvatarImage src={post.author?.avatar} className="grayscale group-hover:grayscale-0 transition-all duration-500" />
            <AvatarFallback className="rounded-none bg-neutral-900 text-white font-mono text-xs sm:text-base">{(post.author?.username || "?")[0].toUpperCase()}</AvatarFallback>
          </Avatar>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-1 sm:mb-2">
              <div className="flex items-center gap-2 sm:gap-4 flex-wrap min-w-0">
                <Link href={`/users/${post.author?.id}`}><span className="font-bold text-white hover:underline cursor-pointer text-sm sm:text-lg font-display uppercase tracking-wide truncate">{post.author?.displayName || post.author?.username}</span></Link>
                <Link href={`/users/${post.author?.id}`}><span className="text-neutral-500 text-xs font-mono hover:text-primary cursor-pointer hidden sm:inline">@{post.author?.handle || post.author?.username}</span></Link>
                <span className="text-neutral-600 text-[10px] font-mono uppercase tracking-widest border border-neutral-800 px-1.5 py-0.5">T-{timeAgo(post.createdAt)}</span>
              </div>
              <button 
                className="text-neutral-500 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-2"
                onClick={(e) => { e.stopPropagation(); handleInteraction("access post options"); }}
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>
            
            <div className="mb-3 sm:mb-4">
               <span className="inline-flex items-center px-1.5 sm:px-2 py-0.5 sm:py-1 border border-primary/40 text-[8px] sm:text-[9px] font-bold uppercase tracking-widest text-primary mb-2 sm:mb-3 bg-primary/5">
                 /{post.neighborhoodId}
               </span>
               <p className="text-sm sm:text-lg leading-relaxed whitespace-pre-wrap font-light text-neutral-300">{post.content}</p>
            </div>
            
            {post.image && (
              <div className="mb-4 sm:mb-6 overflow-hidden border border-white/10 relative group/image">
                <img src={post.image} alt="Post content" className="w-full h-auto object-cover max-h-[300px] sm:max-h-[500px] grayscale hover:grayscale-0 transition-all duration-700" />
                <div className="absolute bottom-0 left-0 right-0 h-px bg-white/20" />
                <div className="absolute top-0 left-0 bottom-0 w-px bg-white/20" />
                <div className="absolute top-0 right-0 w-2 h-2 border-r border-t border-white" />
                <div className="absolute bottom-0 left-0 w-2 h-2 border-l border-b border-white" />
              </div>
            )}
            
            <div className="flex items-center justify-between mt-3 sm:mt-6 text-neutral-500 font-mono text-[10px] sm:text-xs">
              <button 
                data-testid={`button-like-${post.id}`}
                className={cn(
                  "flex items-center gap-1.5 sm:gap-3 hover:text-primary transition-colors uppercase tracking-widest",
                  post.liked && "text-primary font-bold"
                )}
                onClick={(e) => { e.stopPropagation(); handleInteraction("like this post"); }}
              >
                <Heart className={cn("w-3.5 h-3.5 sm:w-4 sm:h-4", post.liked && "fill-current")} />
                <span>{post.likes}</span>
              </button>
              
              <button 
                className="flex items-center gap-1.5 sm:gap-3 hover:text-white transition-colors uppercase tracking-widest"
                onClick={(e) => { e.stopPropagation(); handleInteraction("reply to this post"); }}
              >
                <MessageSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>{post.replyCount}</span>
              </button>
              
              <button 
                className="flex items-center gap-1.5 sm:gap-3 hover:text-white transition-colors uppercase tracking-widest"
                onClick={(e) => { e.stopPropagation(); handleInteraction("repost this"); }}
              >
                <Repeat className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Repost</span>
              </button>
              
              <button 
                className="flex items-center gap-1.5 sm:gap-3 hover:text-white transition-colors uppercase tracking-widest"
                onClick={(e) => { e.stopPropagation(); handleInteraction("tip this post"); }}
              >
                <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Tip</span>
              </button>

              <button 
                className="flex items-center gap-1.5 sm:gap-3 hover:text-white transition-colors uppercase tracking-widest"
                onClick={(e) => { e.stopPropagation(); handleInteraction("share this"); }}
              >
                <Share className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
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

  const { data: hoodsData } = useQuery({
    queryKey: ["/api/neighborhoods"],
    queryFn: async () => {
      const res = await fetch("/api/neighborhoods");
      return res.json();
    },
  });

  const { data: postsData, isLoading } = useQuery({
    queryKey: ["/api/posts", selectedHood],
    queryFn: async () => {
      const url = selectedHood === "all" ? "/api/posts" : `/api/posts?hood=${selectedHood}`;
      const res = await fetchWithAuth(url);
      // #region agent log
      const body = await res.json();
      fetch('http://localhost:7539/ingest/5663b13c-bbc1-4f99-9143-97f22e083027',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'313c6a'},body:JSON.stringify({sessionId:'313c6a',location:'home.tsx:postsQueryFn',message:'posts response',data:{ok:res.ok,isArray:Array.isArray(body)},hypothesisId:'H2',timestamp:Date.now()})}).catch(()=>{});
      // #endregion
      if (!res.ok) return [];
      return body;
    },
  });

  const hoods = hoodsData || [];
  const allPosts = Array.isArray(postsData) ? postsData : [];

  const hoodsMap: Record<string, string> = { all: "All Signals" };
  hoods.forEach((h: any) => { hoodsMap[h.id] = h.name; });

  const currentHoodName = hoodsMap[selectedHood] || "All Feeds";

  return (
    <Layout currentHoodId={selectedHood}>
      <header className="sticky top-0 z-40 bg-background border-b border-border p-4 sm:p-6 flex items-center justify-between">
        <DropdownMenu>
          <DropdownMenuTrigger data-testid="dropdown-neighborhood" className="flex items-center gap-1 sm:gap-2 text-xl sm:text-3xl font-black font-display uppercase tracking-tight hover:text-neutral-400 transition-colors focus:outline-none">
            <span className="text-primary mr-1 sm:mr-2">/</span><span className="truncate max-w-[200px] sm:max-w-none">{currentHoodName}</span>
            <ChevronDown className="w-5 h-5 sm:w-6 sm:h-6 text-muted-foreground shrink-0" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-[200px] border-border bg-black rounded-none">
            <DropdownMenuItem onClick={() => setSelectedHood("all")} className="font-bold uppercase tracking-wider focus:bg-white focus:text-black cursor-pointer rounded-none py-3">
              All Feeds
            </DropdownMenuItem>
            {(user?.joinedHoods || []).map((hoodId: string) => (
              <DropdownMenuItem key={hoodId} onClick={() => setSelectedHood(hoodId)} className="uppercase tracking-wider focus:bg-white focus:text-black cursor-pointer rounded-none py-3">
                {hoodsMap[hoodId] || hoodId}
              </DropdownMenuItem>
            ))}
            {(!user?.joinedHoods || user.joinedHoods.length === 0) && (
              <div className="p-3 text-xs text-muted-foreground text-center font-mono uppercase">
                Join hoods to see them here
              </div>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </header>
      
      <div className="pb-20">
        {!user?.isGuest && <SurveyCard />}

        {isLoading ? (
          <div className="p-12 sm:p-20 text-center text-muted-foreground">
            <p className="font-mono text-sm animate-pulse">[LOADING TRANSMISSIONS...]</p>
          </div>
        ) : (
          <div className="divide-y divide-border border-b border-border">
            {(Array.isArray(allPosts) ? allPosts : []).map((post: any) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
        
        {!isLoading && allPosts.length === 0 && (
           <div className="p-12 sm:p-20 text-center text-muted-foreground border-b border-border">
             <p className="font-mono text-sm">[NO TRANSMISSIONS DETECTED]</p>
           </div>
        )}
        
        <div className="p-8 sm:p-12 text-center text-muted-foreground">
          <p className="font-mono text-xs uppercase tracking-widest">End of Feed</p>
        </div>
      </div>
    </Layout>
  );
}
