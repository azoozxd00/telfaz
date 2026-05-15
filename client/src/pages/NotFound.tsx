import { useLocation } from "wouter";
import { AlertCircle, Home } from "lucide-react";
import { motion } from "framer-motion";

export default function NotFound() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center relative">
      <div className="fixed inset-0 grid-bg opacity-20 pointer-events-none" />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative z-10 glass-card p-12 max-w-md mx-4 text-center"
      >
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-2xl bg-destructive/10 border border-destructive/30 flex items-center justify-center">
            <AlertCircle className="w-10 h-10 text-destructive" />
          </div>
        </div>
        <h1 className="text-5xl font-bold font-[Orbitron] neon-text mb-2">404</h1>
        <h2 className="text-lg font-semibold text-foreground mb-3">Signal Lost</h2>
        <p className="text-sm text-muted-foreground mb-8 leading-relaxed">
          The broadcast channel you're looking for doesn't exist. It may have been moved or taken offline.
        </p>
        <button
          onClick={() => setLocation("/")}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[oklch(0.78_0.15_192)] text-black font-semibold text-sm hover:bg-[oklch(0.85_0.15_192)] transition-all hover:shadow-[0_0_20px_oklch(0.78_0.15_192/40%)] btn-press"
        >
          <Home className="w-4 h-4" />
          Return to Base
        </button>
      </motion.div>
    </div>
  );
}
