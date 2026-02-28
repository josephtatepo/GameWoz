import { Layout } from "@/components/layout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, MessageSquare, Repeat, Share, MoreHorizontal, ArrowLeft, Users, CheckCircle2, Camera, Settings, Lock, Unlock, X, UserMinus, Shield } from "lucide-react";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const DEFAULT_HOOD = "gamewoz-fans";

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
      <div className="border-b border-white/10 p-4 sm:p-6 hover:bg-white/5 transition-colors group cursor-pointer glass-card rounded-[20px] mx-2 my-1">
        <div className="flex gap-3 sm:gap-6">
          <Avatar className="w-10 h-10 sm:w-14 sm:h-14 border border-white/20 rounded-none bg-black shrink-0">
            <AvatarImage src={post.author?.avatar} className="grayscale group-hover:grayscale-0 transition-all duration-500" />
            <AvatarFallback className="rounded-none bg-neutral-900 text-white font-mono text-xs sm:text-base">{(post.author?.username || "?")[0].toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-1 sm:mb-2">
              <div className="flex items-center gap-2 sm:gap-4 flex-wrap min-w-0">
                <Link href={`/users/${post.author?.id}`}><span className="font-bold text-white hover:underline cursor-pointer text-sm sm:text-lg font-display uppercase tracking-wide truncate">{post.author?.displayName}</span></Link>
                <Link href={`/users/${post.author?.id}`}><span className="text-neutral-500 text-xs font-mono hover:text-primary cursor-pointer hidden sm:inline">@{post.author?.handle || post.author?.username}</span></Link>
                <span className="text-neutral-600 text-[10px] font-mono uppercase tracking-widest border border-neutral-800 px-1.5 py-0.5">T-{timeAgo(post.createdAt)}</span>
              </div>
              <button onClick={(e) => { e.stopPropagation(); }} className="text-neutral-500 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-2">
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
              </div>
            )}
            <div className="flex items-center justify-between mt-3 sm:mt-6 text-neutral-500 font-mono text-[10px] sm:text-xs">
              <button onClick={(e) => { e.stopPropagation(); handleInteraction("like"); }}
                className={cn("flex items-center gap-1.5 sm:gap-3 hover:text-primary transition-colors uppercase tracking-widest", post.liked && "text-primary font-bold")}>
                <Heart className={cn("w-3.5 h-3.5 sm:w-4 sm:h-4", post.liked && "fill-current")} />
                <span>{post.likes}</span>
              </button>
              <button onClick={(e) => { e.stopPropagation(); handleInteraction("reply"); }}
                className="flex items-center gap-1.5 sm:gap-3 hover:text-white transition-colors uppercase tracking-widest">
                <MessageSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>{post.replyCount}</span>
              </button>
              <button onClick={(e) => { e.stopPropagation(); handleInteraction("repost"); }}
                className="flex items-center gap-1.5 sm:gap-3 hover:text-white transition-colors uppercase tracking-widest">
                <Repeat className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Repost</span>
              </button>
              <button onClick={(e) => { e.stopPropagation(); handleInteraction("share"); }}
                className="flex items-center gap-1.5 sm:gap-3 hover:text-white transition-colors uppercase tracking-widest">
                <Share className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function ConfigureHoodModal({ hood, open, onClose }: { hood: any; open: boolean; onClose: () => void }) {
  const [name, setName] = useState(hood?.name || "");
  const [description, setDescription] = useState(hood?.description || "");
  const [accessMode, setAccessMode] = useState(hood?.accessMode || "open");
  const [tab, setTab] = useState<"settings" | "members">("settings");
  const { toast } = useToast();

  const { data: members } = useQuery({
    queryKey: ["/api/neighborhoods", hood?.id, "members"],
    queryFn: async () => {
      const res = await fetch(`/api/neighborhoods/${hood?.id}/members`);
      return res.json();
    },
    enabled: !!hood && open && tab === "members",
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const res = await fetchWithAuth(`/api/neighborhoods/${hood.id}`, {
        method: "PATCH",
        body: JSON.stringify({ name, description, accessMode }),
      });
      if (!res.ok) throw new Error("Failed to save");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/neighborhoods"] });
      toast({ title: "Settings saved" });
      onClose();
    },
  });

  const kickMutation = useMutation({
    mutationFn: async (userId: number) => {
      const res = await fetchWithAuth(`/api/neighborhoods/${hood.id}/kick`, {
        method: "POST",
        body: JSON.stringify({ userId }),
      });
      if (!res.ok) throw new Error("Failed to kick");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/neighborhoods", hood?.id, "members"] });
      queryClient.invalidateQueries({ queryKey: ["/api/neighborhoods"] });
      toast({ title: "Member removed" });
    },
  });

  const isDefaultHood = hood?.id === DEFAULT_HOOD;

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
      <DialogContent className="text-white max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display uppercase tracking-wider text-xl flex items-center gap-2">
            <Settings className="w-5 h-5" /> Configure {hood?.name}
          </DialogTitle>
        </DialogHeader>

        <div className="flex gap-2 border-b border-border mb-4">
          <button
            onClick={() => setTab("settings")}
            className={cn(
              "px-4 py-2 text-xs font-mono uppercase tracking-widest transition-colors",
              tab === "settings" ? "text-white border-b-2 border-white" : "text-neutral-500 hover:text-white"
            )}
          >
            Settings
          </button>
          <button
            onClick={() => setTab("members")}
            className={cn(
              "px-4 py-2 text-xs font-mono uppercase tracking-widest transition-colors",
              tab === "members" ? "text-white border-b-2 border-white" : "text-neutral-500 hover:text-white"
            )}
          >
            Members
          </button>
        </div>

        {tab === "settings" ? (
          <div className="space-y-4">
            <div>
              <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2 block">Name</label>
              <input
                data-testid="input-config-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={50}
                className="w-full bg-transparent border border-border px-4 py-3 text-white focus:border-white focus:outline-none font-mono"
              />
            </div>
            <div>
              <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2 block">Description</label>
              <textarea
                data-testid="input-config-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full bg-transparent border border-border px-4 py-3 text-white focus:border-white focus:outline-none font-mono resize-none"
              />
            </div>
            {!isDefaultHood && (
              <div>
                <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2 block">Access</label>
                <div className="flex gap-2">
                  {[
                    { value: "open", label: "Open", icon: Unlock },
                    { value: "closed", label: "Closed", icon: Lock },
                  ].map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => setAccessMode(opt.value)}
                      className={cn(
                        "flex-1 flex items-center justify-center gap-2 py-3 border text-xs font-bold uppercase tracking-widest transition-colors",
                        accessMode === opt.value
                          ? "bg-white text-black border-white"
                          : "border-border text-neutral-400 hover:border-white/50"
                      )}
                    >
                      <opt.icon className="w-3 h-3" />
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <button
              data-testid="button-save-config"
              onClick={() => saveMutation.mutate()}
              disabled={saveMutation.isPending}
              className="w-full bg-white text-black py-4 font-black uppercase tracking-widest text-xs disabled:opacity-40 hover:bg-neutral-200 transition-colors"
            >
              {saveMutation.isPending ? "Saving..." : "Save Settings"}
            </button>
          </div>
        ) : (
          <div className="space-y-1 max-h-[400px] overflow-y-auto">
            {(members || []).map((member: any) => (
              <div key={member.id} className="flex items-center gap-3 py-3 px-2 border-b border-border/50 hover:bg-white/5">
                <Avatar className="w-8 h-8 rounded-none">
                  <AvatarImage src={member.avatar} />
                  <AvatarFallback className="rounded-none bg-neutral-900 text-white font-mono text-xs">
                    {(member.username || "?")[0].toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold truncate">{member.displayName}</div>
                  <div className="text-[10px] text-muted-foreground font-mono">@{member.handle || member.username}</div>
                </div>
                {member.id === hood?.founderId && (
                  <span className="text-[9px] px-1.5 py-0.5 border border-yellow-500/40 text-yellow-500 font-mono uppercase">Owner</span>
                )}
                {member.role === "god" && (
                  <Shield className="w-3 h-3 text-primary" />
                )}
                {!isDefaultHood && member.id !== hood?.founderId && member.role !== "god" && (
                  <button
                    onClick={() => kickMutation.mutate(member.id)}
                    className="text-red-400 hover:text-red-300 transition-colors p-1"
                    title="Remove member"
                  >
                    <UserMinus className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
            {(!members || members.length === 0) && (
              <div className="p-8 text-center text-muted-foreground font-mono text-xs">
                No members found
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default function Neighborhood() {
  const [match, params] = useRoute("/neighborhood/:id");
  const id = params?.id || "systems";
  const { toast } = useToast();
  const { user, refreshUser } = useAuth();
  const [showGuard, setShowGuard] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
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
  const isDefaultHood = id === DEFAULT_HOOD;

  const joinMutation = useMutation({
    mutationFn: async () => {
      const joined = user?.joinedHoods?.includes(id);
      if (joined && isDefaultHood) {
        throw new Error("Cannot leave the official GameWoz Fans hub");
      }
      const res = await fetchWithAuth(`/api/neighborhoods/${id}/${joined ? "leave" : "join"}`, {
        method: "POST",
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed");
      }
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
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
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
      {canEditHood && <ConfigureHoodModal hood={hood} open={showConfig} onClose={() => setShowConfig(false)} />}

      <div className="relative">
        <div className="h-32 sm:h-48 relative overflow-hidden glass-card rounded-[20px] border border-white/20 group">
           {hood.cover ? (
             <img src={hood.cover} className="w-full h-full object-cover grayscale opacity-50 hover:grayscale-0 transition-all duration-700" />
           ) : (
             <div className="w-full h-full bg-gradient-to-r from-primary/20 to-background" />
           )}
           <div className="absolute inset-0 bg-black/20" />
           <Link href="/map">
             <div className="absolute top-4 left-4 bg-black/50 p-2 hover:bg-black transition-colors cursor-pointer border border-white/20">
               <ArrowLeft className="w-5 h-5 text-white" />
             </div>
           </Link>
           <div className="absolute top-4 right-4 flex items-center gap-2">
             {canEditHood && (
               <>
                 <button
                   data-testid="button-config-hood"
                   onClick={() => setShowConfig(true)}
                   className="bg-black/60 hover:bg-black/80 text-white p-2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 text-xs"
                 >
                   <Settings className="w-4 h-4" />
                   Configure
                 </button>
                 <button
                   data-testid="button-upload-hood-cover"
                   onClick={() => coverInputRef.current?.click()}
                   disabled={isUploadingCover}
                   className="bg-black/60 hover:bg-black/80 text-white p-2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 text-xs"
                 >
                   <Camera className="w-4 h-4" />
                   {isUploadingCover ? "..." : "Cover"}
                 </button>
                 <input ref={coverInputRef} type="file" accept="image/*" className="hidden" onChange={handleCoverChange} />
               </>
             )}
           </div>
        </div>

        <div className="px-4 sm:px-6 relative -mt-10 sm:-mt-12 flex flex-col sm:flex-row sm:items-end justify-between mb-6 sm:mb-8 gap-4 sm:gap-6">
          <div>
            <div className="w-16 h-16 sm:w-24 sm:h-24 glass-card border border-white/20 shadow-xl flex items-center justify-center text-2xl sm:text-4xl mb-3 sm:mb-4 rounded-[20px]">
              {hood.icon}
            </div>
            <h1 data-testid="text-neighborhood-name" className="text-2xl sm:text-4xl font-display font-black uppercase tracking-tighter mb-1">{hood.name}</h1>
            <div className="flex items-center gap-3 text-muted-foreground text-xs font-mono uppercase tracking-wide">
              <div className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                <span>{hood.memberCount?.toLocaleString()} CITIZENS</span>
              </div>
              <span className={cn(
                "px-1.5 py-0.5 border text-[9px]",
                hood.accessMode === "closed" ? "text-red-400 border-red-400/40" : "text-green-400 border-green-400/40"
              )}>
                {(hood.accessMode || "open").toUpperCase()}
              </span>
              {isDefaultHood && (
                <span className="px-1.5 py-0.5 border border-primary/40 text-primary text-[9px]">
                  OFFICIAL HUB
                </span>
              )}
            </div>
          </div>

          {isDefaultHood && joined ? (
            <div className="w-full sm:w-auto px-8 py-3 rounded-[20px] glass-card border border-white/20 text-muted-foreground text-sm uppercase tracking-wide text-center font-mono">
              Official hub — can't leave!
            </div>
          ) : (
            <button
              data-testid="button-join-hood"
              onClick={handleJoin}
              className={cn(
                "w-full sm:w-auto px-8 py-3 rounded-[20px] font-bold transition-all flex items-center justify-center gap-2 uppercase tracking-wide text-sm border",
                joined
                  ? "glass-card text-white border-white/20 hover:border-white"
                  : "bg-white text-black border-white hover:bg-neutral-200"
              )}
            >
              {joined ? (<><CheckCircle2 className="w-4 h-4" /> Joined</>) : "Join Neighborhood"}
            </button>
          )}
        </div>

        <div className="px-4 sm:px-6 pb-6 sm:pb-8 border-b border-white/10">
          <p className="text-muted-foreground text-sm sm:text-lg leading-relaxed max-w-2xl font-light">{hood.description}</p>
        </div>

        <div className="pb-20 divide-y divide-white/10 border-b border-white/10">
          {postsList.map((post: any) => (
            <PostCard key={post.id} post={post} />
          ))}
          {postsList.length === 0 && (
            <div className="p-20 text-center text-muted-foreground glass-card rounded-[20px] border border-white/10 mx-4">
              <p className="font-mono text-sm">[NO TRANSMISSIONS IN THIS NEIGHBORHOOD]</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
