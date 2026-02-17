import { Layout } from "@/components/layout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, MessageSquare, Repeat, Share, MoreHorizontal, ArrowLeft, Users, CheckCircle2, Camera } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link, useRoute } from "wouter";
import { useState, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { GuestGuard } from "@/components/guest-guard";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { fetchWithAuth } from "@/lib/api";
import { useUpload } from "@/hooks/use-upload";

function PostCard({ post }: { post: any }) {
  const { user } = useAuth();
  const [showGuard, setShowGuard] = useState(false);
  const [guardAction, setGuardAction] = useState("");

  const likeMutation = useMutation({
    mutationFn: async () => {
      const res = await fetchWithAuth(`/api/posts/${post.id}/like`, { method: "POST" });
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
    if (action === "like") likeMutation.mutate();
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
      <GuestGuard isOpen={showGuard} onClose={() => setShowGuard(false)} action={guardAction} />
      <div className="border-b border-border p-6 hover:bg-white/5 transition-colors group cursor-pointer bg-background">
        <div className="flex gap-6">
          <Avatar className="w-14 h-14 border border-white/20 rounded-none bg-black">
            <AvatarImage src={post.author?.avatar} className="grayscale group-hover:grayscale-0 transition-all duration-500" />
            <AvatarFallback className="rounded-none bg-neutral-900 text-white font-mono">{(post.author?.username || "?")[0].toUpperCase()}</AvatarFallback>
          </Avatar>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-4 flex-wrap">
                <Link href={`/users/${post.author?.id}`}><span className="font-bold text-white hover:underline cursor-pointer text-lg font-display uppercase tracking-wide">{post.author?.displayName}</span></Link>
                <Link href={`/users/${post.author?.id}`}><span className="text-neutral-500 text-xs font-mono hover:text-primary cursor-pointer">@{post.author?.handle || post.author?.username}</span></Link>
                <span className="text-neutral-600 text-[10px] font-mono uppercase tracking-widest border border-neutral-800 px-2 py-0.5">T-{timeAgo(post.createdAt)}</span>
              </div>
              <button onClick={(e) => { e.stopPropagation(); }} className="text-neutral-500 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>
            
            <div className="mb-4">
               <span className="inline-flex items-center px-2 py-1 border border-primary/40 text-[9px] font-bold uppercase tracking-widest text-primary mb-3 bg-primary/5">
                 /{post.neighborhoodId}
               </span>
               <p className="text-lg leading-relaxed whitespace-pre-wrap font-light text-neutral-300">{post.content}</p>
            </div>
            
            {post.image && (
              <div className="mb-6 overflow-hidden border border-white/10 relative group/image">
                <img src={post.image} alt="Post content" className="w-full h-auto object-cover max-h-[500px] grayscale hover:grayscale-0 transition-all duration-700" />
              </div>
            )}
            
            <div className="flex items-center justify-between mt-6 text-neutral-500 pr-4 font-mono text-xs">
              <button onClick={(e) => { e.stopPropagation(); handleInteraction("like"); }}
                className={cn("flex items-center gap-3 hover:text-primary transition-colors uppercase tracking-widest", post.liked && "text-primary font-bold")}>
                <Heart className={cn("w-4 h-4", post.liked && "fill-current")} />
                <span>{post.likes} ACKS</span>
              </button>
              <button onClick={(e) => { e.stopPropagation(); handleInteraction("reply"); }}
                className="flex items-center gap-3 hover:text-white transition-colors uppercase tracking-widest">
                <MessageSquare className="w-4 h-4" />
                <span>{post.replyCount} RESP</span>
              </button>
              <button onClick={(e) => { e.stopPropagation(); handleInteraction("repost"); }}
                className="flex items-center gap-3 hover:text-white transition-colors uppercase tracking-widest">
                <Repeat className="w-4 h-4" />
                <span>ECHO</span>
              </button>
              <button onClick={(e) => { e.stopPropagation(); handleInteraction("share"); }}
                className="flex items-center gap-3 hover:text-white transition-colors uppercase tracking-widest">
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
  const { toast } = useToast();
  const { user, refreshUser } = useAuth();
  const [showGuard, setShowGuard] = useState(false);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const { uploadFile: uploadHoodCover, isUploading: isUploadingCover } = useUpload({
    onSuccess: async (response) => {
      await fetchWithAuth(`/api/neighborhoods/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ cover: response.objectPath }),
      });
      queryClient.invalidateQueries({ queryKey: ["/api/neighborhoods", id] });
    },
  });

  const handleCoverChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await uploadHoodCover(file);
  };

  const { data: hood } = useQuery({
    queryKey: ["/api/neighborhoods", id],
    queryFn: async () => {
      const res = await fetch(`/api/neighborhoods/${id}`);
      if (!res.ok) return null;
      return res.json();
    },
  });

  const { data: postsData } = useQuery({
    queryKey: ["/api/posts", id],
    queryFn: async () => {
      const res = await fetchWithAuth(`/api/posts?hood=${id}`);
      return res.json();
    },
  });

  const canEditHood = user?.role === "god" || (hood?.founderId && hood.founderId === user?.id);

  const joinMutation = useMutation({
    mutationFn: async () => {
      const joined = user?.joinedHoods?.includes(id);
      const res = await fetchWithAuth(`/api/neighborhoods/${id}/${joined ? "leave" : "join"}`, {
        method: "POST",
      });
      return res.json();
    },
    onSuccess: async () => {
      await refreshUser();
      queryClient.invalidateQueries({ queryKey: ["/api/neighborhoods"] });
      const joined = user?.joinedHoods?.includes(id);
      if (!joined) {
        toast({ title: `Joined ${hood?.name || id}`, description: "You are now a citizen of this neighborhood." });
      }
    },
  });

  const handleJoin = () => {
    if (user?.isGuest) {
      setShowGuard(true);
      return;
    }
    joinMutation.mutate();
  };

  const joined = user?.joinedHoods?.includes(id) || false;
  const postsList = postsData || [];

  if (!hood) {
    return (
      <Layout>
        <div className="p-20 text-center text-muted-foreground">
          <p className="font-mono text-sm animate-pulse">[LOADING NEIGHBORHOOD...]</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <GuestGuard isOpen={showGuard} onClose={() => setShowGuard(false)} action="join a neighborhood" />
      
      <div className="relative">
        <div className="h-48 relative overflow-hidden border-b border-border group">
           {hood.cover ? (
             <img src={hood.cover} className="w-full h-full object-cover grayscale opacity-50 hover:grayscale-0 transition-all duration-700" />
           ) : (
             <div className="w-full h-full bg-gradient-to-r from-primary/20 to-background" />
           )}
           <div className="absolute inset-0 bg-black/20" />
           <Link href="/explore">
             <div className="absolute top-4 left-4 bg-black/50 p-2 hover:bg-black transition-colors cursor-pointer border border-white/20">
               <ArrowLeft className="w-5 h-5 text-white" />
             </div>
           </Link>
           {canEditHood && (
             <>
               <button
                 data-testid="button-upload-hood-cover"
                 onClick={() => coverInputRef.current?.click()}
                 disabled={isUploadingCover}
                 className="absolute top-4 right-4 bg-black/60 hover:bg-black/80 text-white p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 text-xs"
               >
                 <Camera className="w-4 h-4" />
                 {isUploadingCover ? "Uploading..." : "Change Cover"}
               </button>
               <input ref={coverInputRef} type="file" accept="image/*" className="hidden" onChange={handleCoverChange} />
             </>
           )}
        </div>
        
        <div className="px-6 relative -mt-12 flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-6">
          <div>
            <div className="w-24 h-24 bg-black border border-border shadow-xl flex items-center justify-center text-4xl mb-4 rounded-none">
              {hood.icon}
            </div>
            <h1 data-testid="text-neighborhood-name" className="text-4xl font-display font-black uppercase tracking-tighter mb-1">{hood.name}</h1>
            <div className="flex items-center gap-2 text-muted-foreground text-xs font-mono uppercase tracking-wide">
              <Users className="w-4 h-4" />
              <span>{hood.memberCount?.toLocaleString()} CITIZENS</span>
            </div>
          </div>
          
          <button 
            data-testid="button-join-hood"
            onClick={handleJoin}
            className={cn(
              "w-full sm:w-auto px-8 py-3 font-bold transition-all flex items-center justify-center gap-2 uppercase tracking-wide text-sm border",
              joined 
                ? "bg-black text-white border-border hover:border-white" 
                : "bg-white text-black border-white hover:bg-neutral-200"
            )}
          >
            {joined ? (<><CheckCircle2 className="w-4 h-4" /> Joined</>) : "Join Neighborhood"}
          </button>
        </div>

        <div className="px-6 pb-8 border-b border-border">
          <p className="text-muted-foreground text-lg leading-relaxed max-w-2xl font-light">{hood.description}</p>
        </div>
        
        <div className="pb-20 divide-y divide-border border-b border-border">
          {postsList.map((post: any) => (
            <PostCard key={post.id} post={post} />
          ))}
          {postsList.length === 0 && (
            <div className="p-20 text-center text-muted-foreground">
              <p className="font-mono text-sm">[NO TRANSMISSIONS IN THIS NEIGHBORHOOD]</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
