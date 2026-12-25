import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useSpring, useMotionValue } from 'framer-motion';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { socials } from '../data/portfolio';
import { BrandLogo } from './BrandLogo';

export const navSections = [
  { id: 'home', label: 'Home', sector: '01' },
  { id: 'studio', label: 'Studio', sector: '02' },
  { id: 'expertise', label: 'Arsenal', sector: '03' },
  { id: 'work', label: 'Missions', sector: '04' },
  { id: 'process', label: 'Protocol', sector: '05' },
  { id: 'journey', label: 'Logs', sector: '06' },
  { id: 'contact', label: 'Comms', sector: '07' },
] as const;

type CursorMode = 'default' | 'link' | 'mission' | 'social' | 'copy';

interface HudChromeProps {
  reduceMotion: boolean;
}

export function HudChrome({ reduceMotion }: HudChromeProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>('home');
  const [progress, setProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  // Dual-layer morphing tactical cursor
  const [cursorVisible, setCursorVisible] = useState(false);
  const [cursorMode, setCursorMode] = useState<CursorMode>('default');
  const [cursorText, setCursorText] = useState('');

  const rawX = useMotionValue(-120);
  const rawY = useMotionValue(-120);
  const dotX = useSpring(rawX, { stiffness: 760, damping: 42, mass: 0.25 });
  const dotY = useSpring(rawY, { stiffness: 760, damping: 42, mass: 0.25 });
  const ringX = useSpring(rawX, { stiffness: 185, damping: 24, mass: 0.55 });
  const ringY = useSpring(rawY, { stiffness: 185, damping: 24, mass: 0.55 });

  useEffect(() => {
    const onScroll = () => {
      const top = window.scrollY;
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      setProgress(Math.min(Math.max(top / max, 0), 1));
      setScrolled(top > 36);

      const offset = top + window.innerHeight * 0.34;
      let current = 'home';
      for (const s of navSections) {
        const el = document.getElementById(s.id);
        if (el && el.offsetTop <= offset) current = s.id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const onMove = (e: PointerEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setCursorVisible(true);

      const target = e.target as HTMLElement | null;
      const custom = target?.closest('[data-cursor]') as HTMLElement | null;
      if (custom) {
        const mode = (custom.dataset.cursor as CursorMode) || 'link';
        setCursorMode(mode);
        setCursorText(custom.dataset.cursorLabel || '');
        return;
      }

      if (target?.closest('a, button')) {
        setCursorMode('link');
        setCursorText('');
        return;
      }

      setCursorMode('default');
      setCursorText('');
    };

    const onLeave = () => setCursorVisible(false);

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [reduceMotion, rawX, rawY]);

  const activeMeta = navSections.find((s) => s.id === active) ?? navSections[0];
  const pct = Math.round(progress * 100);

  return (
    <>
      <div className="scroll-progress-track" aria-hidden="true">
        <div
          className="scroll-progress-fill"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      <header className={`nav ${scrolled ? 'nav-scrolled' : ''}`}>
        <a className="brand" href="#home" onClick={() => setOpen(false)}>
          <BrandLogo size={26} />
          AJEETH R<span className="brand-reg">®</span>
        </a>

        <nav className="navlinks" aria-label="Primary navigation">
          {navSections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className={active === s.id ? 'is-active' : undefined}
            >
              <span className="nav-idx">{s.sector}</span>
              {s.label}
            </a>
          ))}
        </nav>

        <div className="navright">
          <span className="hud-pill mono">
            <i className="hud-dot" />
            <span>OPEN FOR WORK</span>
          </span>
          <button
            className="menubtn"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.nav
            className="mobile-drawer"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            {navSections.map((s, idx) => (
              <motion.a
                key={s.id}
                href={`#${s.id}`}
                className={active === s.id ? 'is-active' : undefined}
                onClick={() => setOpen(false)}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.03 }}
              >
                <span className="mono">{s.sector}</span>
                <strong>{s.label.toUpperCase()}</strong>
              </motion.a>
            ))}

            <div className="drawer-socials">
              {socials.map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  className="mono"
                  onClick={() => setOpen(false)}
                >
                  <span>{item.label}</span>
                  <ArrowUpRight size={12} />
                </a>
              ))}
            </div>

            <div className="drawer-status mono">
              <i className="hud-dot" /> AVAILABLE FOR OPPORTUNITIES
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      {/* Right-side floating sector HUD on large screens */}
      <aside className="hud-rail" aria-hidden="true">
        <div className="hud-rail-label mono">
          {activeMeta.sector} / {activeMeta.label.toUpperCase()}
        </div>
        <div className="hud-rail-ticks">
          {navSections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              tabIndex={-1}
              className={active === s.id ? 'active' : undefined}
            />
          ))}
        </div>
        <div className="hud-rail-pct mono">{String(pct).padStart(3, '0')}%</div>
      </aside>

      {/* Dual-layer morphing tactical cursor */}
      {!reduceMotion && (
        <>
          <motion.div
            className={`cursor-dot mode-${cursorMode} ${cursorVisible ? 'visible' : ''}`}
            style={{ x: dotX, y: dotY }}
            aria-hidden="true"
          />
          <motion.div
            className={`cursor-ring mode-${cursorMode} ${cursorVisible ? 'visible' : ''} ${cursorText ? 'has-label' : ''}`}
            style={{ x: ringX, y: ringY }}
            aria-hidden="true"
          >
            <span className="cursor-tick t" />
            <span className="cursor-tick r" />
            <span className="cursor-tick b" />
            <span className="cursor-tick l" />
            {cursorText && <span className="cursor-label mono">{cursorText}</span>}
          </motion.div>
        </>
      )}
    </>
  );
}
