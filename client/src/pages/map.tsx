import { Layout } from "@/components/layout";
import { Link } from "wouter";
import { Users, Lock, Unlock, Crown, Plus, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { fetchWithAuth } from "@/lib/api";
import { GuestGuard } from "@/components/guest-guard";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

function CreateHoodDialog() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("🏘️");
  const [accessMode, setAccessMode] = useState("open");
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await fetchWithAuth("/api/neighborhoods", {
        method: "POST",
        body: JSON.stringify({ name, description, icon, accessMode }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create neighborhood");
      }
      return res.json();
    },
    onSuccess: (hood) => {
      queryClient.invalidateQueries({ queryKey: ["/api/neighborhoods"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      toast({ title: "Neighborhood created!", description: `${hood.name} is now live.` });
      setOpen(false);
      setName("");
      setDescription("");
      setIcon("🏘️");
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const ICONS = ["🏘️", "🎮", "💻", "🎨", "🎵", "📝", "🌱", "🔧", "🚀", "⚡", "🏗️", "🎯", "🧪", "🤖", "📸", "🎬"];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          data-testid="button-create-hood"
          className="w-full bg-white text-black py-4 font-black transition-all flex items-center justify-center gap-2 uppercase tracking-widest text-xs border border-transparent hover:bg-neutral-200"
        >
          <Plus className="w-4 h-4" />
          <span>Create Hood</span>
        </button>
      </DialogTrigger>
      <DialogContent className="text-white max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display uppercase tracking-wider text-xl">Create Neighborhood</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-4">
          <div>
            <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2 block">Icon</label>
            <div className="flex flex-wrap gap-2">
              {ICONS.map(i => (
                <button
                  key={i}
                  onClick={() => setIcon(i)}
                  className={cn(
                    "w-10 h-10 flex items-center justify-center text-xl border transition-colors",
                    icon === i ? "border-white bg-white/10" : "border-border hover:border-white/50"
                  )}
                >
                  {i}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2 block">Name</label>
            <input
              data-testid="input-hood-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Pixel Artists"
              maxLength={50}
              className="w-full bg-transparent border border-border px-4 py-3 text-white placeholder:text-neutral-600 focus:border-white focus:outline-none font-mono"
            />
          </div>
          <div>
            <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2 block">Description</label>
            <textarea
              data-testid="input-hood-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this neighborhood about?"
              rows={3}
              className="w-full bg-transparent border border-border px-4 py-3 text-white placeholder:text-neutral-600 focus:border-white focus:outline-none font-mono resize-none"
            />
          </div>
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
          <button
            data-testid="button-submit-hood"
            onClick={() => createMutation.mutate()}
            disabled={!name || !description || createMutation.isPending}
            className="w-full bg-white text-black py-4 font-black uppercase tracking-widest text-xs disabled:opacity-40 hover:bg-neutral-200 transition-colors"
          >
            {createMutation.isPending ? "Creating..." : "Create Neighborhood"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function WorldMap() {
  const { user, refreshUser } = useAuth();
  const [showGuard, setShowGuard] = useState(false);
  const [search, setSearch] = useState("");
  const { toast } = useToast();

  const { data: neighborhoods, isLoading } = useQuery({
    queryKey: ["/api/neighborhoods"],
    queryFn: async () => {
      const res = await fetch("/api/neighborhoods");
      return res.json();
    },
  });

  const joinMutation = useMutation({
    mutationFn: async (hoodId: string) => {
      const res = await fetchWithAuth(`/api/neighborhoods/${hoodId}/join`, { method: "POST" });
      return res.json();
    },
    onSuccess: async () => {
      await refreshUser();
      queryClient.invalidateQueries({ queryKey: ["/api/neighborhoods"] });
      toast({ title: "Joined!", description: "Welcome to the neighborhood." });
    },
  });

  const hoods = (neighborhoods || []) as any[];
  const filtered = search
    ? hoods.filter((h: any) => h.name.toLowerCase().includes(search.toLowerCase()))
    : hoods;

  const joinedHoods = filtered.filter((h: any) => user?.joinedHoods?.includes(h.id));
  const discoverHoods = filtered.filter((h: any) => !user?.joinedHoods?.includes(h.id));

  return (
    <Layout>
      <GuestGuard isOpen={showGuard} onClose={() => setShowGuard(false)} action="interact with neighborhoods" />
      <header className="sticky top-0 z-40 glass-panel rounded-b-[20px] border-b border-white/10 p-4 sm:p-6">
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <h1 className="text-xl sm:text-3xl font-black font-display uppercase tracking-tight">
            <span className="text-primary mr-1 sm:mr-2">/</span>Neighborhoods
          </h1>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            data-testid="input-search-hoods"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search neighborhoods..."
            className="w-full glass-card rounded-[20px] border border-white/20 pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-white font-mono"
          />
        </div>
      </header>

      <div className="p-4 sm:p-6 space-y-6 sm:space-y-8 pb-20">
        {isLoading ? (
          <div className="p-20 text-center text-muted-foreground">
            <p className="font-mono text-sm animate-pulse">[SCANNING NEIGHBORHOODS...]</p>
          </div>
        ) : (
          <>
            {joinedHoods.length > 0 && (
              <section>
                <h2 className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2">
                  Your Hoods <span className="text-primary">({joinedHoods.length})</span>
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {joinedHoods.map((hood: any) => (
                    <HoodCard key={hood.id} hood={hood} joined={true} isDefault={hood.id === "gamewoz-fans"} />
                  ))}
                </div>
              </section>
            )}

            {discoverHoods.length > 0 && (
              <section>
                <h2 className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2">
                  Discover <span className="text-primary">({discoverHoods.length})</span>
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {discoverHoods.map((hood: any) => (
                    <HoodCard
                      key={hood.id}
                      hood={hood}
                      joined={false}
                      isDefault={false}
                      onJoin={() => {
                        if (user?.isGuest) {
                          setShowGuard(true);
                          return;
                        }
                        joinMutation.mutate(hood.id);
                      }}
                    />
                  ))}
                </div>
              </section>
            )}

            {hoods.length === 0 && (
              <div className="p-20 text-center text-muted-foreground glass-card rounded-[20px] border border-dashed border-white/20">
                <p className="font-mono text-sm">[NO NEIGHBORHOODS FOUND]</p>
                <p className="text-xs mt-2">Create the first one!</p>
              </div>
            )}
          </>
        )}

        {!user?.isGuest && (
          <div className="max-w-xs mx-auto">
            <CreateHoodDialog />
          </div>
        )}
      </div>
    </Layout>
  );
}

function HoodCard({ hood, joined, isDefault, onJoin }: { hood: any; joined: boolean; isDefault: boolean; onJoin?: () => void }) {
  const accessLabel = hood.accessMode === "closed" ? "CLOSED" : hood.accessMode === "invite-only" ? "INVITE" : "OPEN";
  const accessColor = hood.accessMode === "closed" ? "text-red-400 border-red-400/40" : hood.accessMode === "invite-only" ? "text-yellow-400 border-yellow-400/40" : "text-green-400 border-green-400/40";

  return (
    <Link href={`/neighborhood/${hood.id}`}>
      <div
        data-testid={`card-hood-${hood.id}`}
        className="group relative overflow-hidden glass-card rounded-[20px] border border-white/20 hover:border-white/40 transition-all cursor-pointer"
      >
        <div className="h-24 relative overflow-hidden">
          {hood.cover ? (
            <img src={hood.cover} alt={hood.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500 opacity-60" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/10 to-background" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
          <div className="absolute top-2 right-2 flex items-center gap-1">
            <span className={cn("text-[9px] px-1.5 py-0.5 border font-mono uppercase", accessColor)}>
              {accessLabel}
            </span>
          </div>
          <div className="absolute bottom-2 left-3">
            <span className="text-2xl">{hood.icon}</span>
          </div>
          {isDefault && (
            <div className="absolute top-2 left-2">
              <span className="text-[9px] px-1.5 py-0.5 border border-primary/40 text-primary font-mono uppercase bg-black/60">
                OFFICIAL
              </span>
            </div>
          )}
        </div>
        <div className="p-3">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-display font-bold text-sm uppercase tracking-wide truncate">{hood.name}</h3>
            {hood.founderId && (
              <Crown className="w-3 h-3 text-yellow-500 flex-shrink-0" />
            )}
          </div>
          <p className="text-[11px] text-muted-foreground line-clamp-1 mb-2">{hood.description}</p>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 text-muted-foreground text-[10px] font-mono">
              <Users className="w-3 h-3" />
              <span>{hood.memberCount} CITIZENS</span>
            </div>
            {!joined && onJoin && (
              <button
                data-testid={`button-join-${hood.id}`}
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); onJoin(); }}
                className="text-[10px] px-2 py-1 bg-white text-black font-bold uppercase tracking-wide hover:bg-neutral-200 transition-colors"
              >
                Join
              </button>
            )}
            {joined && (
              <span className="text-[10px] px-2 py-1 border border-border text-muted-foreground font-mono uppercase">
                Joined
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
