import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import RestaurantDetail from "./pages/RestaurantDetail";
import NavBar from "./components/NavBar";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/restaurant/:id" component={RestaurantDetail} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <div className="min-h-screen bg-background text-foreground flex flex-col">
            <NavBar />
            <main className="flex-1">
              <Router />
            </main>
            {/* Footer */}
            <footer className="border-t border-border mt-16">
              <div className="max-w-7xl mx-auto px-6 py-8 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-primary" />
                  <span className="label-caps text-muted-foreground">
                    Restaurant Review System &copy; {new Date().getFullYear()}
                  </span>
                </div>
                <span className="label-caps text-muted-foreground">
                  Enea Kuca &middot; Dean Maja &middot; Gerti Gegollari
                </span>
              </div>
            </footer>
          </div>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
