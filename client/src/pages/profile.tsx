import { Layout } from "@/components/layout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Zap, Calendar, Edit2, Hexagon, Heart, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user?.displayName || "");
  const [editBio, setEditBio] = useState(user?.bio || "");

  const { data: myPosts } = useQuery({
    queryKey: ["/api/posts/user", user?.id],
    queryFn: async () => {
      const res = await fetch(`/api/posts?userId=${user?.id}`, { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!user && !user.isGuest,
  });

  const updateMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ displayName: editName, bio: editBio }),
      });
      return res.json();
    },
    onSuccess: async () => {
      await refreshUser();
      setIsEditing(false);
    },
  });

  const posts = myPosts || [];

  const timeAgo = (date: string) => {
    const now = new Date();
    const then = new Date(date);
    const diff = Math.floor((now.getTime() - then.getTime()) / 1000);
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  return (
    <Layout>
      <div className="relative mb-20">
        <div className="h-48 bg-gradient-to-r from-primary/20 via-primary/10 to-background border-b border-border/50 relative overflow-hidden group">
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-40 mix-blend-overlay" />
        </div>

        <div className="absolute -bottom-16 left-6 flex flex-col sm:flex-row sm:items-end gap-4">
          <div className="relative group">
            <Avatar className="w-32 h-32 border-4 border-background shadow-xl relative overflow-hidden">
              <AvatarImage src={user?.avatar} />
              <AvatarFallback className="text-2xl font-bold">{(user?.username || "?")[0].toUpperCase()}</AvatarFallback>
            </Avatar>
          </div>
          <div className="mb-2 mt-2 sm:mt-0">
            <div className="flex items-center gap-3">
               <h1 data-testid="text-profile-name" className="text-2xl sm:text-3xl font-display font-bold text-foreground flex items-center gap-2">
                 {user?.displayName || user?.username}
               </h1>
               <Dialog open={isEditing} onOpenChange={(open) => {
                 setIsEditing(open);
                 if (open) {
                   setEditName(user?.displayName || "");
                   setEditBio(user?.bio || "");
                 }
               }}>
                 <DialogTrigger asChild>
                   <button data-testid="button-edit-profile" className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors">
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
            <div className="flex items-center gap-2 text-muted-foreground">
              <span className="font-mono text-sm">@{user?.username}</span>
              <span className="text-xs px-1.5 py-0.5 bg-muted rounded-md border border-border">ID #{user?.id}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 pb-20">
        <p className="text-muted-foreground mb-8 max-w-lg leading-relaxed">
          {user?.bio || "No bio yet. Edit your profile to add one."}
        </p>

        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="p-4 rounded-2xl border border-border/50 bg-card/50 flex flex-col items-center justify-center text-center gap-1 hover:border-primary/20 transition-colors">
            <Zap className="w-5 h-5 text-primary mb-1" />
            <div className="text-2xl font-bold font-display">{user?.balance?.toLocaleString() || 0}</div>
            <div className="text-xs text-muted-foreground tracking-wider">WozBucks</div>
          </div>
          <div className="p-4 rounded-2xl border border-border/50 bg-card/50 flex flex-col items-center justify-center text-center gap-1 hover:border-primary/20 transition-colors">
            <Hexagon className="w-5 h-5 text-primary mb-1" />
            <div className="text-2xl font-bold font-display">{user?.joinedHoods?.length || 0}</div>
            <div className="text-xs text-muted-foreground tracking-wider">Neighborhoods</div>
          </div>
          <div className="p-4 rounded-2xl border border-border/50 bg-card/50 flex flex-col items-center justify-center text-center gap-1 hover:border-primary/20 transition-colors">
            <Calendar className="w-5 h-5 text-primary mb-1" />
            <div className="text-2xl font-bold font-display">{posts.length}</div>
            <div className="text-xs text-muted-foreground tracking-wider">Posts</div>
          </div>
        </div>

        <div className="border-b border-border/50 flex gap-6 mb-6">
          {["Posts", "Likes"].map((tab, i) => (
            <button
              key={tab}
              className={cn(
                "pb-3 text-sm font-bold transition-colors relative",
                i === 0 ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab}
              {i === 0 && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {posts.map((post: any) => (
            <div key={post.id} className="p-4 rounded-2xl border border-border/50 bg-card/30">
              <p className="mb-3 text-sm leading-relaxed">{post.content}</p>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Heart className="w-3 h-3" /> {post.likes}</span>
                <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" /> {post.replyCount}</span>
                <span>{timeAgo(post.createdAt)}</span>
              </div>
            </div>
          ))}
          {posts.length === 0 && (
            <div className="p-8 text-center text-muted-foreground font-mono text-sm">[NO TRANSMISSIONS YET]</div>
          )}
        </div>
      </div>
    </Layout>
  );
}
