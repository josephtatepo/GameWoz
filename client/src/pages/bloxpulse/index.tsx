import { useQuery } from "@tanstack/react-query";
import { Area, AreaChart, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useState } from "react";
import { Users, Gamepad2, Crown, Loader2 } from "lucide-react";
import BloxPulseLayout, { SearchBar } from "./layout";
import GameCard, { formatNumber } from "@/components/bloxpulse/game-card";

function StatCard({ icon: Icon, label, value, sub, color }: {
  icon: any; label: string; value: string; sub?: string; color: string;
}) {
  return (
    <div className="bg-[#161b2e] border border-slate-700/30 rounded-xl p-5" data-testid={`stat-${label.toLowerCase().replace(/\s/g, "-")}`}>
      <div className="flex items-center gap-2 mb-3">
        <Icon className={`w-4 h-4 ${color}`} />
        <span className="text-slate-400 text-sm">{label}</span>
      </div>
      <div className="text-3xl font-bold text-white font-mono">{value}</div>
      {sub && <div className="text-slate-500 text-xs mt-1">{sub}</div>}
    </div>
  );
}

function PlatformCcuChart() {
  const [range, setRange] = useState("24h");
  const ranges = ["24h", "7d", "30d"];

  const { data: history, isLoading } = useQuery({
    queryKey: ["/api/bloxpulse/platform-ccu", range],
    queryFn: async () => {
      const res = await fetch(`/api/bloxpulse/platform-ccu?range=${range}`);
      return res.json();
    },
    refetchInterval: 30000,
  });

  const chartData = (history || []).map((h: any) => ({
    time: new Date(h.recordedAt || h.recorded_at).getTime(),
    players: Number(h.totalPlaying || h.total_playing || 0),
  }));

  const peak = chartData.length > 0 ? Math.max(...chartData.map((d: any) => d.players)) : 0;
  const low = chartData.length > 0 ? Math.min(...chartData.map((d: any) => d.players)) : 0;
  const avg = chartData.length > 0
    ? Math.round(chartData.reduce((s: number, d: any) => s + d.players, 0) / chartData.length)
    : 0;

  return (
    <div className="bg-[#161b2e] border border-slate-700/30 rounded-xl p-5" data-testid="platform-ccu-chart">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-white font-semibold">Total Platform CCU</h3>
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
              data-testid={`range-${r}`}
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

      {isLoading ? (
        <div className="h-64 flex items-center justify-center">
          <Loader2 className="w-6 h-6 text-blue-400 animate-spin" />
        </div>
      ) : chartData.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-slate-500 text-sm">
          Collecting data... Charts will appear after a few minutes of polling.
        </div>
      ) : (
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="ccuGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="time"
                tickFormatter={(t) => {
                  const d = new Date(t);
                  return range === "24h" || range === "2h"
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
                stroke="#3b82f6"
                strokeWidth={2}
                fill="url(#ccuGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export default function BloxPulseDashboard() {
  const { data: overview, isLoading } = useQuery({
    queryKey: ["/api/bloxpulse/overview"],
    queryFn: async () => {
      const res = await fetch("/api/bloxpulse/overview");
      return res.json();
    },
    refetchInterval: 30000,
  });

  const totalGames = overview?.totalGames || 0;
  const totalPlayers = overview?.totalPlayers || 0;
  const mostPopular = overview?.mostPopular;
  const topGames = overview?.topGames || [];

  return (
    <BloxPulseLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-white" data-testid="text-dashboard-title">Dashboard</h1>

        <div className="hidden lg:block">
          <SearchBar />
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard
                icon={Gamepad2}
                label="Total Games"
                value={formatNumber(totalGames)}
                color="text-blue-400"
              />
              <StatCard
                icon={Users}
                label="Total Players"
                value={formatNumber(totalPlayers)}
                sub="Active right now"
                color="text-green-400"
              />
              <StatCard
                icon={Crown}
                label="Most Popular"
                value={mostPopular?.name || "—"}
                sub={mostPopular ? `${formatNumber(mostPopular.currentPlaying || mostPopular.current_playing || 0)} players` : undefined}
                color="text-amber-400"
              />
            </div>

            <PlatformCcuChart />

            <div>
              <h2 className="text-lg font-semibold text-white mb-4">Top Games</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {topGames.map((game: any, i: number) => (
                  <GameCard key={game.universeId || game.universe_id || game.id || i} game={game} rank={i + 1} />
                ))}
              </div>
              {topGames.length === 0 && (
                <div className="text-center py-12 text-slate-500">
                  Loading games... Data will appear after the first poll cycle.
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </BloxPulseLayout>
  );
}
