import { Layout } from "@/components/layout";
import { ThemeStore } from "@/components/theme-store";
import { User, Bell, Shield, Wallet, Monitor, LogOut, Moon, Eye } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/components/theme-provider";
import { Switch } from "@/components/ui/switch";
import { useMutation } from "@tanstack/react-query";
import { fetchWithAuth } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

export default function Settings() {
  const { logout, user, refreshUser } = useAuth();
  const { theme, setTheme, isDarkMode, toggleDarkMode } = useTheme();
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const toggleWozBucks = useMutation({
    mutationFn: async (show: boolean) => {
      const res = await fetchWithAuth("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({ showWozBucks: show }),
      });
      if (!res.ok) throw new Error("Failed to update");
      return res.json();
    },
    onSuccess: async () => {
      await refreshUser();
      toast({ title: "Settings updated" });
    },
    onError: () => {
      toast({ title: "Failed to update settings", variant: "destructive" });
    },
  });

  const SECTIONS = [
    {
      title: "Account",
      items: [
        { icon: User, label: "Edit Profile", desc: "Update your avatar and bio", onClick: () => navigate("/profile") },
        { icon: Wallet, label: "Wallet", desc: "Manage WozBucks & tips", onClick: () => navigate("/wallet") },
      ]
    },
    {
      title: "Privacy",
      items: [
        {
          icon: Eye,
          label: "Show WozBucks to Public",
          desc: "Display your WozBucks balance on your public profile",
          action: (
            <Switch
              data-testid="switch-show-wozbucks"
              checked={user?.showWozBucks !== false}
              onCheckedChange={(checked) => toggleWozBucks.mutate(checked)}
              disabled={toggleWozBucks.isPending}
            />
          ),
        },
      ]
    },
    {
      title: "Appearance",
      items: [
        { icon: Monitor, label: "Theme", desc: null, action: <ThemeStore /> },
        { icon: Moon, label: "Dark Mode", desc: null, action: <Switch checked={isDarkMode} onCheckedChange={toggleDarkMode} /> },
      ]
    }
  ];

  return (
    <Layout>
      <header className="sticky top-0 z-40 glass-panel rounded-b-[20px] border-b border-white/10 p-4">
        <h2 data-testid="text-settings-title" className="text-xl font-bold font-display">Settings</h2>
      </header>

      <div className="p-4 pb-20 space-y-8">
        {SECTIONS.map((section) => (
          <section key={section.title} className="glass-card rounded-[20px] p-4">
            <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-3 px-2">
              {section.title}
            </h3>
            <div className="rounded-[20px] overflow-hidden divide-y divide-white/10">
              {section.items.map((item) => (
                <div
                  key={item.label}
                  data-testid={`setting-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
                  onClick={"onClick" in item && item.onClick ? item.onClick : undefined}
                  className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-muted text-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                      <item.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-medium">{item.label}</div>
                      {item.desc && <div className="text-xs text-muted-foreground">{item.desc}</div>}
                    </div>
                  </div>
                  {"action" in item && item.action ? (
                    <div onClick={(e) => e.stopPropagation()}>{item.action}</div>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        ))}

        <button
          data-testid="button-logout"
          onClick={logout}
          className="w-full p-4 rounded-[20px] glass-card border border-destructive/30 text-destructive font-bold hover:bg-destructive/10 transition-colors flex items-center justify-center gap-2"
        >
          <LogOut className="w-5 h-5" />
          Log Out
        </button>

        <div className="text-center text-xs text-muted-foreground space-y-1">
          <p>GameWoz v0.1.0 (Alpha)</p>
          <p>Made with 👾 in the Metaverse</p>
        </div>
      </div>
    </Layout>
  );
}
