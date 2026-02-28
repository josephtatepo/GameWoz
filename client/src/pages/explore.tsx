import { Layout } from "@/components/layout";
import { Search, Users, Crown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { useState } from "react";

export default function Explore() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");

  const { data: neighborhoods } = useQuery({
    queryKey: ["/api/neighborhoods"],
    queryFn: async () => {
      const res = await fetch("/api/neighborhoods");
      return res.json();
    },
  });

  const hoods = (neighborhoods || []) as any[];
  const filtered = search
    ? hoods.filter((h: any) => h.name.toLowerCase().includes(search.toLowerCase()) || h.description.toLowerCase().includes(search.toLowerCase()))
    : hoods;

  return (
    <Layout>
      <header className="sticky top-0 z-40 glass-panel rounded-b-[20px] border-b border-white/10 p-4 sm:p-6">
        <h1 className="text-xl sm:text-3xl font-black font-display uppercase tracking-tight mb-3 sm:mb-4">
          <span className="text-primary mr-1 sm:mr-2">/</span>Explore
        </h1>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            data-testid="input-search-explore"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search neighborhoods..."
            className="w-full glass-card rounded-[20px] border border-white/20 pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-white font-mono"
          />
        </div>
      </header>

      <div className="p-4 sm:p-6 space-y-4 pb-20">
        {filtered.map((hood: any) => (
          <Link key={hood.id} href={`/neighborhood/${hood.id}`}>
            <div
              data-testid={`card-hood-${hood.id}`}
              className="group relative overflow-hidden glass-card rounded-[20px] border border-white/20 hover:border-white/40 transition-all cursor-pointer"
            >
              <div className="h-32 relative overflow-hidden">
                {hood.cover ? (
                  <img src={hood.cover} alt={hood.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500 opacity-60" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-primary/10 to-background" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <div className="absolute bottom-3 left-4 flex items-center gap-3">
                  <span className="text-3xl">{hood.icon}</span>
                  <div>
                    <h3 className="font-display font-bold text-lg uppercase tracking-wide text-white">{hood.name}</h3>
                    <div className="flex items-center gap-2 text-[10px] text-white/60 font-mono">
                      <Users className="w-3 h-3" />
                      <span>{hood.memberCount} CITIZENS</span>
                      {hood.founderId === user?.id && <Crown className="w-3 h-3 text-yellow-500" />}
                    </div>
                  </div>
                </div>
                <div className="absolute top-3 right-3">
                  <span className={cn(
                    "text-[9px] px-1.5 py-0.5 border font-mono uppercase",
                    hood.accessMode === "closed" ? "text-red-400 border-red-400/40" : "text-green-400 border-green-400/40"
                  )}>
                    {(hood.accessMode || "open").toUpperCase()}
                  </span>
                </div>
              </div>
              <div className="p-4">
                <p className="text-sm text-muted-foreground line-clamp-2">{hood.description}</p>
              </div>
            </div>
          </Link>
        ))}
        {filtered.length === 0 && (
          <div className="p-20 text-center text-muted-foreground border border-dashed border-border">
            <p className="font-mono text-sm">[NO NEIGHBORHOODS FOUND]</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
