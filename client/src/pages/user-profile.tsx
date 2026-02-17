import { Layout } from "@/components/layout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Zap, Calendar, Hexagon, Heart, MessageSquare, ArrowLeft } from "lucide-react";
import { Link, useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { fetchWithAuth } from "@/lib/api";

export default function UserProfile() {
  const [, params] = useRoute("/users/:id");
  const userId = params?.id;

  const { data: profileUser, isLoading } = useQuery({
    queryKey: ["/api/users", userId],
    queryFn: async () => {
      const res = await fetch(`/api/users/${userId}`);
      if (!res.ok) return null;
      return res.json();
    },
    enabled: !!userId,
  });

  const { data: userPosts } = useQuery({
    queryKey: ["/api/posts/user", userId],
    queryFn: async () => {
      const res = await fetchWithAuth(`/api/posts?userId=${userId}`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!userId,
  });

  const posts = userPosts || [];

  const timeAgo = (date: string) => {
    const now = new Date();
    const then = new Date(date);
    const diff = Math.floor((now.getTime() - then.getTime()) / 1000);
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="p-20 text-center text-muted-foreground">
          <p className="font-mono text-sm animate-pulse">[LOADING CITIZEN...]</p>
        </div>
      </Layout>
    );
  }

  if (!profileUser) {
    return (
      <Layout>
        <div className="p-20 text-center text-muted-foreground">
          <p className="font-mono text-sm">[CITIZEN NOT FOUND]</p>
          <Link href="/">
            <span className="text-primary hover:underline text-sm mt-4 inline-block cursor-pointer">Return home</span>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="relative mb-20">
        <div className="h-48 border-b border-border/50 relative overflow-hidden group">
          {profileUser.coverPhoto ? (
            <img src={profileUser.coverPhoto} className="w-full h-full object-cover opacity-70" />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-primary/20 via-primary/10 to-background" />
          )}
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-40 mix-blend-overlay" />
          <Link href="/">
            <div className="absolute top-4 left-4 bg-black/50 p-2 hover:bg-black transition-colors cursor-pointer border border-white/20">
              <ArrowLeft className="w-5 h-5 text-white" />
            </div>
          </Link>
        </div>

        <div className="absolute -bottom-16 left-6 flex flex-col sm:flex-row sm:items-end gap-4">
          <div className="relative group">
            <Avatar className="w-32 h-32 border-4 border-background shadow-xl relative overflow-hidden">
              <AvatarImage src={profileUser.avatar} />
              <AvatarFallback className="text-2xl font-bold">{(profileUser.username || "?")[0].toUpperCase()}</AvatarFallback>
            </Avatar>
          </div>
          <div className="mb-2 mt-2 sm:mt-0">
            <h1 data-testid="text-user-profile-name" className="text-2xl sm:text-3xl font-display font-bold text-foreground">
              {profileUser.displayName || profileUser.username}
            </h1>
            <div className="flex items-center gap-2 text-muted-foreground flex-wrap">
              {profileUser.handle && (
                <span className="font-mono text-sm text-primary">@{profileUser.handle}</span>
              )}
              <span className="font-mono text-sm">@{profileUser.username}</span>
              <span className="text-xs px-1.5 py-0.5 bg-muted rounded-md border border-border">ID #{profileUser.id}</span>
              {profileUser.role === "god" && (
                <span className="text-xs px-1.5 py-0.5 bg-yellow-500/20 text-yellow-500 rounded-md border border-yellow-500/30 font-bold">GOD</span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 pb-20">
        <p className="text-muted-foreground mb-8 max-w-lg leading-relaxed">
          {profileUser.bio || "No bio yet."}
        </p>

        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="p-4 rounded-2xl border border-border/50 bg-card/50 flex flex-col items-center justify-center text-center gap-1 hover:border-primary/20 transition-colors">
            <Zap className="w-5 h-5 text-primary mb-1" />
            <div className="text-2xl font-bold font-display">{profileUser.balance?.toLocaleString() || 0}</div>
            <div className="text-xs text-muted-foreground tracking-wider">WozBucks</div>
          </div>
          <div className="p-4 rounded-2xl border border-border/50 bg-card/50 flex flex-col items-center justify-center text-center gap-1 hover:border-primary/20 transition-colors">
            <Hexagon className="w-5 h-5 text-primary mb-1" />
            <div className="text-2xl font-bold font-display">{profileUser.joinedHoods?.length || 0}</div>
            <div className="text-xs text-muted-foreground tracking-wider">Neighborhoods</div>
          </div>
          <div className="p-4 rounded-2xl border border-border/50 bg-card/50 flex flex-col items-center justify-center text-center gap-1 hover:border-primary/20 transition-colors">
            <Calendar className="w-5 h-5 text-primary mb-1" />
            <div className="text-2xl font-bold font-display">{posts.length}</div>
            <div className="text-xs text-muted-foreground tracking-wider">Posts</div>
          </div>
        </div>

        <div className="border-b border-border/50 flex gap-6 mb-6">
          <button className="pb-3 text-sm font-bold text-primary relative">
            Posts
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
          </button>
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
