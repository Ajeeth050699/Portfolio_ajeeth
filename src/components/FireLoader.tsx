import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface FireLoaderProps {
  disabled?: boolean;
  onComplete?: () => void;
}

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  kind: 'flame' | 'spark';
}

const BOOT_STEPS = [
  'BOOTING REACT ENGINE',
  'IGNITING PARALLAX LAYERS',
  'FORGING INTERACTIVE UI',
  'CALIBRATING HUD SYSTEMS',
  'READY TO LAUNCH',
];

export function FireLoader({ disabled, onComplete }: FireLoaderProps) {
  const [visible, setVisible] = useState(!disabled);
  const [splitting, setSplitting] = useState(false);
  const [progress, setProgress] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const finishedRef = useRef(false);

  const finish = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setSplitting(true);
    setTimeout(() => {
      setVisible(false);
      onComplete?.();
    }, 680);
  };

  // Lock page scroll while loader plays
  useEffect(() => {
    if (!visible) {
      document.body.style.overflow = '';
      return;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [visible]);

  // Smooth power-up progress timer (~2.2s -> split reveal)
  useEffect(() => {
    if (!visible || disabled) return;
    const duration = 2250;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      // Slight dramatic hesitation near 86% then surge to 100%
      const eased =
        t < 0.72
          ? (t / 0.72) * 0.84
          : 0.84 + Math.pow((t - 0.72) / 0.28, 1.35) * 0.16;
      setProgress(Math.min(Math.round(eased * 100), 100));

      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setTimeout(finish, 240);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible, disabled]);

  // Live HTML5 Canvas Fire & Ember Engine
  useEffect(() => {
    if (!visible || disabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;
    const embers: Ember[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawn = (kind: Ember['kind']) => {
      const spread = kind === 'flame' ? w * 0.62 : w * 0.88;
      const cx = w * 0.5;
      const x = cx + (Math.random() - 0.5) * spread;
      const y = h + 12 + Math.random() * 24;
      const maxLife = kind === 'flame' ? 45 + Math.random() * 40 : 65 + Math.random() * 75;
      embers.push({
        x,
        y,
        vx: (Math.random() - 0.5) * (kind === 'flame' ? 1.4 : 2.6),
        vy: kind === 'flame' ? -(2.2 + Math.random() * 3.8) : -(3.2 + Math.random() * 5.2),
        size: kind === 'flame' ? 18 + Math.random() * 38 : 1.4 + Math.random() * 3.2,
        life: 0,
        maxLife,
        kind,
      });
    };

    const render = () => {
      ctx.clearRect(0, 0, w, h);

      // Ambient molten bottom glow
      const baseGlow = ctx.createRadialGradient(w * 0.5, h * 1.02, 20, w * 0.5, h * 0.9, w * 0.62);
      baseGlow.addColorStop(0, 'rgba(255, 190, 60, 0.42)');
      baseGlow.addColorStop(0.28, 'rgba(255, 82, 16, 0.34)');
      baseGlow.addColorStop(0.62, 'rgba(180, 20, 0, 0.14)');
      baseGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = baseGlow;
      ctx.fillRect(0, 0, w, h);

      // Emit flames and glowing sparks
      const flameBurst = w < 640 ? 2 : 4;
      const sparkBurst = w < 640 ? 2 : 3;
      for (let i = 0; i < flameBurst; i++) spawn('flame');
      for (let i = 0; i < sparkBurst; i++) spawn('spark');

      ctx.globalCompositeOperation = 'lighter';

      for (let i = embers.length - 1; i >= 0; i--) {
        const p = embers[i];
        p.life += 1;
        const ratio = p.life / p.maxLife;
        if (ratio >= 1) {
          embers.splice(i, 1);
          continue;
        }

        // Subtle upward turbulence
        p.vx += Math.sin(p.life * 0.18 + i) * (p.kind === 'flame' ? 0.04 : 0.08);
        p.x += p.vx;
        p.y += p.vy;

        if (p.kind === 'flame') {
          const r = p.size * (1 - ratio * 0.55);
          const alpha = (1 - ratio) * 0.22;
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
          if (ratio < 0.35) {
            g.addColorStop(0, `rgba(255, 240, 175, ${alpha * 1.4})`);
            g.addColorStop(0.45, `rgba(255, 118, 20, ${alpha})`);
            g.addColorStop(1, 'rgba(255, 30, 0, 0)');
          } else {
            g.addColorStop(0, `rgba(255, 92, 18, ${alpha})`);
            g.addColorStop(0.6, `rgba(210, 24, 0, ${alpha * 0.6})`);
            g.addColorStop(1, 'rgba(0, 0, 0, 0)');
          }
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const alpha = (1 - ratio) * 0.9;
          ctx.fillStyle =
            ratio < 0.4
              ? `rgba(255, 246, 190, ${alpha})`
              : `rgba(255, 96, 20, ${alpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1 - ratio * 0.45), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalCompositeOperation = 'source-over';
      raf = requestAnimationFrame(render);
    };

    resize();
    raf = requestAnimationFrame(render);
    window.addEventListener('resize', resize, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [visible, disabled]);

  if (disabled || !visible) return null;

  const stepIndex = Math.min(Math.floor((progress / 100) * BOOT_STEPS.length), BOOT_STEPS.length - 1);

  return (
    <AnimatePresence>
      <div
        className={`fire-loader ${splitting ? 'is-splitting' : ''}`}
        role="status"
        aria-label="Loading portfolio"
      >
        {/* Top & bottom blast shutter doors */}
        <motion.div
          className="loader-shutter top"
          animate={splitting ? { y: '-102%' } : { y: '0%' }}
          transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
        />
        <motion.div
          className="loader-shutter bottom"
          animate={splitting ? { y: '102%' } : { y: '0%' }}
          transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
        />

        {/* Fiery seam burst right at split */}
        <motion.div
          className="loader-seam"
          initial={{ scaleX: 0, opacity: 0 }}
          animate={
            splitting
              ? { scaleX: 1, opacity: [0, 1, 0], height: [2, 14, 0] }
              : { scaleX: progress / 100, opacity: 0.55 }
          }
          transition={{ duration: splitting ? 0.5 : 0.15 }}
        />

        {/* Live Fire Canvas */}
        <motion.canvas
          ref={canvasRef}
          className="fire-canvas"
          animate={splitting ? { opacity: 0 } : { opacity: 1 }}
          transition={{ duration: 0.35 }}
          aria-hidden="true"
        />

        {/* Centerpiece Ignition Core & Title */}
        <motion.div
          className="loader-content"
          animate={
            splitting
              ? { opacity: 0, scale: 1.18, filter: 'blur(8px)' }
              : { opacity: 1, scale: 1, filter: 'blur(0px)' }
          }
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Shockwave ring */}
          <motion.div
            className="loader-shockwave"
            animate={
              splitting
                ? { scale: 2.8, opacity: [0.9, 0] }
                : { scale: [0.92, 1.06, 0.92], opacity: [0.25, 0.65, 0.25] }
            }
            transition={{
              duration: splitting ? 0.55 : 2.2,
              repeat: splitting ? 0 : Infinity,
              ease: 'easeInOut',
            }}
            aria-hidden="true"
          />

          {/* Glowing flame crest */}
          <motion.div
            className="loader-crest"
            initial={{ scale: 0.6, opacity: 0, rotate: -45 }}
            animate={{ scale: 1, opacity: 1, rotate: 45 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden="true"
          >
            <span className="crest-core" />
          </motion.div>

          <motion.div
            className="loader-kicker mono"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
          >
            AJEETH R® // IGNITION SEQUENCE
          </motion.div>

          <motion.h1
            className="loader-title"
            data-text="FRONTEND"
            initial={{ opacity: 0, y: 24, letterSpacing: '0.28em' }}
            animate={{ opacity: 1, y: 0, letterSpacing: '0.08em' }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="fire-text">FRONTEND</span>
          </motion.h1>

          <motion.div
            className="loader-subtitle"
            initial={{ opacity: 0, y: 18, letterSpacing: '0.45em' }}
            animate={{ opacity: 1, y: 0, letterSpacing: '0.22em' }}
            transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="fire-sub-text">DEVELOPER</span>
          </motion.div>

          {/* Molten Power-Up Progress Bar */}
          <div className="loader-progress-box">
            <div className="loader-meta mono">
              <span className="loader-step">{BOOT_STEPS[stepIndex]}</span>
              <span className="loader-pct">{String(progress).padStart(3, '0')}%</span>
            </div>
            <div className="loader-bar-track">
              <div className="loader-bar-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </motion.div>

        {/* Skip button */}
        <motion.button
          type="button"
          className="loader-skip mono"
          onClick={finish}
          animate={splitting ? { opacity: 0 } : { opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          SKIP INTRO ↵
        </motion.button>
      </div>
    </AnimatePresence>
  );
}
