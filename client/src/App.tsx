import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/lib/auth";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Landing from "@/pages/landing";
import Onboarding from "@/pages/onboarding";
import Explore from "@/pages/explore";
import Profile from "@/pages/profile";
import Neighborhood from "@/pages/neighborhood";
import Notifications from "@/pages/notifications";
import Wallet from "@/pages/wallet";
import WorldMap from "@/pages/map";
import Bounties from "@/pages/bounties";
import Messages from "@/pages/messages";

import Settings from "@/pages/settings";
import Videos from "@/pages/videos";
import Admin from "@/pages/admin";
import UserProfile from "@/pages/user-profile";
import Changelog from "@/pages/changelog";
import BloxPulseDashboard from "@/pages/bloxpulse/index";
import BloxPulseGameLists from "@/pages/bloxpulse/game-lists";
import BloxPulseGameDetail from "@/pages/bloxpulse/game-detail";
import BloxPulseTrending from "@/pages/bloxpulse/trending";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/welcome" component={Landing} />
      <Route path="/onboarding" component={Onboarding} />
      <Route path="/explore" component={Explore} />
      <Route path="/map" component={WorldMap} />
      <Route path="/messages" component={Messages} />
      <Route path="/wallet" component={Wallet} />
      <Route path="/bounties" component={Bounties} />
      <Route path="/profile" component={Profile} />
      <Route path="/neighborhood/:id" component={Neighborhood} />
      <Route path="/notifications" component={Notifications} />
      <Route path="/videos" component={Videos} />
      <Route path="/settings" component={Settings} />
      <Route path="/changelog" component={Changelog} />
      <Route path="/admin" component={Admin} />
      <Route path="/users/:id" component={UserProfile} />
      <Route path="/bloxpulse" component={BloxPulseDashboard} />
      <Route path="/bloxpulse/games" component={BloxPulseGameLists} />
      <Route path="/bloxpulse/game/:universeId" component={BloxPulseGameDetail} />
      <Route path="/bloxpulse/trending" component={BloxPulseTrending} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="default" storageKey="gamewoz-theme">
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
