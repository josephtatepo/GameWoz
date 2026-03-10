import { Link } from "wouter";
import { TrendingUp, TrendingDown, Minus, Users } from "lucide-react";

interface GameCardProps {
  game: any;
  rank?: number;
  showTrendScore?: boolean;
}

function formatNumber(num: number): string {
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + "M";
  if (num >= 1_000) return (num / 1_000).toFixed(1) + "K";
  return num.toLocaleString();
}

export default function GameCard({ game, rank, showTrendScore }: GameCardProps) {
  const universeId = game.universeId || game.universe_id || game.id;
  const name = game.name || "Unknown";
  const creator = game.creatorName || game.creator_name || game.creator?.name || "";
  const playing = game.currentPlaying || game.current_playing || game.playing || 0;
  const icon = game.iconUrl || game.icon_url || "";
  const delta = game.delta30min || 0;
  const trendScore = game.trendScore || 0;

  return (
    <Link
      href={`/bloxpulse/game/${universeId}`}
      data-testid={`game-card-${universeId}`}
      className="block bg-[#161b2e] border border-slate-700/30 rounded-xl p-4 hover:border-blue-500/30 hover:bg-[#1a2038] transition-all duration-200 group"
    >
      <div className="flex items-start gap-3">
        {rank != null && (
          <div className="text-2xl font-bold text-slate-600 w-8 text-right shrink-0">
            {rank}
          </div>
        )}
        <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-800 shrink-0">
          {icon ? (
            <img src={icon} alt={name} className="w-full h-full object-cover" loading="lazy" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-600 text-lg font-bold">
              {name.charAt(0)}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-white font-semibold text-sm truncate group-hover:text-blue-300 transition-colors">
            {name}
          </h3>
          <p className="text-slate-500 text-xs truncate mt-0.5">{creator}</p>
          <div className="flex items-center gap-3 mt-2">
            <div className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-green-400" />
              <span className="text-green-400 font-bold text-sm font-mono">{formatNumber(playing)}</span>
            </div>
            {delta !== 0 && (
              <div className={`flex items-center gap-0.5 text-xs ${delta > 0 ? "text-green-400" : "text-red-400"}`}>
                {delta > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                <span className="font-mono">{delta > 0 ? "+" : ""}{formatNumber(delta)}</span>
              </div>
            )}
            {delta === 0 && playing > 0 && (
              <div className="flex items-center gap-0.5 text-xs text-slate-500">
                <Minus className="w-3 h-3" />
              </div>
            )}
          </div>
        </div>
        {showTrendScore && trendScore > 0 && (
          <div className="bg-blue-500/20 text-blue-300 text-xs font-bold px-2 py-1 rounded-lg font-mono">
            {formatNumber(trendScore)}
          </div>
        )}
      </div>
    </Link>
  );
}

export { formatNumber };
