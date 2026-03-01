import { Layout } from "@/components/layout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Zap, Calendar, Hexagon, Heart, MessageSquare, ArrowLeft, Gift, Mail, UserPlus, UserCheck, UserX, Users, Eye } from "lucide-react";
import { Link, useRoute, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { fetchWithAuth } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { queryClient } from "@/lib/queryClient";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function UserProfile() {
  const [, params] = useRoute("/users/:id");
  const userId = params?.id;
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [showTip, setShowTip] = useState(false);
  const [tipAmount, setTipAmount] = useState("10");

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

  const { data: friendStatus } = useQuery({
    queryKey: ["/api/friends/status", userId],
    queryFn: async () => {
      const res = await fetchWithAuth(`/api/friends/status/${userId}`);
      if (!res.ok) return { status: "none", friendshipId: null, isRequester: false };
      return res.json();
    },
    enabled: !!userId && !!currentUser && !currentUser.isGuest && currentUser.id !== parseInt(userId || "0"),
  });

  const { data: followStatus } = useQuery({
    queryKey: ["/api/follow/status", userId],
    queryFn: async () => {
      const res = await fetchWithAuth(`/api/follow/status/${userId}`);
      if (!res.ok) return { isFollowing: false, isFollowedBy: false };
      return res.json();
    },
    enabled: !!userId && !!currentUser && !currentUser.isGuest && currentUser.id !== parseInt(userId || "0"),
  });

  const { data: followerData } = useQuery({
    queryKey: ["/api/followers", userId],
    queryFn: async () => {
      const res = await fetch(`/api/followers/${userId}`);
      if (!res.ok) return { followers: 0, following: 0 };
      return res.json();
    },
    enabled: !!userId,
  });

  const tipMutation = useMutation({
    mutationFn: async (amount: number) => {
      const res = await fetchWithAuth(`/api/users/${userId}/tip`, {
        method: "POST",
        body: JSON.stringify({ amount }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to tip");
      }
    },
    onSuccess: () => {
      toast({ title: "Tip sent!", description: `You tipped ${tipAmount} WozBucks` });
      setShowTip(false);
      setTipAmount("10");
      queryClient.invalidateQueries({ queryKey: ["/api/users", userId] });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
    },
    onError: (err: Error) => {
      toast({ title: "Tip failed", description: err.message, variant: "destructive" });
    },
  });

  const friendRequestMutation = useMutation({
    mutationFn: async () => {
      const res = await fetchWithAuth(`/api/friends/request/${userId}`, { method: "POST" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to send request");
      }
    },
    onSuccess: () => {
      toast({ title: "Friend request sent!" });
      queryClient.invalidateQueries({ queryKey: ["/api/friends/status", userId] });
    },
    onError: (err: Error) => {
      toast({ title: "Failed", description: err.message, variant: "destructive" });
    },
  });

  const acceptFriendMutation = useMutation({
    mutationFn: async (requestId: number) => {
      const res = await fetchWithAuth(`/api/friends/accept/${requestId}`, { method: "POST" });
      if (!res.ok) throw new Error("Failed");
    },
    onSuccess: () => {
      toast({ title: "Friend request accepted!" });
      queryClient.invalidateQueries({ queryKey: ["/api/friends/status", userId] });
      queryClient.invalidateQueries({ queryKey: ["/api/friends"] });
    },
  });

  const removeFriendMutation = useMutation({
    mutationFn: async () => {
      const res = await fetchWithAuth(`/api/friends/${userId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed");
    },
    onSuccess: () => {
      toast({ title: "Unfriended" });
      queryClient.invalidateQueries({ queryKey: ["/api/friends/status", userId] });
      queryClient.invalidateQueries({ queryKey: ["/api/friends"] });
    },
  });

  const followMutation = useMutation({
    mutationFn: async () => {
      const res = await fetchWithAuth(`/api/follow/${userId}`, { method: "POST" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed");
      }
    },
    onSuccess: () => {
      toast({ title: "Following!" });
      queryClient.invalidateQueries({ queryKey: ["/api/follow/status", userId] });
      queryClient.invalidateQueries({ queryKey: ["/api/followers", userId] });
    },
    onError: (err: Error) => {
      toast({ title: "Failed", description: err.message, variant: "destructive" });
    },
  });

  const unfollowMutation = useMutation({
    mutationFn: async () => {
      const res = await fetchWithAuth(`/api/follow/${userId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed");
    },
    onSuccess: () => {
      toast({ title: "Unfollowed" });
      queryClient.invalidateQueries({ queryKey: ["/api/follow/status", userId] });
      queryClient.invalidateQueries({ queryKey: ["/api/followers", userId] });
    },
  });

  const posts = userPosts || [];
  const isOwnProfile = currentUser && currentUser.id === parseInt(userId || "0");
  const canInteract = currentUser && !currentUser.isGuest && !isOwnProfile;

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
          <p className="text-sm animate-pulse">Loading profile...</p>
        </div>
      </Layout>
    );
  }

  if (!profileUser) {
    return (
      <Layout>
        <div className="p-20 text-center text-muted-foreground">
          <p className="text-sm">User not found</p>
          <Link href="/">
            <span className="text-primary hover:underline text-sm mt-4 inline-block cursor-pointer">Return home</span>
          </Link>
        </div>
      </Layout>
    );
  }

  const renderFriendButton = () => {
    if (!canInteract || !friendStatus) return null;
    const { status, friendshipId, isRequester } = friendStatus;

    if (status === "accepted") {
      return (
        <button
          data-testid="button-unfriend"
          onClick={() => removeFriendMutation.mutate()}
          disabled={removeFriendMutation.isPending}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-green-500/30 bg-green-500/10 text-green-400 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/30 transition-colors cursor-pointer text-sm font-bold group"
        >
          <UserCheck className="w-4 h-4 group-hover:hidden" />
          <UserX className="w-4 h-4 hidden group-hover:block" />
          <span className="group-hover:hidden">Friends</span>
          <span className="hidden group-hover:block">Unfriend</span>
        </button>
      );
    }

    if (status === "pending" && isRequester) {
      return (
        <button
          disabled
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-400 text-sm font-bold opacity-70"
        >
          <UserPlus className="w-4 h-4" />
          Request Sent
        </button>
      );
    }

    if (status === "pending" && !isRequester) {
      return (
        <button
          data-testid="button-accept-friend"
          onClick={() => acceptFriendMutation.mutate(friendshipId)}
          disabled={acceptFriendMutation.isPending}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer text-sm font-bold"
        >
          <UserCheck className="w-4 h-4" />
          Accept Request
        </button>
      );
    }

    return (
      <button
        data-testid="button-add-friend"
        onClick={() => friendRequestMutation.mutate()}
        disabled={friendRequestMutation.isPending}
        className="flex items-center gap-2 px-4 py-2 rounded-xl border border-primary/30 bg-primary/5 text-primary hover:bg-primary/10 transition-colors cursor-pointer text-sm font-bold"
      >
        <UserPlus className="w-4 h-4" />
        {friendRequestMutation.isPending ? "Sending..." : "Add Friend"}
      </button>
    );
  };

  const renderFollowButton = () => {
    if (!canInteract || !followStatus) return null;

    if (followStatus.isFollowing) {
      return (
        <button
          data-testid="button-unfollow"
          onClick={() => unfollowMutation.mutate()}
          disabled={unfollowMutation.isPending}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-400 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/30 transition-colors cursor-pointer text-sm font-bold group"
        >
          <Eye className="w-4 h-4" />
          <span className="group-hover:hidden">Following</span>
          <span className="hidden group-hover:block">Unfollow</span>
        </button>
      );
    }

    return (
      <button
        data-testid="button-follow"
        onClick={() => followMutation.mutate()}
        disabled={followMutation.isPending}
        className="flex items-center gap-2 px-4 py-2 rounded-xl border border-sky-500/30 bg-sky-500/5 text-sky-400 hover:bg-sky-500/10 transition-colors cursor-pointer text-sm font-bold"
      >
        <Eye className="w-4 h-4" />
        {followMutation.isPending ? "..." : "Follow"}
      </button>
    );
  };

  return (
    <Layout>
      <div className="relative mb-16 sm:mb-20">
        <div className="h-32 sm:h-48 border-b border-border/50 relative overflow-hidden group">
          {profileUser.coverPhoto ? (
            <img src={profileUser.coverPhoto} className="w-full h-full object-cover opacity-70" />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-primary/20 via-primary/10 to-background" />
          )}
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-40 mix-blend-overlay" />
          <Link href="/">
            <div className="absolute top-3 left-3 sm:top-4 sm:left-4 bg-black/50 p-2 rounded-lg hover:bg-black transition-colors cursor-pointer border border-white/20">
              <ArrowLeft className="w-5 h-5 text-white" />
            </div>
          </Link>
        </div>

        <div className="absolute -bottom-12 sm:-bottom-16 left-4 sm:left-6 flex items-end gap-3 sm:gap-4">
          <div className="relative group">
            <Avatar className="w-24 h-24 sm:w-32 sm:h-32 border-4 border-background shadow-xl relative overflow-hidden">
              <AvatarImage src={profileUser.avatar} />
              <AvatarFallback className="text-xl sm:text-2xl font-bold">{(profileUser.username || "?")[0].toUpperCase()}</AvatarFallback>
            </Avatar>
          </div>
          <div className="mb-1 sm:mb-2">
            <h1 data-testid="text-user-profile-name" className="text-lg sm:text-2xl md:text-3xl font-display font-bold text-foreground truncate">
              {profileUser.displayName || profileUser.username}
            </h1>
            <div className="flex items-center gap-2 text-muted-foreground flex-wrap">
              {profileUser.handle && (
                <span className="font-mono text-xs sm:text-sm text-primary">@{profileUser.handle}</span>
              )}
              <span className="text-[10px] sm:text-xs px-1.5 py-0.5 bg-muted rounded-md border border-border">ID #{profileUser.id}</span>
              {profileUser.role === "god" && (
                <span className="text-[10px] sm:text-xs px-1.5 py-0.5 bg-yellow-500/20 text-yellow-500 rounded-md border border-yellow-500/30 font-bold">GOD</span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 sm:px-6 pb-20">
        {canInteract && (
          <div className="mb-6 flex flex-wrap gap-2">
            {renderFriendButton()}
            {renderFollowButton()}
            {friendStatus?.status === "accepted" && (
              <button
                data-testid="button-message-user"
                onClick={() => navigate(`/messages?to=${profileUser.id}`)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border/50 bg-card/50 text-foreground hover:bg-card/80 transition-colors cursor-pointer text-sm font-bold"
              >
                <Mail className="w-4 h-4" />
                Message
              </button>
            )}
            {showTip ? (
              <div className="w-full p-3 sm:p-4 rounded-2xl border border-primary/30 bg-primary/5 space-y-3">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-xs font-bold text-primary">Tip WozBucks</span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {[10, 25, 50, 100].map((amt) => (
                    <button
                      key={amt}
                      data-testid={`button-tip-${amt}`}
                      onClick={() => setTipAmount(String(amt))}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors cursor-pointer ${
                        tipAmount === String(amt) ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-primary/50"
                      }`}
                    >
                      {amt}
                    </button>
                  ))}
                  <input
                    data-testid="input-tip-custom"
                    type="number"
                    value={tipAmount}
                    onChange={(e) => setTipAmount(e.target.value)}
                    className="w-20 px-2 py-1.5 text-xs font-mono bg-muted/30 border border-border rounded-lg focus:outline-none focus:border-primary"
                    min="1"
                    max="10000"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    data-testid="button-send-tip"
                    onClick={() => tipMutation.mutate(parseInt(tipAmount))}
                    disabled={!tipAmount || parseInt(tipAmount) < 1 || tipMutation.isPending}
                    className="px-4 py-1.5 bg-primary text-primary-foreground text-xs font-bold rounded-lg hover:bg-primary/90 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {tipMutation.isPending ? "..." : "Send"}
                  </button>
                  <button
                    onClick={() => setShowTip(false)}
                    className="px-2 py-1.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                data-testid="button-tip-user"
                onClick={() => setShowTip(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-primary/30 bg-primary/5 text-primary hover:bg-primary/10 transition-colors cursor-pointer text-sm font-bold"
              >
                <Gift className="w-4 h-4" />
                Tip
              </button>
            )}
          </div>
        )}

        <p className="text-muted-foreground mb-4 max-w-lg leading-relaxed text-sm sm:text-base">
          {profileUser.bio || "No bio yet."}
        </p>

        {profileUser.builderType && (
          <div className="mb-4 flex items-center gap-2">
            <span className="text-xs px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 font-medium capitalize">
              {profileUser.builderType}
            </span>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
          {profileUser.showWozBucks !== false && (
            <div className="p-3 sm:p-4 rounded-2xl border border-border/50 bg-card/50 flex flex-col items-center justify-center text-center gap-1 hover:border-primary/20 transition-colors">
              <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-primary mb-1" />
              <div data-testid="text-user-balance" className="text-lg sm:text-2xl font-bold font-display">{profileUser.balance?.toLocaleString() || 0}</div>
              <div className="text-[10px] sm:text-xs text-muted-foreground">WozBucks</div>
            </div>
          )}
          <div className="p-3 sm:p-4 rounded-2xl border border-border/50 bg-card/50 flex flex-col items-center justify-center text-center gap-1 hover:border-primary/20 transition-colors">
            <Users className="w-4 h-4 sm:w-5 sm:h-5 text-primary mb-1" />
            <div className="text-lg sm:text-2xl font-bold font-display">{followerData?.followers || 0}</div>
            <div className="text-[10px] sm:text-xs text-muted-foreground">Followers</div>
          </div>
          <div className="p-3 sm:p-4 rounded-2xl border border-border/50 bg-card/50 flex flex-col items-center justify-center text-center gap-1 hover:border-primary/20 transition-colors">
            <Eye className="w-4 h-4 sm:w-5 sm:h-5 text-primary mb-1" />
            <div className="text-lg sm:text-2xl font-bold font-display">{followerData?.following || 0}</div>
            <div className="text-[10px] sm:text-xs text-muted-foreground">Following</div>
          </div>
          <div className="p-3 sm:p-4 rounded-2xl border border-border/50 bg-card/50 flex flex-col items-center justify-center text-center gap-1 hover:border-primary/20 transition-colors">
            <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-primary mb-1" />
            <div className="text-lg sm:text-2xl font-bold font-display">{posts.length}</div>
            <div className="text-[10px] sm:text-xs text-muted-foreground">Posts</div>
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
            <div className="p-8 text-center text-muted-foreground text-sm">No posts yet</div>
          )}
        </div>
      </div>
    </Layout>
  );
}
