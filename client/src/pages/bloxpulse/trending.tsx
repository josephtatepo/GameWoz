import { useQuery } from "@tanstack/react-query";
import { Loader2, Flame, TrendingUp } from "lucide-react";
import BloxPulseLayout from "./layout";
import GameCard from "@/components/bloxpulse/game-card";

export default function Trending() {
  const { data: trending, isLoading } = useQuery({
    queryKey: ["/api/bloxpulse/trending"],
    queryFn: async () => {
      const res = await fetch("/api/bloxpulse/trending");
      return res.json();
    },
    refetchInterval: 30000,
  });

  const games = trending || [];

  return (
    <BloxPulseLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Flame className="w-6 h-6 text-orange-400" />
          <h1 className="text-2xl font-bold text-white" data-testid="text-trending-title">Trending</h1>
        </div>

        <p className="text-slate-400 text-sm">
          Games ranked by a composite score of current players, growth rate, and momentum.
        </p>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
          </div>
        ) : games.length === 0 ? (
          <div className="text-center py-20 text-slate-500">
            <TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>Collecting trend data... Check back after a few polling cycles.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {games.map((game: any, i: number) => (
              <GameCard
                key={game.universeId || game.universe_id || i}
                game={game}
                rank={i + 1}
                showTrendScore
              />
            ))}
          </div>
        )}
      </div>
    </BloxPulseLayout>
  );
}
