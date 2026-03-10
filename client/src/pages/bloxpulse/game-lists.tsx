import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronUp, ChevronDown, Loader2, Users, Eye, Heart, ThumbsUp } from "lucide-react";
import { Link } from "wouter";
import BloxPulseLayout from "./layout";
import { formatNumber } from "@/components/bloxpulse/game-card";

type SortField = "ccu" | "visits" | "favorites" | "ratio";

const sortOptions: { key: SortField; label: string; icon: any }[] = [
  { key: "ccu", label: "Players", icon: Users },
  { key: "visits", label: "Visits", icon: Eye },
  { key: "favorites", label: "Favorites", icon: Heart },
  { key: "ratio", label: "Likes", icon: ThumbsUp },
];

export default function GameLists() {
  const [sort, setSort] = useState<SortField>("ccu");
  const [page, setPage] = useState(1);
  const limit = 20;

  const { data, isLoading } = useQuery({
    queryKey: ["/api/bloxpulse/rankings", sort, page],
    queryFn: async () => {
      const res = await fetch(`/api/bloxpulse/rankings?sort=${sort}&page=${page}&limit=${limit}`);
      return res.json();
    },
    refetchInterval: 30000,
  });

  const games = data?.games || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / limit);

  const handleSort = (field: SortField) => {
    setSort(field);
    setPage(1);
  };

  return (
    <BloxPulseLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white" data-testid="text-game-lists-title">Game Lists</h1>
          <div className="flex gap-2">
            {sortOptions.map((opt) => (
              <button
                key={opt.key}
                data-testid={`sort-${opt.key}`}
                onClick={() => handleSort(opt.key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  sort === opt.key
                    ? "bg-blue-500/20 text-blue-400"
                    : "text-slate-500 hover:text-white hover:bg-slate-700/30"
                }`}
              >
                <opt.icon className="w-3.5 h-3.5" />
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
          </div>
        ) : (
          <div className="bg-[#161b2e] border border-slate-700/30 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full" data-testid="rankings-table">
                <thead>
                  <tr className="border-b border-slate-700/30">
                    <th className="text-left text-xs font-medium text-slate-500 uppercase px-4 py-3 w-12">#</th>
                    <th className="text-left text-xs font-medium text-slate-500 uppercase px-4 py-3">Game</th>
                    <th className="text-right text-xs font-medium text-slate-500 uppercase px-4 py-3">
                      <button onClick={() => handleSort("ccu")} className="flex items-center gap-1 ml-auto">
                        Players {sort === "ccu" && <ChevronDown className="w-3 h-3" />}
                      </button>
                    </th>
                    <th className="text-right text-xs font-medium text-slate-500 uppercase px-4 py-3 hidden md:table-cell">
                      <button onClick={() => handleSort("visits")} className="flex items-center gap-1 ml-auto">
                        Visits {sort === "visits" && <ChevronDown className="w-3 h-3" />}
                      </button>
                    </th>
                    <th className="text-right text-xs font-medium text-slate-500 uppercase px-4 py-3 hidden lg:table-cell">
                      <button onClick={() => handleSort("favorites")} className="flex items-center gap-1 ml-auto">
                        Favs {sort === "favorites" && <ChevronDown className="w-3 h-3" />}
                      </button>
                    </th>
                    <th className="text-right text-xs font-medium text-slate-500 uppercase px-4 py-3 hidden lg:table-cell">
                      <button onClick={() => handleSort("ratio")} className="flex items-center gap-1 ml-auto">
                        Likes {sort === "ratio" && <ChevronDown className="w-3 h-3" />}
                      </button>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {games.map((game: any, i: number) => {
                    const uid = game.universeId || game.universe_id;
                    const icon = game.iconUrl || game.icon_url || "";
                    const playing = game.currentPlaying || game.current_playing || 0;
                    const creator = game.creatorName || game.creator_name || "";
                    const visits = game.visits || 0;
                    const favs = game.favorites || 0;
                    const up = game.upVotes || game.up_votes || 0;
                    const down = game.downVotes || game.down_votes || 0;
                    const ratio = up + down > 0 ? Math.round((up / (up + down)) * 100) : 0;

                    return (
                      <tr
                        key={uid}
                        data-testid={`game-row-${uid}`}
                        className="border-b border-slate-700/20 hover:bg-slate-700/10 transition-colors"
                      >
                        <td className="px-4 py-3 text-slate-500 font-mono text-sm">
                          {(page - 1) * limit + i + 1}
                        </td>
                        <td className="px-4 py-3">
                          <Link href={`/bloxpulse/game/${uid}`} className="flex items-center gap-3 hover:opacity-80">
                            <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-800 shrink-0">
                              {icon ? (
                                <img src={icon} alt={game.name} className="w-full h-full object-cover" loading="lazy" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-600 font-bold">
                                  {(game.name || "?").charAt(0)}
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="text-white text-sm font-medium truncate">{game.name}</div>
                              <div className="text-slate-500 text-xs truncate">{creator}</div>
                            </div>
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-right text-green-400 font-mono text-sm font-medium">
                          {formatNumber(playing)}
                        </td>
                        <td className="px-4 py-3 text-right text-slate-300 font-mono text-sm hidden md:table-cell">
                          {formatNumber(visits)}
                        </td>
                        <td className="px-4 py-3 text-right text-slate-300 font-mono text-sm hidden lg:table-cell">
                          {formatNumber(favs)}
                        </td>
                        <td className="px-4 py-3 text-right hidden lg:table-cell">
                          <span className={`font-mono text-sm ${ratio >= 80 ? "text-green-400" : ratio >= 50 ? "text-amber-400" : "text-red-400"}`}>
                            {ratio}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-slate-700/30">
                <div className="text-xs text-slate-500">
                  Page {page} of {totalPages} ({total} games)
                </div>
                <div className="flex gap-2">
                  <button
                    data-testid="button-prev-page"
                    disabled={page <= 1}
                    onClick={() => setPage(page - 1)}
                    className="px-3 py-1 rounded-lg text-xs bg-slate-700/30 text-slate-300 hover:bg-slate-700/50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronUp className="w-4 h-4 rotate-[-90deg]" />
                  </button>
                  <button
                    data-testid="button-next-page"
                    disabled={page >= totalPages}
                    onClick={() => setPage(page + 1)}
                    className="px-3 py-1 rounded-lg text-xs bg-slate-700/30 text-slate-300 hover:bg-slate-700/50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronDown className="w-4 h-4 rotate-[-90deg]" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </BloxPulseLayout>
  );
}
