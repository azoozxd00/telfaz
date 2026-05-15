import { useState } from 'react';
import { useLocation } from 'wouter';
import { ArrowLeft, Shield, AlertTriangle, MessageSquare, Image, Eye, Volume2, ScanLine, Database, ToggleLeft, ToggleRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

interface Tool {
  id: string;
  name: string;
  description: string;
  icon: any;
  enabled: boolean;
  status: 'live' | 'coming-soon';
  color: string;
}

const defaultTools: Tool[] = [
  { id: 'chat', name: 'Chat Assistant', description: 'AI-powered conversations with streaming', icon: MessageSquare, enabled: true, status: 'live', color: 'cyan' },
  { id: 'image', name: 'Image Studio', description: 'Generate images from text prompts', icon: Image, enabled: true, status: 'live', color: 'magenta' },
  { id: 'vision', name: 'Image Analysis', description: 'AI vision to analyze images', icon: Eye, enabled: true, status: 'live', color: 'cyan' },
  { id: 'tts', name: 'Text to Speech', description: 'Convert text to natural speech', icon: Volume2, enabled: false, status: 'coming-soon', color: 'amber' },
  { id: 'ocr', name: 'OCR', description: 'Extract text from images', icon: ScanLine, enabled: false, status: 'coming-soon', color: 'cyan' },
  { id: 'storage', name: 'Cloud Storage', description: 'Manage files in the cloud', icon: Database, enabled: false, status: 'coming-soon', color: 'magenta' },
];

export default function Admin() {
  const [, navigate] = useLocation();
  const [tools, setTools] = useState<Tool[]>(defaultTools);
  const [siteName, setSiteName] = useState('Telfaz');
  const [systemPrompt, setSystemPrompt] = useState('You are Telfaz, a helpful AI assistant in a futuristic broadcast studio.');

  const toggleTool = (id: string) => {
    setTools(prev => prev.map(t => {
      if (t.id === id) {
        if (t.status === 'coming-soon') {
          toast.info(`${t.name} is not yet available — cannot enable.`);
          return t;
        }
        return { ...t, enabled: !t.enabled };
      }
      return t;
    }));
  };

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
            <h1 className="text-base font-semibold font-[Orbitron] neon-text">Admin Panel</h1>
            <p className="text-xs text-muted-foreground">Manage tools & configuration</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-[oklch(0.85_0.18_80)]" />
          <span className="text-xs text-[oklch(0.85_0.18_80)] font-medium">Dev Mode</span>
        </div>
      </header>

      <div className="relative z-10 max-w-4xl mx-auto p-6 space-y-6">
        {/* Security Notice */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl bg-[oklch(0.8_0.18_80/10%)] border border-[oklch(0.8_0.18_80/30%)] flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-[oklch(0.85_0.18_80)] flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-[oklch(0.85_0.18_80)]">Development Mode</p>
            <p className="text-xs text-muted-foreground mt-1">
              This admin panel is for development purposes only. Secure role-based access requires a backend server. 
              Settings are stored locally and do not persist across sessions for security.
            </p>
          </div>
        </motion.div>

        {/* Site Config */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6"
        >
          <h2 className="text-lg font-semibold mb-4">Site Configuration</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Site Name</label>
              <input
                type="text"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                className="w-full bg-secondary/30 border border-border/50 rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-[oklch(0.78_0.15_192/50%)] transition-colors"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">System Prompt</label>
              <textarea
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                rows={3}
                className="w-full bg-secondary/30 border border-border/50 rounded-xl px-4 py-2.5 text-sm text-foreground resize-none focus:outline-none focus:border-[oklch(0.78_0.15_192/50%)] transition-colors"
              />
              <p className="text-xs text-muted-foreground mt-1">This prompt is prepended to all AI chat conversations.</p>
            </div>
          </div>
        </motion.div>

        {/* Tool Manager */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6"
        >
          <h2 className="text-lg font-semibold mb-4">Tool Manager</h2>
          <div className="space-y-3">
            {tools.map((tool) => (
              <div
                key={tool.id}
                className="flex items-center justify-between p-4 rounded-xl bg-secondary/20 border border-border/30"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    tool.color === 'cyan' ? 'bg-[oklch(0.78_0.15_192/12%)]' :
                    tool.color === 'magenta' ? 'bg-[oklch(0.65_0.2_340/12%)]' :
                    'bg-[oklch(0.8_0.18_80/12%)]'
                  }`}>
                    <tool.icon className={`w-5 h-5 ${
                      tool.color === 'cyan' ? 'text-[oklch(0.85_0.18_192)]' :
                      tool.color === 'magenta' ? 'text-[oklch(0.75_0.25_340)]' :
                      'text-[oklch(0.85_0.18_80)]'
                    }`} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{tool.name}</p>
                    <p className="text-xs text-muted-foreground">{tool.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {tool.status === 'coming-soon' && (
                    <span className="px-2 py-0.5 rounded-full bg-[oklch(0.8_0.18_80/15%)] border border-[oklch(0.8_0.18_80/30%)] text-[oklch(0.85_0.18_80)] text-[9px] font-semibold uppercase">
                      Coming Soon
                    </span>
                  )}
                  <button onClick={() => toggleTool(tool.id)} className="transition-colors">
                    {tool.enabled ? (
                      <ToggleRight className="w-8 h-8 text-[oklch(0.7_0.2_145)]" />
                    ) : (
                      <ToggleLeft className="w-8 h-8 text-muted-foreground" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Save Note */}
        <p className="text-xs text-muted-foreground text-center">
          Changes in this panel are for development preview only. Production admin features require backend authentication.
        </p>
      </div>
    </div>
  );
}
