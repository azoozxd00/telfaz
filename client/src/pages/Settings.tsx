import { useState } from 'react';
import { useLocation } from 'wouter';
import { ArrowLeft, User, Trash2, LogOut, History, Moon, Sun, Info } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { toast } from 'sonner';

declare const puter: any;

export default function Settings() {
  const [, navigate] = useLocation();
  const { user, isAuthenticated, signIn, signOut } = useAuth();
  const { theme, toggleTheme, switchable } = useTheme();
  const [clearing, setClearing] = useState(false);

  const clearHistory = async () => {
    setClearing(true);
    try {
      if (typeof puter !== 'undefined' && puter.kv) {
        await puter.kv.del('telfaz_chat_history');
        await puter.kv.del('telfaz_image_history');
      }
      toast.success('History cleared successfully');
    } catch (e) {
      toast.error('Failed to clear history');
    } finally {
      setClearing(false);
    }
  };

  const handleSignOut = () => {
    signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-background relative">
      <div className="fixed inset-0 grid-bg opacity-20 pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 flex items-center px-4 py-3 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <button onClick={() => navigate('/dashboard')} className="p-2 rounded-lg hover:bg-secondary/50 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="ml-3">
          <h1 className="text-base font-semibold font-[Orbitron] neon-text">Settings</h1>
          <p className="text-xs text-muted-foreground">Manage your account and preferences</p>
        </div>
      </header>

      <div className="relative z-10 max-w-2xl mx-auto p-6 space-y-6">
        {/* Account Section */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6"
        >
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <User className="w-5 h-5 text-[oklch(0.85_0.18_192)]" />
            Account
          </h2>
          {isAuthenticated ? (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[oklch(0.78_0.15_192)] to-[oklch(0.65_0.2_340)] flex items-center justify-center">
                  <span className="text-xl font-bold text-black">{user?.username?.[0]?.toUpperCase() || 'U'}</span>
                </div>
                <div>
                  <p className="font-semibold text-foreground">{user?.username}</p>
                  <p className="text-sm text-muted-foreground">{user?.email || 'Puter Account'}</p>
                  <p className="text-xs text-[oklch(0.7_0.2_145)] mt-0.5">Connected via Puter Auth</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-sm text-muted-foreground mb-3">You are not signed in.</p>
              <button
                onClick={signIn}
                className="px-5 py-2 rounded-lg bg-[oklch(0.78_0.15_192)] text-black font-semibold text-sm hover:bg-[oklch(0.85_0.15_192)] transition-colors btn-press"
              >
                Sign In with Puter
              </button>
            </div>
          )}
        </motion.div>

        {/* Appearance Section */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="glass-card p-6"
        >
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            {theme === 'dark' ? <Moon className="w-5 h-5 text-[oklch(0.85_0.18_192)]" /> : <Sun className="w-5 h-5 text-[oklch(0.85_0.18_80)]" />}
            Appearance
          </h2>
          <div className="flex items-center justify-between p-4 rounded-xl bg-secondary/20 border border-border/30">
            <div>
              <p className="text-sm font-medium text-foreground">Theme</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {switchable ? 'Toggle between dark and light mode' : 'Dark mode is the default broadcast theme'}
              </p>
            </div>
            {switchable && toggleTheme ? (
              <button
                onClick={toggleTheme}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary/50 border border-border/50 text-sm text-foreground hover:bg-secondary transition-colors"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                {theme === 'dark' ? 'Light' : 'Dark'}
              </button>
            ) : (
              <span className="px-3 py-1.5 rounded-lg bg-secondary/50 border border-border/50 text-xs text-muted-foreground">
                Dark Mode
              </span>
            )}
          </div>
        </motion.div>

        {/* History Section */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6"
        >
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <History className="w-5 h-5 text-[oklch(0.85_0.18_192)]" />
            Data & History
          </h2>
          <p className="text-sm text-muted-foreground mb-4">
            Your chat and image generation history is stored in Puter's cloud key-value store. Clearing history removes all saved conversations and generated images.
          </p>
          <div className="flex items-center gap-3">
            <button
              onClick={clearHistory}
              disabled={clearing}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-destructive/10 border border-destructive/30 text-sm text-destructive hover:bg-destructive/20 transition-colors btn-press"
            >
              <Trash2 className="w-4 h-4" />
              {clearing ? 'Clearing...' : 'Clear All History'}
            </button>
            <button
              onClick={() => navigate('/history')}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary/30 border border-border/50 text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
            >
              <History className="w-4 h-4" />
              View History
            </button>
          </div>
        </motion.div>

        {/* About Section */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="glass-card p-6"
        >
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Info className="w-5 h-5 text-[oklch(0.85_0.18_192)]" />
            About Telfaz
          </h2>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/20 border border-border/30">
              <span className="text-muted-foreground">Version</span>
              <span className="font-medium text-foreground">1.0.0 MVP</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/20 border border-border/30">
              <span className="text-muted-foreground">Platform</span>
              <span className="font-medium text-foreground">Puter.js (Free Cloud AI)</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/20 border border-border/30">
              <span className="text-muted-foreground">Features</span>
              <span className="font-medium text-foreground">AI Chat, Image Gen, Vision</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/20 border border-border/30">
              <span className="text-muted-foreground">Privacy</span>
              <span className="font-medium text-[oklch(0.7_0.2_145)]">No tracking</span>
            </div>
          </div>
        </motion.div>

        {/* Sign Out */}
        {isAuthenticated && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <button
              onClick={handleSignOut}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-destructive/30 text-destructive hover:bg-destructive/10 transition-colors btn-press"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
