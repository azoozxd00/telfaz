import { useState } from 'react';
import { useLocation } from 'wouter';
import { ArrowLeft, Upload, Link as LinkIcon, Eye, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { Streamdown } from 'streamdown';
import { getPuter } from '@/lib/puter';

const VISION_IMG = 'https://d2xsxph8kpxj0f.cloudfront.net/95770909/cYyF9ZSZgQwLoQmoeHFEt3/telfaz-vision-63xGMM9qsfSRMK4xt8ANMC.webp';

export default function ImageAnalysis() {
  const [, navigate] = useLocation();
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'url' | 'upload'>('url');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target?.result as string;
        setImagePreview(dataUrl);
        setImageUrl(dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async () => {
    if (!imageUrl.trim() || isAnalyzing) return;
    setError(null);
    setAnalysis(null);
    setIsAnalyzing(true);

    try {
      const p = await getPuter();
      const response = await p.ai.chat(
        'Analyze this image in detail. Describe what you see, including objects, colors, composition, mood, and any text visible.',
        imageUrl.trim(),
        { model: 'gpt-4o-mini' }
      );

      const text = typeof response === 'string' ? response : response?.message?.content || response?.text || JSON.stringify(response);
      setAnalysis(text);
    } catch (e: any) {
      console.error('Vision error:', e);
      setError(e?.message || 'Failed to analyze image. Make sure the image URL is accessible.');
    } finally {
      setIsAnalyzing(false);
    }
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
            <h1 className="text-base font-semibold font-[Orbitron] neon-text">Image Analysis</h1>
            <p className="text-xs text-muted-foreground">AI vision & understanding</p>
          </div>
        </div>
        <div className="live-badge">LIVE</div>
      </header>

      <div className="relative z-10 max-w-4xl mx-auto p-6">
        {/* Banner */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-2xl overflow-hidden mb-8 h-40"
        >
          <img src={VISION_IMG} alt="Vision Analysis" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/60 to-transparent" />
          <div className="absolute inset-0 flex items-center p-8">
            <div>
              <h2 className="text-2xl font-bold font-[Orbitron] neon-text mb-2">AI Vision</h2>
              <p className="text-sm text-muted-foreground max-w-md">Upload an image or provide a URL to get AI-powered analysis.</p>
            </div>
          </div>
        </motion.div>

        {/* Mode Toggle */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setMode('url')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              mode === 'url' ? 'bg-[oklch(0.78_0.15_192/15%)] text-[oklch(0.85_0.18_192)] border border-[oklch(0.78_0.15_192/30%)]' : 'bg-secondary/30 text-muted-foreground border border-transparent'
            }`}
          >
            <LinkIcon className="w-4 h-4" />
            Image URL
          </button>
          <button
            onClick={() => setMode('upload')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              mode === 'upload' ? 'bg-[oklch(0.78_0.15_192/15%)] text-[oklch(0.85_0.18_192)] border border-[oklch(0.78_0.15_192/30%)]' : 'bg-secondary/30 text-muted-foreground border border-transparent'
            }`}
          >
            <Upload className="w-4 h-4" />
            Upload
          </button>
        </div>

        {/* Input */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6 mb-6"
        >
          {mode === 'url' ? (
            <div>
              <label className="text-sm font-medium mb-2 block">Image URL</label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => { setImageUrl(e.target.value); setImagePreview(e.target.value); }}
                placeholder="https://example.com/image.jpg"
                className="w-full bg-secondary/30 border border-border/50 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[oklch(0.78_0.15_192/50%)] transition-colors"
              />
            </div>
          ) : (
            <div>
              <label className="text-sm font-medium mb-2 block">Upload Image</label>
              <div className="border-2 border-dashed border-border/50 rounded-xl p-8 text-center hover:border-[oklch(0.78_0.15_192/40%)] transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload"
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">Click to upload or drag & drop</p>
                  <p className="text-xs text-muted-foreground mt-1">PNG, JPG, WEBP up to 10MB</p>
                </label>
              </div>
            </div>
          )}

          {/* Preview */}
          {imagePreview && (
            <div className="mt-4 rounded-xl overflow-hidden border border-border/50">
              <img src={imagePreview} alt="Preview" className="w-full max-h-64 object-contain bg-black/20" />
            </div>
          )}

          <button
            onClick={analyzeImage}
            disabled={!imageUrl.trim() || isAnalyzing}
            className="mt-4 flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[oklch(0.78_0.15_192)] text-black font-semibold text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[oklch(0.85_0.15_192)] transition-all hover:shadow-[0_0_20px_oklch(0.78_0.15_192/40%)] btn-press"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Eye className="w-4 h-4" />
                Analyze Image
              </>
            )}
          </button>
        </motion.div>

        {/* Error */}
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-4 rounded-xl bg-destructive/10 border border-destructive/30 text-sm text-destructive mb-6"
          >
            {error}
          </motion.div>
        )}

        {/* Analysis Result */}
        {analysis && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6"
          >
            <h3 className="text-lg font-semibold font-[Orbitron] mb-4 neon-text">Analysis Result</h3>
            <div className="prose prose-invert prose-sm max-w-none text-sm leading-relaxed">
              <Streamdown>{analysis}</Streamdown>
            </div>
          </motion.div>
        )}

        {/* Empty State */}
        {!analysis && !isAnalyzing && !error && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-16 h-16 rounded-2xl bg-[oklch(0.78_0.15_192/10%)] border border-[oklch(0.78_0.15_192/20%)] flex items-center justify-center mb-4">
              <Eye className="w-8 h-8 text-[oklch(0.85_0.18_192)]" />
            </div>
            <p className="text-sm text-muted-foreground max-w-md">
              Provide an image URL or upload a file, then click Analyze to get AI-powered insights.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
