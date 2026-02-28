import { Layout } from "@/components/layout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Zap, Calendar, Edit2, Hexagon, Heart, MessageSquare, Camera, Upload } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useRef } from "react";
import { useAuth } from "@/lib/auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { fetchWithAuth } from "@/lib/api";
import { useUpload } from "@/hooks/use-upload";

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user?.displayName || "");
  const [editBio, setEditBio] = useState(user?.bio || "");
  const [editHandle, setEditHandle] = useState(user?.handle || "");
  const [handleError, setHandleError] = useState("");
  const [activeTab, setActiveTab] = useState<"posts" | "likes">("posts");
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const { uploadFile: uploadAvatar, isUploading: isUploadingAvatar } = useUpload({
    onSuccess: async (response) => {
      await fetchWithAuth("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({ avatar: response.objectPath }),
      });
      await refreshUser();
    },
  });

  const { uploadFile: uploadCover, isUploading: isUploadingCover } = useUpload({
    onSuccess: async (response) => {
      await fetchWithAuth("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({ coverPhoto: response.objectPath }),
      });
      await refreshUser();
    },
  });

  const { data: myPosts } = useQuery({
    queryKey: ["/api/posts/user", user?.id],
    queryFn: async () => {
      const res = await fetchWithAuth(`/api/posts?userId=${user?.id}`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!user && !user.isGuest,
  });

  const { data: likedPosts } = useQuery({
    queryKey: ["/api/posts/liked"],
    queryFn: async () => {
      const res = await fetchWithAuth("/api/posts/liked");
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!user && !user.isGuest && activeTab === "likes",
  });

  const updateMutation = useMutation({
    mutationFn: async () => {
      const body: any = { displayName: editName, bio: editBio };
      if (editHandle !== (user?.handle || "")) {
        body.handle = editHandle;
      }
      const res = await fetchWithAuth("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to update");
      }
      return res.json();
    },
    onSuccess: async () => {
      await refreshUser();
      setIsEditing(false);
      setHandleError("");
    },
    onError: (err: Error) => {
      setHandleError(err.message);
    },
  });

  const posts = myPosts || [];
  const liked = likedPosts || [];
  const displayPosts = activeTab === "posts" ? posts : liked;

  const timeAgo = (date: string) => {
    const now = new Date();
    const then = new Date(date);
    const diff = Math.floor((now.getTime() - then.getTime()) / 1000);
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await uploadAvatar(file);
  };

  const handleCoverChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await uploadCover(file);
  };

  return (
    <Layout>
      <div className="relative mb-16 sm:mb-20">
        <div className="h-32 sm:h-48 bg-gradient-to-r from-primary/20 via-primary/10 to-background border-b border-border/50 relative overflow-hidden group">
          {user?.coverPhoto ? (
            <img src={user.coverPhoto} className="w-full h-full object-cover opacity-70" />
          ) : (
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-40 mix-blend-overlay" />
          )}
          <button
            data-testid="button-upload-cover"
            onClick={() => coverInputRef.current?.click()}
            disabled={isUploadingCover}
            className="absolute top-3 right-3 sm:top-4 sm:right-4 bg-black/60 hover:bg-black/80 text-white p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 text-xs"
          >
            <Camera className="w-4 h-4" />
            <span className="hidden sm:inline">{isUploadingCover ? "Uploading..." : "Change Cover"}</span>
          </button>
          <input ref={coverInputRef} type="file" accept="image/*" className="hidden" onChange={handleCoverChange} />
        </div>

        <div className="absolute -bottom-12 sm:-bottom-16 left-4 sm:left-6 flex items-end gap-3 sm:gap-4">
          <div className="relative group">
            <Avatar className="w-24 h-24 sm:w-32 sm:h-32 border-4 border-background shadow-xl relative overflow-hidden">
              <AvatarImage src={user?.avatar} />
              <AvatarFallback className="text-xl sm:text-2xl font-bold">{(user?.username || "?")[0].toUpperCase()}</AvatarFallback>
            </Avatar>
            <button
              data-testid="button-upload-avatar"
              onClick={() => avatarInputRef.current?.click()}
              disabled={isUploadingAvatar}
              className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-full"
            >
              <Upload className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </button>
            <input ref={avatarInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
          </div>
          <div className="mb-1 sm:mb-2">
            <div className="flex items-center gap-2 sm:gap-3">
               <h1 data-testid="text-profile-name" className="text-lg sm:text-2xl md:text-3xl font-display font-bold text-foreground flex items-center gap-2 truncate">
                 {user?.displayName || user?.username}
               </h1>
               <Dialog open={isEditing} onOpenChange={(open) => {
                 setIsEditing(open);
                 if (open) {
                   setEditName(user?.displayName || "");
                   setEditBio(user?.bio || "");
                   setEditHandle(user?.handle || "");
                   setHandleError("");
                 }
               }}>
                 <DialogTrigger asChild>
                   <button data-testid="button-edit-profile" className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors shrink-0">
                     <Edit2 className="w-4 h-4" />
                   </button>
                 </DialogTrigger>
                 <DialogContent className="w-[95%] sm:max-w-[425px] rounded-xl">
                   <div className="space-y-4">
                     <h2 className="text-lg font-bold">Edit Profile</h2>
                     <div className="space-y-2">
                       <label className="text-sm font-medium">Display Name</label>
                       <input
                         data-testid="input-edit-name"
                         className="w-full bg-muted/50 border border-border rounded-lg px-3 py-2"
                         value={editName}
                         onChange={(e) => setEditName(e.target.value)}
                       />
                     </div>
                     <div className="space-y-2">
                       <label className="text-sm font-medium">Handle</label>
                       <div className="flex items-center gap-1">
                         <span className="text-muted-foreground text-sm">@</span>
                         <input
                           data-testid="input-edit-handle"
                           className="w-full bg-muted/50 border border-border rounded-lg px-3 py-2 font-mono text-sm"
                           value={editHandle}
                           onChange={(e) => {
                             setEditHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""));
                             setHandleError("");
                           }}
                           placeholder="your_handle"
                           maxLength={30}
                         />
                       </div>
                       {handleError && <p className="text-xs text-red-500">{handleError}</p>}
                       <p className="text-xs text-muted-foreground">Lowercase letters, numbers, and underscores only</p>
                     </div>
                     <div className="space-y-2">
                       <label className="text-sm font-medium">Bio</label>
                       <textarea
                         data-testid="input-edit-bio"
                         className="w-full bg-muted/50 border border-border rounded-lg px-3 py-2 min-h-[100px]"
                         value={editBio}
                         onChange={(e) => setEditBio(e.target.value)}
                       />
                     </div>
                     <button
                       data-testid="button-save-profile"
                       onClick={() => updateMutation.mutate()}
                       disabled={updateMutation.isPending}
                       className="w-full bg-primary text-primary-foreground py-2 rounded-lg font-bold"
                     >
                       {updateMutation.isPending ? "Saving..." : "Save Changes"}
                     </button>
                   </div>
                 </DialogContent>
               </Dialog>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground flex-wrap">
              {user?.handle && (
                <span className="font-mono text-xs sm:text-sm text-primary">@{user.handle}</span>
              )}
              <span className="text-[10px] sm:text-xs px-1.5 py-0.5 bg-muted rounded-md border border-border">ID #{user?.id}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 sm:px-6 pb-20">
        <p className="text-muted-foreground mb-6 sm:mb-8 max-w-lg leading-relaxed text-sm sm:text-base">
          {user?.bio || "No bio yet. Edit your profile to add one."}
        </p>

        <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-6 sm:mb-8">
          <div className="p-3 sm:p-4 rounded-2xl border border-border/50 bg-card/50 flex flex-col items-center justify-center text-center gap-1 hover:border-primary/20 transition-colors">
            <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-primary mb-1" />
            <div className="text-lg sm:text-2xl font-bold font-display">{user?.balance?.toLocaleString() || 0}</div>
            <div className="text-[10px] sm:text-xs text-muted-foreground tracking-wider">WozBucks</div>
          </div>
          <div className="p-3 sm:p-4 rounded-2xl border border-border/50 bg-card/50 flex flex-col items-center justify-center text-center gap-1 hover:border-primary/20 transition-colors">
            <Hexagon className="w-4 h-4 sm:w-5 sm:h-5 text-primary mb-1" />
            <div className="text-lg sm:text-2xl font-bold font-display">{user?.joinedHoods?.length || 0}</div>
            <div className="text-[10px] sm:text-xs text-muted-foreground tracking-wider">Hoods</div>
          </div>
          <div className="p-3 sm:p-4 rounded-2xl border border-border/50 bg-card/50 flex flex-col items-center justify-center text-center gap-1 hover:border-primary/20 transition-colors">
            <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-primary mb-1" />
            <div className="text-lg sm:text-2xl font-bold font-display">{posts.length}</div>
            <div className="text-[10px] sm:text-xs text-muted-foreground tracking-wider">Posts</div>
          </div>
        </div>

        <div className="border-b border-border/50 flex gap-6 mb-6">
          {(["posts", "likes"] as const).map((tab) => (
            <button
              key={tab}
              data-testid={`tab-${tab}`}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "pb-3 text-sm font-bold transition-colors relative capitalize",
                activeTab === tab ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab}
              {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />}
            </button>
          ))}
        </div>

        <div className="space-y-3 sm:space-y-4">
          {displayPosts.map((post: any) => (
            <div key={post.id} data-testid={`card-post-${post.id}`} className="p-3 sm:p-4 rounded-2xl border border-border/50 bg-card/30">
              <p className="mb-2 sm:mb-3 text-sm leading-relaxed">{post.content}</p>
              {post.image && (
                <div className="mb-2 sm:mb-3 overflow-hidden border border-white/10 rounded-lg">
                  <img src={post.image} alt="" className="w-full h-auto object-cover max-h-[250px] sm:max-h-[300px]" />
                </div>
              )}
              <div className="flex items-center gap-3 sm:gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Heart className="w-3 h-3" /> {post.likes}</span>
                <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" /> {post.replyCount}</span>
                <span>{timeAgo(post.createdAt)}</span>
              </div>
            </div>
          ))}
          {displayPosts.length === 0 && (
            <div className="p-6 sm:p-8 text-center text-muted-foreground font-mono text-sm">
              {activeTab === "posts" ? "[NO POSTS YET]" : "[NO LIKED POSTS YET]"}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
