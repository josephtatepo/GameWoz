import { useState, useEffect, useCallback } from "react";
import { Link, useLocation } from "wouter";
import { Home, List, TrendingUp, Search, Menu, X, Activity, ChevronLeft } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

interface BloxPulseLayoutProps {
  children: React.ReactNode;
}

function SearchBar({ mobile = false }: { mobile?: boolean }) {
  const [query, setQuery] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [, navigate] = useLocation();

  const { data: results } = useQuery({
    queryKey: ["/api/bloxpulse/search", query],
    queryFn: async () => {
      if (query.length < 2) return [];
      const res = await fetch(`/api/bloxpulse/search?q=${encodeURIComponent(query)}`);
      return res.json();
    },
    enabled: query.length >= 2,
  });

  const handleSelect = useCallback((universeId: string) => {
    setQuery("");
    setShowResults(false);
    navigate(`/bloxpulse/game/${universeId}`);
  }, [navigate]);

  return (
    <div className={`relative ${mobile ? "w-full" : "w-full max-w-2xl mx-auto"}`}>
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          data-testid="bloxpulse-search-input"
          type="text"
          placeholder="Search for any Roblox game..."
          value={query}
          onChange={(e) => { setQuery(e.target.value); setShowResults(true); }}
          onFocus={() => setShowResults(true)}
          onBlur={() => setTimeout(() => setShowResults(false), 200)}
          className="w-full pl-12 pr-4 py-3 bg-[#1a1f35] border border-slate-700/50 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 transition-all"
        />
      </div>
      {showResults && results && results.length > 0 && (
        <div className="absolute z-50 w-full mt-2 bg-[#1a1f35] border border-slate-700/50 rounded-xl shadow-2xl overflow-hidden max-h-80 overflow-y-auto">
          {results.map((game: any) => (
            <button
              key={game.id || game.universeId}
              data-testid={`search-result-${game.id || game.universeId}`}
              onClick={() => handleSelect(String(game.id || game.universeId))}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-700/30 transition-colors text-left"
            >
              {(game.iconUrl || game.icon_url) && (
                <img src={game.iconUrl || game.icon_url} alt="" className="w-10 h-10 rounded-lg" />
              )}
              <div className="flex-1 min-w-0">
                <div className="text-white text-sm font-medium truncate">{game.name}</div>
                <div className="text-slate-400 text-xs">{game.creator?.name || game.creatorName || game.creator_name || ""}</div>
              </div>
              <div className="text-green-400 text-sm font-mono">
                {(game.playing || game.currentPlaying || game.current_playing || 0).toLocaleString()}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const navItems = [
  { path: "/bloxpulse", label: "Home", icon: Home, section: null },
  { path: "/bloxpulse/games", label: "Game Lists", icon: List, section: "ANALYTICS" },
  { path: "/bloxpulse/trending", label: "Trending", icon: TrendingUp, section: "ANALYTICS" },
];

export default function BloxPulseLayout({ children }: BloxPulseLayoutProps) {
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [countdown, setCountdown] = useState(30);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((c) => (c <= 1 ? 30 : c - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const { data: overview } = useQuery({
    queryKey: ["/api/bloxpulse/overview"],
    queryFn: async () => {
      const res = await fetch("/api/bloxpulse/overview");
      return res.json();
    },
    refetchInterval: 30000,
  });

  const trackedGames = overview?.totalGames || 0;

  let currentSection: string | null = null;

  return (
    <div className="min-h-screen bg-[#0d1117] text-white flex" data-testid="bloxpulse-layout">
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#0d1117] border-r border-slate-800/50 flex flex-col transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}>
        <div className="p-5 border-b border-slate-800/50">
          <Link href="/bloxpulse" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
              BloxPulse
            </span>
          </Link>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <Link href="/" className="flex items-center gap-2 px-3 py-2 text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-lg text-sm transition-colors mb-4">
            <ChevronLeft className="w-4 h-4" />
            Back to GameWoz
          </Link>

          {navItems.map((item) => {
            const showSection = item.section && item.section !== currentSection;
            if (showSection) currentSection = item.section;

            const isActive = location === item.path ||
              (item.path !== "/bloxpulse" && location.startsWith(item.path));

            return (
              <div key={item.path}>
                {showSection && (
                  <div className="text-[10px] font-bold tracking-widest text-slate-500 uppercase px-3 pt-5 pb-2">
                    {item.section}
                  </div>
                )}
                <Link
                  href={item.path}
                  data-testid={`nav-${item.label.toLowerCase().replace(/\s/g, "-")}`}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    isActive
                      ? "bg-blue-500/10 text-blue-400 font-medium"
                      : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </Link>
              </div>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800/50">
          <div className="text-[10px] text-slate-500 font-mono">
            BloxPulse v1.0 • by GameWoz
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        <header className="sticky top-0 z-20 bg-[#0d1117]/95 backdrop-blur-sm border-b border-slate-800/50">
          <div className="flex items-center justify-between px-4 lg:px-6 h-12">
            <div className="flex items-center gap-3">
              <button
                data-testid="bloxpulse-menu-toggle"
                className="lg:hidden p-1.5 rounded-lg hover:bg-slate-800/50 text-slate-400"
                onClick={() => setSidebarOpen(!sidebarOpen)}
              >
                {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <div className="hidden sm:flex items-center gap-2 text-xs">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-slate-400">MONITORING</span>
                <span className="text-white font-bold">{trackedGames.toLocaleString()}</span>
                <span className="text-green-400 font-bold">GAMES</span>
              </div>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <span className="font-mono">Refresh: {countdown}s</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          <div className="mb-6 lg:hidden">
            <SearchBar mobile />
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}

export { SearchBar };
