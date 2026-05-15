import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider } from "./contexts/AuthContext";
import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import Chat from "./pages/Chat";
import ImageStudio from "./pages/ImageStudio";
import ImageAnalysis from "./pages/ImageAnalysis";
import TextToSpeech from "./pages/TextToSpeech";
import History from "./pages/History";
import Settings from "./pages/Settings";
import Admin from "./pages/Admin";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/chat" component={Chat} />
      <Route path="/image-studio" component={ImageStudio} />
      <Route path="/image-analysis" component={ImageAnalysis} />
      <Route path="/tts" component={TextToSpeech} />
      <Route path="/history" component={History} />
      <Route path="/settings" component={Settings} />
      <Route path="/admin" component={Admin} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <AuthProvider>
          <TooltipProvider>
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  background: 'oklch(0.15 0.015 270 / 90%)',
                  border: '1px solid oklch(0.78 0.15 192 / 30%)',
                  color: 'oklch(0.93 0.005 270)',
                  backdropFilter: 'blur(12px)',
                },
              }}
            />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
