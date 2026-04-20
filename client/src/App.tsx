import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch } from "wouter";

import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { useAuth } from "./_core/hooks/useAuth";

// Pages
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import { RecyclingProgress } from "./pages/RecyclingProgress";
import { Marketplace } from "./pages/Marketplace";
import { PickupMap } from "./pages/Maps";
import Chat from "./pages/Chat";
import NotFound from "./pages/NotFound";

import DashboardLayout from "./components/DashboardLayout";

function Protected({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!isAuthenticated) {
    window.location.href = "/"; // or login
    return null;
  }

  return <>{children}</>;
}

function MainRouter() {
  return (
    <Switch>
      {/* Public */}
      <Route path="/" component={Home} />

      {/* Protected */}
      <Route path="/dashboard">
        <Protected>
          <DashboardLayout>
            <Dashboard />
          </DashboardLayout>
        </Protected>
      </Route>

      <Route path="/maps">
        <Protected>
          <DashboardLayout>
            <PickupMap />
          </DashboardLayout>
        </Protected>
      </Route>

      <Route path="/stats">
        <Protected>
          <DashboardLayout>
            <RecyclingProgress />
          </DashboardLayout>
        </Protected>
      </Route>

      <Route path="/marketplace">
        <Protected>
          <DashboardLayout>
            <Marketplace />
          </DashboardLayout>
        </Protected>
      </Route>

      <Route path="/chat">
        <Protected>
          <DashboardLayout>
            <Chat />
          </DashboardLayout>
        </Protected>
      </Route>

      {/* Fallback */}
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <MainRouter />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}