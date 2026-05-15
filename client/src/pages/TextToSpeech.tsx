import { useLocation } from 'wouter';
import { ArrowLeft, Volume2, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

export default function TextToSpeech() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-background relative">
      <div className="fixed inset-0 grid-bg opacity-20 pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-4 py-3 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/dashboard')} className="p-2 rounded-lg hover:bg-secondary/50 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-base font-semibold font-[Orbitron] text-[oklch(0.85_0.18_80)]">Text to Speech</h1>
            <p className="text-xs text-muted-foreground">Convert text to audio</p>
          </div>
        </div>
        <div className="px-2.5 py-1 rounded-full bg-[oklch(0.8_0.18_80/15%)] border border-[oklch(0.8_0.18_80/30%)] text-[oklch(0.85_0.18_80)] text-[10px] font-semibold uppercase tracking-wider">
          Coming Soon
        </div>
      </header>

      <div className="relative z-10 max-w-3xl mx-auto p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-24 text-center"
        >
          <div className="relative mb-8">
            <div className="w-24 h-24 rounded-2xl bg-[oklch(0.8_0.18_80/10%)] border border-[oklch(0.8_0.18_80/20%)] flex items-center justify-center">
              <Volume2 className="w-12 h-12 text-[oklch(0.85_0.18_80)]" />
            </div>
            <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-[oklch(0.8_0.18_80/20%)] border border-[oklch(0.8_0.18_80/40%)] flex items-center justify-center">
              <Clock className="w-4 h-4 text-[oklch(0.85_0.18_80)]" />
            </div>
          </div>

          <h2 className="text-2xl font-bold font-[Orbitron] mb-3 text-[oklch(0.85_0.18_80)]">Coming Soon</h2>
          <p className="text-muted-foreground max-w-md mb-6 leading-relaxed">
            Text-to-Speech functionality will be available once Puter.js adds TTS support. The interface is ready and will be activated automatically.
          </p>

          {/* Preview of the UI that will be active */}
          <div className="w-full glass-card p-6 opacity-50 pointer-events-none">
            <label className="text-sm font-medium text-foreground mb-2 block text-left">Enter text to speak</label>
            <textarea
              disabled
              placeholder="Type or paste text here to convert to speech..."
              rows={4}
              className="w-full bg-secondary/30 border border-border/50 rounded-xl px-4 py-3 text-sm text-muted-foreground resize-none"
            />
            <div className="flex items-center justify-between mt-4">
              <div className="flex items-center gap-3">
                <select disabled className="px-3 py-1.5 rounded-lg bg-secondary/50 border border-border/50 text-xs text-muted-foreground">
                  <option>English (US)</option>
                </select>
                <select disabled className="px-3 py-1.5 rounded-lg bg-secondary/50 border border-border/50 text-xs text-muted-foreground">
                  <option>Female Voice</option>
                </select>
              </div>
              <button disabled className="flex items-center gap-2 px-5 py-2 rounded-lg bg-[oklch(0.8_0.18_80/30%)] text-[oklch(0.85_0.18_80)] font-semibold text-sm opacity-50">
                <Volume2 className="w-4 h-4" />
                Speak
              </button>
            </div>
          </div>

          <p className="text-xs text-muted-foreground mt-6">
            This feature requires Puter.js TTS API support. No paid alternatives will be used.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
