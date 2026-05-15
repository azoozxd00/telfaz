import { useLocation } from 'wouter';
import { useAuth } from '@/contexts/AuthContext';
import { MessageSquare, Image, Eye, Volume2, Database, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

const HERO_IMG = 'https://d2xsxph8kpxj0f.cloudfront.net/95770909/cYyF9ZSZgQwLoQmoeHFEt3/telfaz-hero-DfgVhqFSNBU2rtTXtu5ki8.webp';

const features = [
  { icon: MessageSquare, title: 'AI Chat', desc: 'Converse with advanced AI models in real-time with streaming responses.', color: 'cyan' },
  { icon: Image, title: 'Image Studio', desc: 'Generate stunning images from text prompts using AI.', color: 'magenta' },
  { icon: Eye, title: 'Vision Analysis', desc: 'Upload images and let AI analyze and describe them.', color: 'cyan' },
  { icon: Volume2, title: 'Text to Speech', desc: 'Convert text into natural-sounding speech audio.', color: 'amber' },
  { icon: Database, title: 'Cloud Storage', desc: 'Store your data securely in the cloud with Puter.', color: 'cyan' },
  { icon: Shield, title: 'Privacy First', desc: 'No tracking, no data collection. Your data stays yours.', color: 'magenta' },
];

export default function Landing() {
  const [, navigate] = useLocation();
  const { isAuthenticated, signIn } = useAuth();

  const handleGetStarted = async () => {
    if (isAuthenticated) {
      navigate('/dashboard');
    } else {
      try {
        await signIn();
        navigate('/dashboard');
      } catch (e) {
        // User cancelled sign-in
      }
    }
  };

  return (
    <div className="min-h-screen bg-background overflow-hidden relative">
      {/* Animated grid background */}
      <div className="fixed inset-0 grid-bg opacity-40" />
      
      {/* Gradient overlays */}
      <div className="fixed inset-0 bg-gradient-to-b from-transparent via-background/50 to-background pointer-events-none" />

      {/* Navigation */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-4 lg:px-12">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[oklch(0.78_0.15_192)] to-[oklch(0.65_0.2_340)] flex items-center justify-center">
            <span className="text-xs font-bold text-black font-[Orbitron]">T</span>
          </div>
          <span className="text-xl font-bold font-[Orbitron] tracking-wider neon-text">TELFAZ</span>
        </div>
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <button
              onClick={() => navigate('/dashboard')}
              className="px-5 py-2 rounded-lg bg-[oklch(0.78_0.15_192)] text-black font-semibold text-sm hover:bg-[oklch(0.85_0.15_192)] transition-colors btn-press"
            >
              Dashboard
            </button>
          ) : (
            <button
              onClick={handleGetStarted}
              className="px-5 py-2 rounded-lg bg-[oklch(0.78_0.15_192)] text-black font-semibold text-sm hover:bg-[oklch(0.85_0.15_192)] transition-colors btn-press"
            >
              Sign In
            </button>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 px-6 lg:px-12 pt-16 pb-24 lg:pt-24 lg:pb-32">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: Text */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
            >
              <div className="live-badge mb-6">ON AIR</div>
              <h1 className="text-4xl lg:text-6xl font-bold font-[Orbitron] leading-tight mb-6">
                <span className="neon-text">AI Broadcast</span>
                <br />
                <span className="text-foreground">Control Room</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-lg mb-8 leading-relaxed">
                Enter the future of AI interaction. Chat, generate images, analyze visuals, and more — all powered by free cloud AI, no API keys required.
              </p>
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={handleGetStarted}
                  className="px-8 py-3 rounded-lg bg-[oklch(0.78_0.15_192)] text-black font-semibold hover:bg-[oklch(0.85_0.15_192)] transition-all hover:shadow-[0_0_30px_oklch(0.78_0.15_192/40%)] btn-press"
                >
                  Start Broadcasting
                </button>
                <button
                  onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                  className="px-8 py-3 rounded-lg border border-[oklch(0.78_0.15_192/40%)] text-[oklch(0.85_0.18_192)] font-semibold hover:bg-[oklch(0.78_0.15_192/10%)] transition-all btn-press"
                >
                  Explore Tools
                </button>
              </div>
            </motion.div>

            {/* Right: Hero Image */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="relative"
            >
              <div className="relative rounded-2xl overflow-hidden border border-[oklch(0.78_0.15_192/20%)] shadow-[0_0_60px_oklch(0.78_0.15_192/15%)]">
                <img
                  src={HERO_IMG}
                  alt="AI Broadcast Control Room"
                  className="w-full h-auto object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
                <div className="absolute top-4 right-4 live-badge">LIVE</div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative z-10 px-6 lg:px-12 py-24">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl lg:text-4xl font-bold font-[Orbitron] mb-4">
              <span className="neon-text">Broadcast</span> Tools
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A full suite of AI-powered tools at your fingertips. No API keys, no costs — just pure creative power.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="glass-card p-6 relative overflow-hidden group"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${
                  feature.color === 'cyan' ? 'bg-[oklch(0.78_0.15_192/15%)]' :
                  feature.color === 'magenta' ? 'bg-[oklch(0.65_0.2_340/15%)]' :
                  'bg-[oklch(0.8_0.18_80/15%)]'
                }`}>
                  <feature.icon className={`w-6 h-6 ${
                    feature.color === 'cyan' ? 'text-[oklch(0.85_0.18_192)]' :
                    feature.color === 'magenta' ? 'text-[oklch(0.75_0.25_340)]' :
                    'text-[oklch(0.85_0.18_80)]'
                  }`} />
                </div>
                <h3 className="text-lg font-semibold mb-2 text-foreground">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
                {/* Scan line hover effect */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none scan-lines" />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border/50 px-6 lg:px-12 py-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-[Orbitron] text-sm font-bold neon-text">TELFAZ</span>
            <span className="text-xs text-muted-foreground">Powered by Puter.js</span>
          </div>
          <p className="text-xs text-muted-foreground">Free AI tools. No API keys. No tracking. Open source cloud.</p>
        </div>
      </footer>
    </div>
  );
}
