import { useLocation } from 'wouter';
import { useAuth } from '@/contexts/AuthContext';
import { MessageSquare, Image, Eye, Volume2, Settings, Shield, LogOut, LayoutDashboard, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { useEffect } from 'react';

const DASHBOARD_BG = 'https://d2xsxph8kpxj0f.cloudfront.net/95770909/cYyF9ZSZgQwLoQmoeHFEt3/telfaz-dashboard-bg-ByMTU8STox8ktmiW9dKkjD.webp';

const tools = [
  { icon: MessageSquare, title: 'Chat Assistant', desc: 'AI-powered conversations with streaming', path: '/chat', status: 'live', color: 'cyan' },
  { icon: Image, title: 'Image Studio', desc: 'Generate images from text prompts', path: '/image-studio', status: 'live', color: 'magenta' },
  { icon: Eye, title: 'Image Analysis', desc: 'AI vision to analyze any image', path: '/image-analysis', status: 'live', color: 'cyan' },
  { icon: Volume2, title: 'Text to Speech', desc: 'Convert text to natural speech', path: '/tts', status: 'coming-soon', color: 'amber' },
];

const sideLinks = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: MessageSquare, label: 'Chat', path: '/chat' },
  { icon: Image, label: 'Image Studio', path: '/image-studio' },
  { icon: Eye, label: 'Vision', path: '/image-analysis' },
  { icon: Volume2, label: 'TTS', path: '/tts' },
  { icon: Clock, label: 'History', path: '/history' },
  { icon: Settings, label: 'Settings', path: '/settings' },
  { icon: Shield, label: 'Admin', path: '/admin' },
];

export default function Dashboard() {
  const [location, navigate] = useLocation();
  const { user, isAuthenticated, signIn, signOut } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      // Allow viewing but prompt sign-in for actions
    }
  }, [isAuthenticated]);

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-border/50 bg-[oklch(0.1_0.015_270/80%)] backdrop-blur-xl">
        <div className="p-5 border-b border-border/50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[oklch(0.78_0.15_192)] to-[oklch(0.65_0.2_340)] flex items-center justify-center">
              <span className="text-xs font-bold text-black font-[Orbitron]">T</span>
            </div>
            <span className="text-lg font-bold font-[Orbitron] tracking-wider neon-text">TELFAZ</span>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {sideLinks.map((link) => (
            <button
              key={link.path}
              onClick={() => navigate(link.path)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all btn-press ${
                location === link.path
                  ? 'bg-[oklch(0.78_0.15_192/15%)] text-[oklch(0.85_0.18_192)] border border-[oklch(0.78_0.15_192/30%)]'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
              }`}
            >
              <link.icon className="w-4 h-4" />
              {link.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-border/50">
          {isAuthenticated ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[oklch(0.78_0.15_192)] to-[oklch(0.65_0.2_340)] flex items-center justify-center">
                  <span className="text-xs font-bold text-black">{user?.username?.[0]?.toUpperCase() || 'U'}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{user?.username || 'User'}</p>
                  <p className="text-xs text-muted-foreground">Connected</p>
                </div>
              </div>
              <button
                onClick={signOut}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          ) : (
            <button
              onClick={signIn}
              className="w-full px-4 py-2.5 rounded-lg bg-[oklch(0.78_0.15_192)] text-black font-semibold text-sm hover:bg-[oklch(0.85_0.15_192)] transition-colors btn-press"
            >
              Sign In
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative overflow-y-auto">
        {/* Background */}
        <div className="fixed inset-0 pointer-events-none opacity-20">
          <img src={DASHBOARD_BG} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="fixed inset-0 pointer-events-none bg-background/70" />

        {/* Mobile Header */}
        <div className="lg:hidden sticky top-0 z-20 flex items-center justify-between p-4 border-b border-border/50 bg-background/80 backdrop-blur-xl">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[oklch(0.78_0.15_192)] to-[oklch(0.65_0.2_340)] flex items-center justify-center">
              <span className="text-[10px] font-bold text-black font-[Orbitron]">T</span>
            </div>
            <span className="text-base font-bold font-[Orbitron] neon-text">TELFAZ</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => navigate('/settings')} className="p-2 rounded-lg hover:bg-secondary/50">
              <Settings className="w-5 h-5 text-muted-foreground" />
            </button>
            {isAuthenticated ? (
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[oklch(0.78_0.15_192)] to-[oklch(0.65_0.2_340)] flex items-center justify-center">
                <span className="text-xs font-bold text-black">{user?.username?.[0]?.toUpperCase() || 'U'}</span>
              </div>
            ) : (
              <button onClick={signIn} className="px-3 py-1.5 rounded-lg bg-[oklch(0.78_0.15_192)] text-black text-xs font-semibold">
                Sign In
              </button>
            )}
          </div>
        </div>

        <div className="relative z-10 p-6 lg:p-10">
          {/* Welcome */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-10"
          >
            <div className="live-badge mb-4">BROADCAST ACTIVE</div>
            <h1 className="text-3xl lg:text-4xl font-bold font-[Orbitron] mb-2">
              {isAuthenticated ? (
                <>Welcome, <span className="neon-text">{user?.username}</span></>
              ) : (
                <>Welcome to <span className="neon-text">Telfaz</span></>
              )}
            </h1>
            <p className="text-muted-foreground">Select a tool to begin your AI broadcast session.</p>
          </motion.div>

          {/* Tool Cards Grid */}
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {tools.map((tool, i) => (
              <motion.button
                key={tool.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                onClick={() => {
                  if (tool.status === 'coming-soon') {
                    // Show toast via sonner
                    import('sonner').then(({ toast }) => toast.info(`${tool.title} is coming soon!`));
                  } else {
                    navigate(tool.path);
                  }
                }}
                className="glass-card p-6 text-left group relative overflow-hidden btn-press"
              >
                {tool.status === 'live' && (
                  <div className="absolute top-3 right-3 live-badge text-[9px]">LIVE</div>
                )}
                {tool.status === 'coming-soon' && (
                  <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-[oklch(0.8_0.18_80/15%)] border border-[oklch(0.8_0.18_80/30%)] text-[oklch(0.85_0.18_80)] text-[9px] font-semibold uppercase">
                    Coming Soon
                  </div>
                )}
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-4 transition-all group-hover:scale-110 ${
                  tool.color === 'cyan' ? 'bg-[oklch(0.78_0.15_192/12%)] group-hover:bg-[oklch(0.78_0.15_192/20%)]' :
                  tool.color === 'magenta' ? 'bg-[oklch(0.65_0.2_340/12%)] group-hover:bg-[oklch(0.65_0.2_340/20%)]' :
                  'bg-[oklch(0.8_0.18_80/12%)] group-hover:bg-[oklch(0.8_0.18_80/20%)]'
                }`}>
                  <tool.icon className={`w-7 h-7 ${
                    tool.color === 'cyan' ? 'text-[oklch(0.85_0.18_192)]' :
                    tool.color === 'magenta' ? 'text-[oklch(0.75_0.25_340)]' :
                    'text-[oklch(0.85_0.18_80)]'
                  }`} />
                </div>
                <h3 className="text-base font-semibold mb-1 text-foreground">{tool.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{tool.desc}</p>
                {/* Scan line hover */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none scan-lines" />
              </motion.button>
            ))}
          </div>

          {/* Quick Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.4 }}
            className="mt-10 glass-card p-6"
          >
            <h2 className="text-lg font-semibold font-[Orbitron] mb-4 neon-text">System Status</h2>
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-lg bg-secondary/30 border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">AI Engine</p>
                <p className="text-sm font-semibold text-[oklch(0.7_0.2_145)]">Online</p>
              </div>
              <div className="p-4 rounded-lg bg-secondary/30 border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">Cloud Storage</p>
                <p className="text-sm font-semibold text-[oklch(0.7_0.2_145)]">Connected</p>
              </div>
              <div className="p-4 rounded-lg bg-secondary/30 border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">Auth Status</p>
                <p className="text-sm font-semibold">{isAuthenticated ? <span className="text-[oklch(0.7_0.2_145)]">Authenticated</span> : <span className="text-[oklch(0.85_0.18_80)]">Guest Mode</span>}</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Mobile Bottom Nav */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-20 border-t border-border/50 bg-background/90 backdrop-blur-xl">
          <div className="flex items-center justify-around py-2">
            {[
              { icon: LayoutDashboard, path: '/dashboard', label: 'Home' },
              { icon: MessageSquare, path: '/chat', label: 'Chat' },
              { icon: Image, path: '/image-studio', label: 'Image' },
              { icon: Eye, path: '/image-analysis', label: 'Vision' },
              { icon: Settings, path: '/settings', label: 'More' },
            ].map((item) => (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg transition-colors ${
                  location === item.path ? 'text-[oklch(0.85_0.18_192)]' : 'text-muted-foreground'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="text-[10px]">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
