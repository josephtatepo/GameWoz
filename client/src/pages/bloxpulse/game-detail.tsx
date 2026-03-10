import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import { useState } from "react";
import { Area, AreaChart, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Users, Eye, Heart, ThumbsUp, ThumbsDown, Server, Loader2, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import BloxPulseLayout from "./layout";
import { formatNumber } from "@/components/bloxpulse/game-card";

function DetailStatCard({ icon: Icon, label, value, color }: {
  icon: any; label: string; value: string; color: string;
}) {
  return (
    <div className="bg-[#161b2e] border border-slate-700/30 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-2">
        <Icon className={`w-4 h-4 ${color}`} />
        <span className="text-slate-400 text-xs">{label}</span>
      </div>
      <div className="text-xl font-bold text-white font-mono">{value}</div>
    </div>
  );
}

export default function GameDetail() {
  const params = useParams<{ universeId: string }>();
  const universeId = params.universeId;
  const [range, setRange] = useState("24h");
  const ranges = ["2h", "24h", "7d", "30d"];

  const { data: game, isLoading } = useQuery({
    queryKey: ["/api/bloxpulse/game", universeId],
    queryFn: async () => {
      const res = await fetch(`/api/bloxpulse/game/${universeId}`);
      if (!res.ok) throw new Error("Game not found");
      return res.json();
    },
  });

  const { data: history } = useQuery({
    queryKey: ["/api/bloxpulse/game/history", universeId, range],
    queryFn: async () => {
      const res = await fetch(`/api/bloxpulse/game/${universeId}/history?range=${range}`);
      return res.json();
    },
    refetchInterval: 30000,
  });

  const { data: servers } = useQuery({
    queryKey: ["/api/bloxpulse/game/servers", universeId],
    queryFn: async () => {
      const res = await fetch(`/api/bloxpulse/game/${universeId}/servers`);
      return res.json();
    },
  });

  const chartData = (history || []).map((h: any) => ({
    time: new Date(h.recordedAt || h.recorded_at).getTime(),
    players: h.playing || 0,
  }));

  const peak = chartData.length > 0 ? Math.max(...chartData.map((d: any) => d.players)) : 0;
  const low = chartData.length > 0 ? Math.min(...chartData.map((d: any) => d.players)) : 0;
  const avg = chartData.length > 0
    ? Math.round(chartData.reduce((s: number, d: any) => s + d.players, 0) / chartData.length)
    : 0;

  if (isLoading) {
    return (
      <BloxPulseLayout>
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
        </div>
      </BloxPulseLayout>
    );
  }

  if (!game) {
    return (
      <BloxPulseLayout>
        <div className="text-center py-20">
          <h2 className="text-xl text-white mb-2">Game Not Found</h2>
          <p className="text-slate-400">This game may not be tracked yet.</p>
          <Link href="/bloxpulse" className="text-blue-400 hover:underline mt-4 inline-block">
            Back to Dashboard
          </Link>
        </div>
      </BloxPulseLayout>
    );
  }

  const name = game.name || "";
  const icon = game.iconUrl || game.icon_url || "";
  const creator = game.creatorName || game.creator_name || game.creator?.name || "";
  const playing = game.currentPlaying || game.current_playing || game.playing || 0;
  const visits = game.visits || 0;
  const favs = game.favorites || game.favoritedCount || 0;
  const upVotes = game.upVotes || game.up_votes || 0;
  const downVotes = game.downVotes || game.down_votes || 0;
  const ratio = upVotes + downVotes > 0 ? Math.round((upVotes / (upVotes + downVotes)) * 100) : 0;

  return (
    <BloxPulseLayout>
      <div className="space-y-6">
        <Link href="/bloxpulse/games" className="flex items-center gap-2 text-slate-400 hover:text-white text-sm transition-colors" data-testid="link-back-games">
          <ArrowLeft className="w-4 h-4" />
          Back to Game Lists
        </Link>

        <div className="flex items-start gap-5 bg-[#161b2e] border border-slate-700/30 rounded-xl p-6" data-testid="game-hero">
          <div className="w-24 h-24 rounded-xl overflow-hidden bg-slate-800 shrink-0">
            {icon ? (
              <img src={icon} alt={name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-600 text-3xl font-bold">
                {name.charAt(0)}
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold text-white" data-testid="text-game-name">{name}</h1>
            <p className="text-slate-400 text-sm mt-1">by {creator}</p>
            <div className="flex items-center gap-2 mt-3">
              <Users className="w-5 h-5 text-green-400" />
              <span className="text-3xl font-bold text-green-400 font-mono" data-testid="text-live-ccu">
                {formatNumber(playing)}
              </span>
              <span className="text-slate-500 text-sm">playing now</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <DetailStatCard icon={Eye} label="Total Visits" value={formatNumber(visits)} color="text-blue-400" />
          <DetailStatCard icon={Heart} label="Favorites" value={formatNumber(favs)} color="text-pink-400" />
          <DetailStatCard icon={ThumbsUp} label="Like Ratio" value={`${ratio}%`} color="text-green-400" />
          <DetailStatCard icon={ThumbsDown} label="Down Votes" value={formatNumber(downVotes)} color="text-red-400" />
        </div>

        <div className="bg-[#161b2e] border border-slate-700/30 rounded-xl p-5" data-testid="game-history-chart">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-white font-semibold">Player History</h3>
              {chartData.length > 0 && (
                <div className="flex items-center gap-4 mt-1 text-xs">
                  <span className="text-slate-400">Peak: <span className="text-white font-mono">{formatNumber(peak)}</span></span>
                  <span className="text-slate-400">Low: <span className="text-white font-mono">{formatNumber(low)}</span></span>
                  <span className="text-slate-400">Avg: <span className="text-white font-mono">{formatNumber(avg)}</span></span>
                </div>
              )}
            </div>
            <div className="flex gap-1">
              {ranges.map((r) => (
                <button
                  key={r}
                  data-testid={`detail-range-${r}`}
                  onClick={() => setRange(r)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                    range === r
                      ? "bg-blue-500/20 text-blue-400"
                      : "text-slate-500 hover:text-white hover:bg-slate-700/30"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {chartData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-slate-500 text-sm">
              Collecting history data... Check back soon.
            </div>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="detailGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="time"
                    tickFormatter={(t) => {
                      const d = new Date(t);
                      return range === "2h" || range === "24h"
                        ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                        : d.toLocaleDateString([], { month: "short", day: "numeric" });
                    }}
                    stroke="#334155"
                    tick={{ fill: "#64748b", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(v) => formatNumber(v)}
                    stroke="#334155"
                    tick={{ fill: "#64748b", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={50}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      border: "1px solid #334155",
                      borderRadius: "8px",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                    labelFormatter={(t) => new Date(t).toLocaleString()}
                    formatter={(v: number) => [formatNumber(v), "Players"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="players"
                    stroke="#06b6d4"
                    strokeWidth={2}
                    fill="url(#detailGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {servers && servers.length > 0 && (
          <div className="bg-[#161b2e] border border-slate-700/30 rounded-xl overflow-hidden" data-testid="server-browser">
            <div className="px-5 py-4 border-b border-slate-700/30">
              <h3 className="text-white font-semibold flex items-center gap-2">
                <Server className="w-4 h-4 text-slate-400" />
                Server Browser
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-700/20">
                    <th className="text-left text-xs text-slate-500 uppercase px-5 py-2">#</th>
                    <th className="text-left text-xs text-slate-500 uppercase px-5 py-2">Server ID</th>
                    <th className="text-right text-xs text-slate-500 uppercase px-5 py-2">Players</th>
                    <th className="text-right text-xs text-slate-500 uppercase px-5 py-2">Max</th>
                    <th className="text-right text-xs text-slate-500 uppercase px-5 py-2">Fill</th>
                  </tr>
                </thead>
                <tbody>
                  {servers.map((s: any, i: number) => {
                    const current = s.playing || s.playerCount || 0;
                    const max = s.maxPlayers || 50;
                    const fill = max > 0 ? Math.round((current / max) * 100) : 0;
                    return (
                      <tr key={s.id || i} className="border-b border-slate-700/10 hover:bg-slate-700/10">
                        <td className="px-5 py-2.5 text-slate-500 font-mono text-sm">{i + 1}</td>
                        <td className="px-5 py-2.5 text-slate-300 text-sm font-mono truncate max-w-[200px]">
                          {(s.id || `server-${i + 1}`).substring(0, 12)}...
                        </td>
                        <td className="px-5 py-2.5 text-right text-green-400 font-mono text-sm">
                          {current}
                        </td>
                        <td className="px-5 py-2.5 text-right text-slate-400 font-mono text-sm">
                          {max}
                        </td>
                        <td className="px-5 py-2.5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <div className="w-16 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${fill > 80 ? "bg-red-400" : fill > 50 ? "bg-amber-400" : "bg-green-400"}`}
                                style={{ width: `${fill}%` }}
                              />
                            </div>
                            <span className="text-xs text-slate-400 font-mono w-8 text-right">{fill}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </BloxPulseLayout>
  );
}
