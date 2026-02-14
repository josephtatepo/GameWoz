import { Layout } from "@/components/layout";
import { ThemeStore } from "@/components/theme-store";
import { User, Bell, Shield, Wallet, Monitor, HelpCircle, LogOut, ChevronRight, Moon, Smartphone } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/components/theme-provider";
import { Switch } from "@/components/ui/switch";

export default function Settings() {
  const { logout, user } = useAuth();
  const { theme, setTheme } = useTheme();

  const SECTIONS = [
    {
      title: "Account",
      items: [
        { icon: User, label: "Edit Profile", desc: "Update your avatar and bio", action: null },
        { icon: Wallet, label: "Wallet", desc: "Manage WozBucks & tips", action: null },
      ]
    },
    {
      title: "Preferences",
      items: [
        { icon: Bell, label: "Notifications", desc: "Manage push & email alerts", action: null },
        { icon: Shield, label: "Privacy & Safety", desc: "Control who can see you", action: null },
      ]
    },
    {
      title: "Appearance",
      items: [
        { icon: Monitor, label: "Theme", desc: null, action: <ThemeStore /> },
        { icon: Moon, label: "Dark Mode", desc: null, action: <Switch checked={theme === 'dark'} onCheckedChange={(c) => setTheme(c ? 'dark' : 'light')} /> },
      ]
    }
  ];

  return (
    <Layout>
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-border/50 p-4">
        <h2 className="text-xl font-bold font-display">Settings</h2>
      </header>

      <div className="p-4 pb-20 space-y-8">
        {SECTIONS.map((section) => (
          <section key={section.title}>
            <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-3 px-2">
              {section.title}
            </h3>
            <div className="bg-card border border-border/50 rounded-xl overflow-hidden divide-y divide-border/50">
              {section.items.map((item) => (
                <div key={item.label} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors cursor-pointer group">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-muted text-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                      <item.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-medium">{item.label}</div>
                      {item.desc && <div className="text-xs text-muted-foreground">{item.desc}</div>}
                    </div>
                  </div>
                  {item.action ? (
                    item.action
                  ) : (
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}

        <button 
          onClick={logout}
          className="w-full p-4 rounded-xl border border-destructive/30 text-destructive font-bold hover:bg-destructive/10 transition-colors flex items-center justify-center gap-2"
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
