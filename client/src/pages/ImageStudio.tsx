import { useState } from 'react';
import { useLocation } from 'wouter';
import { ArrowLeft, Wand2, Download, Loader2, ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getPuter } from '@/lib/puter';

const STUDIO_IMG = 'https://d2xsxph8kpxj0f.cloudfront.net/95770909/cYyF9ZSZgQwLoQmoeHFEt3/telfaz-image-studio-cXDtAWasdkcq6KQePx2HKi.webp';

interface GeneratedImage {
  id: string;
  prompt: string;
  url: string;
  timestamp: number;
}

export default function ImageStudio() {
  const [, navigate] = useLocation();
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [currentImage, setCurrentImage] = useState<string | null>(null);

  const generateImage = async () => {
    if (!prompt.trim() || isGenerating) return;
    setError(null);
    setIsGenerating(true);

    try {
      const p = await getPuter();
      const imageEl = await p.ai.txt2img(prompt.trim());

      // txt2img returns an <img> element, get its src
      const imageUrl = imageEl.src;

      const newImage: GeneratedImage = {
        id: Date.now().toString(),
        prompt: prompt.trim(),
        url: imageUrl,
        timestamp: Date.now(),
      };

      setCurrentImage(imageUrl);
      setGeneratedImages(prev => [newImage, ...prev]);

      // Save to Puter KV
      try {
        const history = [newImage, ...generatedImages].slice(0, 20);
        await p.kv.set('telfaz_image_history', JSON.stringify(history));
      } catch (e) {
        console.log('Could not save image history');
      }
    } catch (e: any) {
      console.error('Image generation error:', e);
      setError(e?.message || 'Failed to generate image. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadImage = (url: string, promptText: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = `telfaz-${promptText.slice(0, 30).replace(/\s+/g, '-')}.png`;
    a.click();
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
            <h1 className="text-base font-semibold font-[Orbitron] neon-text-magenta">Image Studio</h1>
            <p className="text-xs text-muted-foreground">AI-powered image generation</p>
          </div>
        </div>
        <div className="live-badge">LIVE</div>
      </header>

      <div className="relative z-10 max-w-5xl mx-auto p-6">
        {/* Hero Banner */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-2xl overflow-hidden mb-8 h-48 lg:h-56"
        >
          <img src={STUDIO_IMG} alt="Image Studio" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/60 to-transparent" />
          <div className="absolute inset-0 flex items-center p-8">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold font-[Orbitron] neon-text-magenta mb-2">Create with AI</h2>
              <p className="text-sm text-muted-foreground max-w-md">Describe any image and watch it come to life. Powered by free AI models.</p>
            </div>
          </div>
        </motion.div>

        {/* Input Section */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6 mb-8"
        >
          <label className="text-sm font-medium text-foreground mb-3 block">Describe your image</label>
          <div className="flex gap-3">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="A futuristic city at sunset with flying cars and neon lights..."
              rows={3}
              className="flex-1 bg-secondary/30 border border-border/50 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:border-[oklch(0.65_0.2_340/50%)] transition-colors"
            />
          </div>
          <div className="flex items-center justify-between mt-4">
            <p className="text-xs text-muted-foreground">Be descriptive for better results</p>
            <button
              onClick={generateImage}
              disabled={!prompt.trim() || isGenerating}
              className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[oklch(0.65_0.2_340)] text-white font-semibold text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[oklch(0.7_0.2_340)] transition-all hover:shadow-[0_0_20px_oklch(0.65_0.2_340/40%)] btn-press"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" />
                  Generate
                </>
              )}
            </button>
          </div>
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

        {/* Loading Animation */}
        <AnimatePresence>
          {isGenerating && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card p-12 mb-8 flex flex-col items-center justify-center"
            >
              <div className="relative w-24 h-24 mb-6">
                <div className="absolute inset-0 rounded-full border-2 border-[oklch(0.65_0.2_340/30%)] animate-ping" />
                <div className="absolute inset-2 rounded-full border-2 border-[oklch(0.78_0.15_192/30%)] animate-ping" style={{ animationDelay: '0.5s' }} />
                <div className="absolute inset-4 rounded-full border-2 border-[oklch(0.65_0.2_340/50%)] animate-pulse" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Wand2 className="w-8 h-8 text-[oklch(0.75_0.25_340)] animate-pulse" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground">Generating your image...</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Current Image */}
        {currentImage && !isGenerating && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-4 mb-8"
          >
            <div className="relative rounded-xl overflow-hidden">
              <img src={currentImage} alt="Generated" className="w-full h-auto max-h-[500px] object-contain bg-black/30 rounded-xl" />
            </div>
            <div className="flex items-center justify-between mt-4 px-2">
              <p className="text-xs text-muted-foreground truncate max-w-[70%]">{generatedImages[0]?.prompt}</p>
              <button
                onClick={() => downloadImage(currentImage, generatedImages[0]?.prompt || 'image')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary/50 border border-border/50 text-xs text-foreground hover:bg-secondary transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </button>
            </div>
          </motion.div>
        )}

        {/* Gallery */}
        {generatedImages.length > 1 && (
          <div>
            <h3 className="text-lg font-semibold font-[Orbitron] mb-4 neon-text-magenta">Previous Generations</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {generatedImages.slice(1).map((img) => (
                <motion.div
                  key={img.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="glass-card p-2 group cursor-pointer"
                  onClick={() => setCurrentImage(img.url)}
                >
                  <div className="rounded-lg overflow-hidden aspect-square">
                    <img src={img.url} alt={img.prompt} className="w-full h-full object-cover" />
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-2 px-1 truncate">{img.prompt}</p>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {generatedImages.length === 0 && !isGenerating && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-20 h-20 rounded-2xl bg-[oklch(0.65_0.2_340/10%)] border border-[oklch(0.65_0.2_340/20%)] flex items-center justify-center mb-6">
              <ImageIcon className="w-10 h-10 text-[oklch(0.75_0.25_340)]" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No images yet</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              Enter a prompt above and click Generate to create your first AI image.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
