import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Download, 
  Play, 
  Pause, 
  RefreshCw, 
  Sliders, 
  FileImage, 
  Check, 
  Info,
  Tv
} from 'lucide-react';
import { Language } from '../types';

interface CanvasSlideshowProps {
  isDarkMode: boolean;
  currentLanguage: Language;
}

interface SlideData {
  title: string;
  subtitle: string;
  bullets: string[];
  accentText: string;
  illustrationType: 'phone' | 'chart' | 'bell' | 'shield';
}

type SlideTheme = 'cosmic' | 'emerald' | 'minimal' | 'sunset';

export default function CanvasSlideshow({ isDarkMode, currentLanguage }: CanvasSlideshowProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeTheme, setActiveTheme] = useState<SlideTheme>('cosmic');
  const [exporting, setExporting] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  // Uzbek Slide Contents (High-quality copywriting)
  const slides: SlideData[] = [
    {
      title: "Sobirbek Smartfon Do'koni",
      subtitle: "Kelajak texnologiyalari va premium gadjetlar olami",
      bullets: [
        "Eng so'nggi rusumdagi smartfonlar va noutbuklar",
        "Sifat kafolati va rasmiy ishlab chiqaruvchi kafolati",
        "Doimiy mijozlar uchun maxsus chegirmalar va bonuslar",
        "Tezkor yetkazib berish va doimiy texnik ko'mak"
      ],
      accentText: "EKSKLYUZIV GADJETLAR",
      illustrationType: 'phone'
    },
    {
      title: "Jonli Narxlar Tahlili",
      subtitle: "Narxlar o'zgarishini real vaqtda kuzatib boring",
      bullets: [
        "Bozordagi talabga qarab dinamik yangilanuvchi narxlar",
        "Narxlarning tushishi va ko'tarilishini ko'rsatuvchi trendlar",
        "Eng optimal va eng foydali xarid vaqtini aniqlash imkoni",
        "Narxlar tarixi arxivi va batafsil tahliliy grafiklar"
      ],
      accentText: "DINAMIK NARXLAR",
      illustrationType: 'chart'
    },
    {
      title: "Tezkor Savdo Simulyatsiyasi",
      subtitle: "Do'konimizning qulay interfeysi va avtomatizatsiyasi",
      bullets: [
        "Birgina tugma orqali test xaridlarini amalga oshirish",
        "Xarid amalga oshirilganda darhol chiquvchi bildirishnomalar",
        "Mahsulot qoldiqlarining real vaqtda yangilanib borishi",
        "Doimiy yangilanuvchi jami savdolar va do'kon statistikasi"
      ],
      accentText: "AVTOMATIK TIZIM",
      illustrationType: 'bell'
    },
    {
      title: "Sifat Kafolati va Xavfsizlik",
      subtitle: "Mijozlarimiz xavfsizligi va qulayligi biz uchun eng muhim",
      bullets: [
        "100% xavfsiz va shaffof savdo ekotizimi",
        "Haqiqiy foydalanuvchi ma'lumotlari xavfsiz saqlanishi",
        "Muammolar yuzaga kelganda 24/7 tezkor texnik yordam",
        "Sifat nazorati va mahsulotlarni bepul almashtirish kafolati"
      ],
      accentText: "MUKAMMAL HIMOYA",
      illustrationType: 'shield'
    }
  ];

  // Auto-play interval
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying) {
      timer = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
      }, 5000);
    }
    return () => clearInterval(timer);
  }, [isPlaying, slides.length]);

  // Redraw Canvas when state changes
  useEffect(() => {
    drawSlide();
  }, [currentSlide, activeTheme, isDarkMode, currentLanguage]);

  const drawSlide = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const slide = slides[currentSlide];

    // Set Dimensions (HD 16:9 ratio)
    const w = 1200;
    const h = 675;
    canvas.width = w;
    canvas.height = h;

    // Clear and build gradient backdrop based on theme
    ctx.clearRect(0, 0, w, h);

    let primaryColor = '';
    let secondaryColor = '';
    let textColor = '';
    let mutedTextColor = '';
    let bulletColor = '';
    let accentBgColor = '';
    let accentTextColor = '';
    let gridColor = '';

    // Theme Configs
    if (activeTheme === 'cosmic') {
      // Cosmic Slate (Deep dark blue to gray)
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#0f172a'); // slate-900
      grad.addColorStop(1, '#020617'); // slate-950
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      primaryColor = '#3b82f6'; // blue-500
      secondaryColor = '#60a5fa'; // blue-400
      textColor = '#f8fafc'; // slate-50
      mutedTextColor = '#94a3b8'; // slate-400
      bulletColor = '#38bdf8'; // sky-400
      accentBgColor = 'rgba(59, 130, 246, 0.15)';
      accentTextColor = '#60a5fa';
      gridColor = 'rgba(148, 163, 184, 0.03)';
    } else if (activeTheme === 'emerald') {
      // Emerald Premium (Deep dark emerald to deep forest)
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#064e3b'); // emerald-900
      grad.addColorStop(1, '#022c22'); // emerald-950
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      primaryColor = '#10b981'; // emerald-500
      secondaryColor = '#34d399'; // emerald-400
      textColor = '#f0fdf4'; // green-50
      mutedTextColor = '#a7f3d0'; // green-200
      bulletColor = '#34d399';
      accentBgColor = 'rgba(16, 185, 129, 0.15)';
      accentTextColor = '#34d399';
      gridColor = 'rgba(16, 185, 129, 0.04)';
    } else if (activeTheme === 'sunset') {
      // Sunset Glow (Warm gradients)
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#1c1917'); // stone-900
      grad.addColorStop(1, '#0c0a09'); // stone-950
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      primaryColor = '#f97316'; // orange-500
      secondaryColor = '#facc15'; // yellow-400
      textColor = '#fafaf9'; // stone-50
      mutedTextColor = '#d6d3d1'; // stone-300
      bulletColor = '#fb923c';
      accentBgColor = 'rgba(249, 115, 22, 0.15)';
      accentTextColor = '#fb923c';
      gridColor = 'rgba(249, 115, 22, 0.04)';
    } else {
      // Minimal Light or Dark
      if (isDarkMode) {
        ctx.fillStyle = '#09090b'; // zinc-950
        ctx.fillRect(0, 0, w, h);
        primaryColor = '#2563eb';
        secondaryColor = '#3b82f6';
        textColor = '#f4f4f5';
        mutedTextColor = '#a1a1aa';
        bulletColor = '#3b82f6';
        accentBgColor = 'rgba(37, 99, 235, 0.1)';
        accentTextColor = '#3b82f6';
        gridColor = 'rgba(255, 255, 255, 0.015)';
      } else {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        primaryColor = '#2563eb';
        secondaryColor = '#1d4ed8';
        textColor = '#09090b';
        mutedTextColor = '#71717a';
        bulletColor = '#2563eb';
        accentBgColor = 'rgba(37, 99, 235, 0.06)';
        accentTextColor = '#1d4ed8';
        gridColor = 'rgba(9, 9, 11, 0.02)';
      }
    }

    // Draw Subtle Tech Grid Background
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    const gridSize = 40;
    for (let x = 0; x < w; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Draw Decorative Frame/Borders
    ctx.strokeStyle = primaryColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, w - 40, h - 40);

    // Draw Corner Tech Glyphs
    const len = 30;
    ctx.strokeStyle = secondaryColor;
    ctx.lineWidth = 5;
    // Top-Left
    ctx.beginPath();
    ctx.moveTo(20, 20 + len);
    ctx.lineTo(20, 20);
    ctx.lineTo(20 + len, 20);
    ctx.stroke();
    // Top-Right
    ctx.beginPath();
    ctx.moveTo(w - 20 - len, 20);
    ctx.lineTo(w - 20, 20);
    ctx.lineTo(w - 20, 20 + len);
    ctx.stroke();
    // Bottom-Left
    ctx.beginPath();
    ctx.moveTo(20, h - 20 - len);
    ctx.lineTo(20, h - 20);
    ctx.lineTo(20 + len, h - 20);
    ctx.stroke();
    // Bottom-Right
    ctx.beginPath();
    ctx.moveTo(w - 20 - len, h - 20);
    ctx.lineTo(w - 20, h - 20);
    ctx.lineTo(w - 20, h - 20 - len);
    ctx.stroke();

    // Draw Accent Badge (e.g. "SMARTFON DO'KONI TAQDIMOTI")
    ctx.font = 'bold 11px "JetBrains Mono", monospace';
    ctx.fillStyle = bulletColor;
    ctx.fillText("SOBIRBEK ONLINE SHOP • INTERACTIVE PRESENTATION", 50, 60);

    // Draw Decorative Wave/Line in bottom margin
    ctx.beginPath();
    ctx.strokeStyle = primaryColor;
    ctx.lineWidth = 1.5;
    ctx.moveTo(50, h - 60);
    ctx.lineTo(w - 50, h - 60);
    ctx.stroke();

    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillStyle = mutedTextColor;
    ctx.fillText(`SLAYD ${currentSlide + 1} / ${slides.length}`, 50, h - 42);
    ctx.fillText("canvas slayd tizimi • uzbek tili eksport", w - 320, h - 42);

    // DRAW SLIDE CONTENT
    // 1. Accent Category Badge
    ctx.fillStyle = accentBgColor;
    ctx.beginPath();
    const badgeText = slide.accentText;
    ctx.roundRect(50, 95, 200, 32, 6);
    ctx.fill();

    ctx.font = 'black 12px "Inter", sans-serif';
    ctx.fillStyle = accentTextColor;
    ctx.textAlign = 'center';
    ctx.fillText(badgeText, 150, 115);

    // Reset align
    ctx.textAlign = 'left';

    // 2. Main Slide Title
    ctx.font = '800 42px "Inter", sans-serif';
    ctx.fillStyle = textColor;
    ctx.fillText(slide.title, 50, 185);

    // 3. Subtitle
    ctx.font = '500 18px "Inter", sans-serif';
    ctx.fillStyle = mutedTextColor;
    ctx.fillText(slide.subtitle, 50, 225);

    // 4. Draw Bullet Points with custom icons/bullets
    let startY = 285;
    const spacingY = 55;
    ctx.font = '500 16px "Inter", sans-serif';

    slide.bullets.forEach((bullet) => {
      // Bullet Glow Spot
      ctx.fillStyle = bulletColor;
      ctx.beginPath();
      ctx.arc(65, startY - 5, 5, 0, Math.PI * 2);
      ctx.fill();

      // Outer ring
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(65, startY - 5, 9, 0, Math.PI * 2);
      ctx.stroke();

      // Text
      ctx.fillStyle = textColor;
      ctx.fillText(bullet, 95, startY);
      startY += spacingY;
    });

    // 5. Draw Decorative Illustration on the Right
    drawIllustration(ctx, slide.illustrationType, w - 380, 150, 300, 300, primaryColor, secondaryColor, textColor, mutedTextColor);
  };

  const drawIllustration = (
    ctx: CanvasRenderingContext2D,
    type: string,
    x: number,
    y: number,
    w: number,
    h: number,
    primaryColor: string,
    secondaryColor: string,
    textColor: string,
    mutedTextColor: string
  ) => {
    ctx.save();
    
    // Draw containment box background
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, h);

    if (type === 'phone') {
      // Drawing beautiful vector smart phone representation on canvas
      const px = x + w / 2 - 70;
      const py = y + 20;
      const pw = 140;
      const ph = 260;

      // Phone Body
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 24);
      ctx.fill();
      
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 24);
      ctx.stroke();

      // Screen Inner
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(px + 6, py + 6, pw - 12, ph - 12, 18);
      ctx.fill();

      // Island notch
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.roundRect(px + pw / 2 - 25, py + 12, 50, 10, 5);
      ctx.fill();

      // Abstract Glowing Spheres/UI inside screen
      ctx.fillStyle = secondaryColor;
      ctx.beginPath();
      ctx.arc(px + pw / 2, py + ph / 2 - 20, 30, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = textColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px + pw / 2, py + ph / 2 - 20, 42, 0, Math.PI * 2);
      ctx.stroke();

      // Mock lines representing UI text
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.fillRect(px + 20, py + ph - 50, pw - 40, 8);
      ctx.fillRect(px + 35, py + ph - 35, pw - 70, 6);

    } else if (type === 'chart') {
      // Dynamic Glowing Price Analytics Chart Representation
      const cx = x + 30;
      const cy = y + 30;
      const cw = w - 60;
      const ch = h - 60;

      // Draw horizontal reference lines
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const lineY = cy + (ch / 4) * i;
        ctx.beginPath();
        ctx.moveTo(cx, lineY);
        ctx.lineTo(cx + cw, lineY);
        ctx.stroke();
      }

      // Draw spline chart path
      const points = [
        { x: cx, y: cy + ch - 40 },
        { x: cx + cw * 0.25, y: cy + ch - 120 },
        { x: cx + cw * 0.5, y: cy + ch - 60 },
        { x: cx + cw * 0.75, y: cy + 40 },
        { x: cx + cw, y: cy + 100 }
      ];

      // Trend gradient fill
      const areaGrad = ctx.createLinearGradient(cx, cy, cx, cy + ch);
      areaGrad.addColorStop(0, 'rgba(59, 130, 246, 0.25)');
      areaGrad.addColorStop(1, 'rgba(59, 130, 246, 0)');
      ctx.fillStyle = areaGrad;

      ctx.beginPath();
      ctx.moveTo(points[0].x, cy + ch);
      points.forEach(p => ctx.lineTo(p.x, p.y));
      ctx.lineTo(points[points.length - 1].x, cy + ch);
      ctx.closePath();
      ctx.fill();

      // Draw Main Spline Line
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
      }
      ctx.stroke();

      // Highlight target node
      const target = points[3];
      ctx.fillStyle = '#10b981'; // Green spike
      ctx.beginPath();
      ctx.arc(target.x, target.y, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = textColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(target.x, target.y, 14, 0, Math.PI * 2);
      ctx.stroke();

      // Trend Up arrow icon
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 12px "Inter", sans-serif';
      ctx.fillText("+24% LIVE", target.x + 20, target.y - 10);

    } else if (type === 'bell') {
      // Interactive Sales Notification Alert Icon Representation
      const bx = x + w / 2;
      const by = y + h / 2 - 10;

      // Drawing stylized sales bell on canvas
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = 6;
      ctx.fillStyle = 'rgba(59, 130, 246, 0.1)';

      // Bell top dome
      ctx.beginPath();
      ctx.arc(bx, by - 10, 45, Math.PI, 0);
      ctx.lineTo(bx + 45, by + 40);
      ctx.lineTo(bx - 45, by + 40);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Bell Clapper bottom
      ctx.fillStyle = secondaryColor;
      ctx.beginPath();
      ctx.arc(bx, by + 45, 14, 0, Math.PI * 2);
      ctx.fill();

      // Active vibration waves
      ctx.strokeStyle = '#ef4444'; // red alerts
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(bx - 65, by + 10, 15, Math.PI * 0.7, Math.PI * 1.3);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(bx + 65, by + 10, 15, Math.PI * 1.7, Math.PI * 0.3);
      ctx.stroke();

    } else if (type === 'shield') {
      // Sifat Kafolati Security Shield Vector Representation
      const sx = x + w / 2;
      const sy = y + h / 2 - 15;

      ctx.fillStyle = 'rgba(16, 185, 129, 0.1)';
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = 5;

      // Draw stylized shield shape
      ctx.beginPath();
      ctx.moveTo(sx, sy - 50);
      ctx.lineTo(sx + 50, sy - 50);
      ctx.lineTo(sx + 45, sy + 15);
      ctx.quadraticCurveTo(sx, sy + 65, sx, sy + 80);
      ctx.quadraticCurveTo(sx, sy + 65, sx - 45, sy + 15);
      ctx.lineTo(sx - 50, sy - 50);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Shield interior checkmark
      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(sx - 18, sy + 5);
      ctx.lineTo(sx - 4, sy + 18);
      ctx.lineTo(sx + 20, sy - 12);
      ctx.stroke();
    }

    ctx.restore();
  };

  // Export Canvas Slide to PNG image file
  const handleExport = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setExporting(true);

    try {
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      const filename = `sobirbek-shop-slayd-${currentSlide + 1}-${activeTheme}.png`;
      link.download = filename;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Exporting canvas failed:", err);
    } finally {
      setTimeout(() => setExporting(false), 800);
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl p-5 shadow-md overflow-hidden mb-8" id="canvas-presentation-section">
      
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-150 dark:border-zinc-800 pb-4 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center text-white">
              <Tv className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-gray-900 dark:text-zinc-100 uppercase tracking-wider flex items-center gap-1.5">
                Ta'limot & Slaydlar Doskoni
                <span className="text-[10px] font-black font-mono px-1.5 py-0.2 bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/40 rounded">
                  CANVAS 2D
                </span>
              </h3>
              <p className="text-[11px] text-gray-400 dark:text-zinc-500 font-medium">
                Do'kon haqida interaktiv taqdimot slaydlar tizimi. Slaydlarni rasm shaklida eksport qiling.
              </p>
            </div>
          </div>
        </div>

        {/* Dynamic Controls Bar */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Theme switcher */}
          <div className="flex bg-gray-100 dark:bg-zinc-950 p-0.5 rounded border border-gray-200/50 dark:border-zinc-800">
            {(['cosmic', 'emerald', 'sunset', 'minimal'] as SlideTheme[]).map((theme) => (
              <button
                key={theme}
                onClick={() => setActiveTheme(theme)}
                className={`text-[9px] font-black px-2 py-1 rounded uppercase tracking-wider transition-all cursor-pointer ${
                  activeTheme === theme
                    ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-gray-400 hover:text-gray-700 dark:hover:text-zinc-300'
                }`}
              >
                {theme}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowHelp(!showHelp)}
            className="p-1.5 rounded bg-gray-100 dark:bg-zinc-950 text-gray-500 dark:text-zinc-400 hover:bg-gray-200 dark:hover:bg-zinc-850 transition-colors"
            title="Yordam"
          >
            <Info className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Info Warning message drawer */}
      <AnimatePresence>
        {showHelp && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-blue-50/50 dark:bg-blue-950/10 border border-blue-100 dark:border-blue-950/40 p-3 rounded-lg mb-4 text-xs text-blue-800 dark:text-blue-300 flex items-start gap-2"
          >
            <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Interaktiv Canvas Doskasi nima?</p>
              <p className="mt-1 leading-relaxed">
                Ushbu doska yordamida do'konimizning ishlash prinsiplari, joriy etilgan eng so'nggi texnologiyalar hamda narxlar tahlilini slayd ko'rinishida kuzatishingiz mumkin. Canvas elementi orqali barcha grafiklar real vaqtda chiziladi va <strong>Eksport</strong> tugmasi orqali istalgan slaydingizni O'zbek tilidagi chiroyli PNG formatdagi rasm fayliga yuklab olishingiz mumkin.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Canvas Viewport Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        
        {/* Canvas Display */}
        <div className="lg:col-span-8 flex flex-col items-center">
          <div className="relative w-full aspect-video max-w-3xl bg-slate-900 dark:bg-zinc-950 border border-gray-300 dark:border-zinc-800 rounded-xl overflow-hidden shadow-md flex items-center justify-center">
            <canvas 
              ref={canvasRef} 
              className="w-full h-full object-contain"
              id="presentation-html5-canvas"
            />
            {exporting && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex flex-col items-center justify-center text-white gap-2">
                <RefreshCw className="w-8 h-8 text-blue-400 animate-spin" />
                <p className="text-xs font-bold uppercase tracking-widest">Fayl shakllantirilmoqda...</p>
              </div>
            )}
          </div>
        </div>

        {/* Interactive Side Control Dashboard */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-gray-50 dark:bg-zinc-950/40 border border-gray-150 dark:border-zinc-800 rounded-xl p-4">
            <h4 className="text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-widest mb-3">
              KONTROLLER PANELI
            </h4>

            <div className="space-y-3.5">
              {/* Slider Navigator */}
              <div className="flex items-center justify-between bg-white dark:bg-zinc-900 border border-gray-200/60 dark:border-zinc-800 p-2.5 rounded-lg">
                <button
                  onClick={() => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)}
                  className="w-8 h-8 rounded bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-600 dark:text-zinc-300 flex items-center justify-center transition-all cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="text-center">
                  <span className="text-xs font-black text-gray-800 dark:text-zinc-200">
                    Slayd {currentSlide + 1} / {slides.length}
                  </span>
                  <p className="text-[10px] text-gray-400 mt-0.5 truncate max-w-[130px]">
                    {slides[currentSlide].title}
                  </p>
                </div>
                <button
                  onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
                  className="w-8 h-8 rounded bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-600 dark:text-zinc-300 flex items-center justify-center transition-all cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Autoplay & Export Buttons */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all border cursor-pointer ${
                    isPlaying 
                      ? 'bg-blue-50 border-blue-200 text-blue-600 dark:bg-blue-950/30 dark:border-blue-900/40 dark:text-blue-400 font-extrabold'
                      : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-100 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800'
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>PAUZA</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>AVTO-PLAY</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleExport}
                  className="py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm shadow-emerald-500/15 cursor-pointer"
                  title="Slaydni PNG formatda rasm fayli qilib yuklab olish"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>EKSPORT</span>
                </button>
              </div>

              <div className="border-t border-gray-200 dark:border-zinc-800 pt-3">
                <p className="text-[10px] font-bold text-gray-400 dark:text-zinc-500 uppercase tracking-widest mb-2">
                  SLAYD RO'YXATI
                </p>
                <div className="space-y-1.5">
                  {slides.map((s, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentSlide(idx)}
                      className={`w-full text-left px-3 py-2 rounded text-xs transition-all flex items-center justify-between border cursor-pointer ${
                        currentSlide === idx
                          ? 'bg-blue-600 border-blue-600 text-white font-bold'
                          : 'bg-white dark:bg-zinc-900 border-gray-150 dark:border-zinc-800/80 text-gray-600 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-800'
                      }`}
                    >
                      <span className="truncate max-w-[180px]">{s.title}</span>
                      <span className="text-[9px] font-mono opacity-80">0{idx + 1}</span>
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
