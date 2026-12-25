import { useEffect, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent, ReactNode } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Compass, Cpu, Gauge, Layers, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface StudioSectionProps {
  compact: boolean;
  reduce: boolean;
  watermark?: ReactNode;
}

type TabKey = 'overview' | 'craft' | 'mindset';

const DISCIPLINES = [
  'MECH PRECISION',
  'REACT ARCHITECTURE',
  'MOTION SYSTEMS',
  'FULL-STACK SHIP',
] as const;

const CRAFT_PILLARS = [
  {
    icon: Cpu,
    title: 'React & UI Engineering',
    desc: 'Reusable component systems, clean state flows & responsive layouts.',
    pct: 94,
    tone: 'accent',
  },
  {
    icon: Sparkles,
    title: 'Motion & Interaction',
    desc: 'Scroll choreography, micro-interactions & smooth 60fps transitions.',
    pct: 90,
    tone: 'cyan',
  },
  {
    icon: Layers,
    title: 'API & Data Integration',
    desc: 'REST wiring, auth states, error boundaries & real-world SaaS flows.',
    pct: 88,
    tone: 'lime',
  },
  {
    icon: ShieldCheck,
    title: 'Manual QA & Polish',
    desc: 'Cross-device testing, edge-case sweeps & pixel-level refinement.',
    pct: 92,
    tone: 'amber',
  },
] as const;

const MINDSET_PRINCIPLES = [
  {
    idx: '01',
    icon: Compass,
    title: 'Engineered Like Hardware',
    text: 'My mechanical engineering mindset shapes how I build interfaces — measured tolerances, predictable states and zero wasted parts.',
  },
  {
    idx: '02',
    icon: Gauge,
    title: 'Built for Real Momentum',
    text: 'Speed, clarity and tactile feedback turn complex SaaS, civic and streaming workflows into experiences users immediately trust.',
  },
  {
    idx: '03',
    icon: Zap,
    title: 'Owned End-to-End',
    text: 'From requirements and UI architecture to backend wiring, manual QA and live deployment — I stay accountable through launch.',
  },
] as const;

function StudioStatGauge({
  target,
  suffix = '',
  pad = false,
  label,
  delay = 0,
  barPct = 100,
  reduce,
}: {
  target: number;
  suffix?: string;
  pad?: boolean;
  label: string;
  delay?: number;
  barPct?: number;
  reduce: boolean;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [value, setValue] = useState(reduce ? target : 0);

  useEffect(() => {
    if (!inView || reduce) {
      if (inView) setValue(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const duration = 1050;
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    const timer = window.setTimeout(() => {
      raf = requestAnimationFrame(tick);
    }, delay * 1000);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [inView, target, reduce, delay]);

  const display = pad ? String(value).padStart(2, '0') : String(value);

  return (
    <motion.div
      ref={ref}
      className="stat-box studio-stat"
      initial={reduce ? undefined : { opacity: 0, y: 18 }}
      animate={inView ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={reduce ? undefined : { y: -3 }}
    >
      <span className="studio-stat-bar" aria-hidden="true">
        <motion.i
          initial={reduce ? undefined : { scaleX: 0 }}
          animate={inView ? { scaleX: barPct / 100 } : undefined}
          transition={{ duration: 0.9, delay: delay + 0.15, ease: [0.22, 1, 0.36, 1] }}
        />
      </span>
      <b>
        {display}
        {suffix}
      </b>
      <small className="mono">{label}</small>
      <span className="studio-stat-sheen" aria-hidden="true" />
    </motion.div>
  );
}

const HEAD_LINES = [
  { text: 'SMALL STUDIO.', cls: '' },
  { text: 'BIG DIGITAL', cls: 'muted-head' },
  { text: 'MOMENTUM.', cls: 'accent' },
] as const;

export function StudioSection({ compact, reduce, watermark }: StudioSectionProps) {
  const studioRef = useRef<HTMLElement | null>(null);
  const leftRef = useRef<HTMLDivElement | null>(null);
  const isLeftInView = useInView(leftRef, { once: true, amount: 0.08 });
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [disciplineIdx, setDisciplineIdx] = useState(0);
  const [pulseCount, setPulseCount] = useState(0);

  const { scrollYProgress: studioScroll } = useScroll({
    target: studioRef,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(studioScroll, {
    stiffness: 140,
    damping: 26,
    mass: 0.4,
  });

  // Scroll-linked motion works cleanly on both desktop and mobile (GPU transform only)
  const headX = useTransform(
    smoothProgress,
    [0, 0.5, 1],
    compact || reduce ? [0, 0, 0] : [-28, 0, 18]
  );
  const panelRotX = useTransform(
    smoothProgress,
    [0, 0.42, 1],
    compact || reduce ? [0, 0, 0] : [11, 0, -5]
  );
  const panelY = useTransform(
    smoothProgress,
    [0, 0.5, 1],
    reduce ? [0, 0, 0] : compact ? [22, 0, -14] : [30, 0, -18]
  );
  // Cranks the mechanical gyro rings as the user scrolls past the section
  const outerGearRotate = useTransform(
    smoothProgress,
    [0, 1],
    reduce ? [0, 0] : [0, 150]
  );
  const innerGearRotate = useTransform(
    smoothProgress,
    [0, 1],
    reduce ? [0, 0] : [0, -210]
  );

  // Rotate discipline readout every 2.8s
  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => {
      setDisciplineIdx((i) => (i + 1) % DISCIPLINES.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, [reduce]);

  const handlePanelPointer = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (reduce || compact) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    e.currentTarget.style.setProperty('--mx', `${x}%`);
    e.currentTarget.style.setProperty('--my', `${y}%`);
  };

  return (
    <section ref={studioRef} className="section studio" id="studio">
      {/* Animated drafting blueprint grid & ambient glow */}
      <div className="studio-backdrop" aria-hidden="true">
        <div className="studio-grid-bg" />
        <div className="studio-orb orb-a" />
        <div className="studio-orb orb-b" />
        {!reduce && <div className="studio-scanbeam" />}
      </div>

      {watermark}

      <div className="section-kicker mono">
        <span>02 / THE STUDIO</span>
        <span className="studio-kicker-live">
          <i className="hud-dot" />
          INDEPENDENT BY DESIGN
        </span>
      </div>

      <div className="studio-layout">
        {/* LEFT COLUMN: Always-visible masked heading + balanced Gyro-Core Chamber + Telemetry Strip */}
        <motion.div
          ref={leftRef}
          className="studio-left"
          style={reduce ? undefined : { x: headX }}
        >
          <h2 className="display-lg studio-headline">
            {HEAD_LINES.map((line, i) => (
              <span key={line.text} className="studio-line-mask">
                <motion.span
                  className={`studio-line-inner ${line.cls}`}
                  initial={reduce ? undefined : { y: '100%', opacity: 0 }}
                  animate={isLeftInView || reduce ? { y: '0%', opacity: 1 } : undefined}
                  transition={{
                    duration: 0.65,
                    delay: i * 0.09,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {line.text}
                </motion.span>
              </span>
            ))}
          </h2>

          {/* Interactive Mechanical Gyro-Core Chamber — fills left column harmoniously */}
          <motion.div
            className="studio-core-card"
            initial={reduce ? undefined : { opacity: 0, y: 20 }}
            animate={isLeftInView || reduce ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="panel-corner tl" aria-hidden="true" />
            <span className="panel-corner br" aria-hidden="true" />

            <div className="studio-core-wrap">
              <motion.button
                type="button"
                className="studio-gyro-btn"
                onClick={() => setPulseCount((c) => c + 1)}
                aria-label="Pulse mechanical core animation"
                data-cursor="link"
                whileTap={reduce ? undefined : { scale: 0.94 }}
              >
                {/* Scroll-cranked outer encoder ring */}
                <motion.svg
                  className="gyro-ring gyro-outer"
                  viewBox="0 0 220 220"
                  style={reduce ? undefined : { rotate: outerGearRotate }}
                  aria-hidden="true"
                >
                  <circle
                    cx="110"
                    cy="110"
                    r="102"
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx="110"
                    cy="110"
                    r="96"
                    fill="none"
                    stroke="#ff4d1a"
                    strokeWidth="2.4"
                    strokeDasharray="24 18 6 18"
                    strokeLinecap="round"
                  />
                  {Array.from({ length: 12 }).map((_, i) => {
                    const angle = i * 30;
                    return (
                      <line
                        key={i}
                        x1="110"
                        y1="6"
                        x2="110"
                        y2={i % 3 === 0 ? '18' : '13'}
                        stroke={i % 3 === 0 ? '#ffb800' : 'rgba(244,243,239,0.35)'}
                        strokeWidth={i % 3 === 0 ? '2.2' : '1.4'}
                        transform={`rotate(${angle} 110 110)`}
                      />
                    );
                  })}
                </motion.svg>

                {/* Scroll-cranked inner counter-rotating turbine arc */}
                <motion.svg
                  className="gyro-ring gyro-inner"
                  viewBox="0 0 180 180"
                  style={reduce ? undefined : { rotate: innerGearRotate }}
                  aria-hidden="true"
                >
                  <circle
                    cx="90"
                    cy="90"
                    r="72"
                    fill="none"
                    stroke="rgba(0,229,255,0.45)"
                    strokeWidth="2"
                    strokeDasharray="48 36"
                  />
                  <circle
                    cx="90"
                    cy="90"
                    r="58"
                    fill="none"
                    stroke="rgba(255,184,0,0.3)"
                    strokeWidth="1.2"
                    strokeDasharray="4 8"
                  />
                  <circle cx="90" cy="18" r="4" fill="#00e5ff" />
                  <circle cx="90" cy="162" r="3.5" fill="#ff4d1a" />
                </motion.svg>

                {/* Tap shockwave ripple */}
                <AnimatePresence>
                  {pulseCount > 0 && !reduce && (
                    <motion.span
                      key={pulseCount}
                      className="gyro-pulse"
                      initial={{ scale: 0.45, opacity: 0.9 }}
                      animate={{ scale: 1.55, opacity: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                      aria-hidden="true"
                    />
                  )}
                </AnimatePresence>

                {/* Center AR-Gear logo emblem */}
                <span className="gyro-core-emblem">
                  <BrandLogo size={54} glow />
                </span>
              </motion.button>

              <div className="studio-core-meta">
                <span className="mono studio-core-tag">MECH ENGINE × FRONTEND</span>
                <div className="studio-discipline-slot" aria-live="polite">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={DISCIPLINES[disciplineIdx]}
                      className="mono studio-discipline-pill"
                      initial={reduce ? undefined : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduce ? undefined : { opacity: 0, y: -10 }}
                      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <i className="hud-dot" />
                      {DISCIPLINES[disciplineIdx]}
                    </motion.span>
                  </AnimatePresence>
                </div>
                <p className="studio-core-note">
                  Precision mechanical thinking applied to responsive UI architecture,
                  motion choreography and production shipping.
                </p>
                <span className="mono studio-core-hint">
                  {compact ? 'TAP CORE OR SCROLL' : 'SCROLL OR CLICK CORE TO PULSE'}
                </span>
              </div>
            </div>

            <div className="studio-origin-strip mono">
              <div>
                <span>ORIGIN</span>
                <strong>MECH ENG.</strong>
              </div>
              <div>
                <span>FOCUS</span>
                <strong>WEB · MOBILE</strong>
              </div>
              <div>
                <span>STATUS</span>
                <strong className="is-live">OPEN FOR WORK</strong>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* RIGHT COLUMN: Interactive 3D-Tilt Flight Deck Bio Panel */}
        <motion.div
          className="studio-panel"
          style={
            reduce
              ? undefined
              : {
                  y: panelY,
                  rotateX: panelRotX,
                  transformPerspective: 1000,
                }
          }
          initial={reduce ? undefined : { opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.16 }}
          transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          onMouseMove={handlePanelPointer}
        >
          {/* Decorative HUD corner brackets */}
          <span className="panel-corner tl" aria-hidden="true" />
          <span className="panel-corner br" aria-hidden="true" />

          {/* Sweeping shimmer scanline across the card */}
          {!reduce && <span className="panel-scanline" aria-hidden="true" />}

          {/* Top live telemetry bar */}
          <div className="studio-deck-bar mono">
            <span className="deck-status">
              <i className="hud-dot" />
              CORE ONLINE
            </span>
            <span className="deck-coords">SYS // UI · API · QA</span>
          </div>

          {/* Interactive sliding-indicator tabs */}
          <div className="studio-tabs" role="tablist" aria-label="Studio details">
            {(['overview', 'craft', 'mindset'] as const).map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`studio-tab mono ${active ? 'is-active' : ''}`}
                  onClick={() => setActiveTab(tab)}
                  data-cursor="link"
                >
                  {active && (
                    <motion.span
                      layoutId="studio-tab-indicator"
                      className="studio-tab-bg"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span className="studio-tab-label">{tab.toUpperCase()}</span>
                </button>
              );
            })}
          </div>

          {/* Animated tab content panel */}
          <div className="studio-tab-stage">
            <AnimatePresence mode="wait">
              {activeTab === 'overview' && (
                <motion.div
                  key="overview"
                  className="studio-tab-content"
                  initial={reduce ? undefined : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  <p className="lead">
                    I’m Ajeeth — a frontend developer who turns complex product ideas into
                    fast, intuitive and visually unforgettable digital interfaces.
                  </p>
                  <p className="studio-copy">
                    Across web and mobile builds, I combine React engineering, API
                    integration, motion systems and disciplined manual testing. Whether
                    shipping a SaaS recruitment engine, a civic-tech platform, a published
                    streaming app or a crowd operations system, I own the craft from
                    requirements to live launch.
                  </p>
                </motion.div>
              )}

              {activeTab === 'craft' && (
                <motion.div
                  key="craft"
                  className="studio-tab-content studio-craft-list"
                  initial={reduce ? undefined : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  {CRAFT_PILLARS.map((pillar, idx) => {
                    const Icon = pillar.icon;
                    return (
                      <div key={pillar.title} className="craft-item">
                        <div className="craft-head">
                          <span className={`craft-icon tone-${pillar.tone}`}>
                            <Icon size={14} />
                          </span>
                          <div className="craft-text">
                            <strong>{pillar.title}</strong>
                            <span>{pillar.desc}</span>
                          </div>
                          <span className="mono craft-pct">{pillar.pct}%</span>
                        </div>
                        <div className="craft-meter">
                          <motion.i
                            className={`tone-${pillar.tone}`}
                            initial={reduce ? undefined : { scaleX: 0 }}
                            animate={{ scaleX: pillar.pct / 100 }}
                            transition={{
                              duration: 0.7,
                              delay: idx * 0.08,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </motion.div>
              )}

              {activeTab === 'mindset' && (
                <motion.div
                  key="mindset"
                  className="studio-tab-content studio-mindset-list"
                  initial={reduce ? undefined : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  {MINDSET_PRINCIPLES.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.idx} className="mindset-row">
                        <span className="mindset-num mono">{item.idx}</span>
                        <div className="mindset-body">
                          <strong>
                            <Icon size={13} />
                            {item.title}
                          </strong>
                          <p>{item.text}</p>
                        </div>
                      </div>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Upgraded animated gauge stat tiles */}
          <div className="hud-stats">
            <StudioStatGauge
              target={4}
              suffix="+"
              label="YEARS IN IT*"
              delay={0.05}
              barPct={88}
              reduce={reduce}
            />
            <StudioStatGauge
              target={44}
              label="ATS UI SCREENS"
              delay={0.14}
              barPct={96}
              reduce={reduce}
            />
            <StudioStatGauge
              target={5}
              pad
              label="LIVE PROJECTS"
              delay={0.23}
              barPct={82}
              reduce={reduce}
            />
          </div>

          <small className="mono muted-note">
            *Overall experience spans frontend development, mobile apps and earlier
            operational/leadership roles.
          </small>

          {/* Subtle looping telemetry stack ticker */}
          <div className="studio-ticker" aria-hidden="true">
            <div className={`studio-ticker-track mono ${reduce ? 'is-static' : ''}`}>
              <span>
                REACT.JS ◆ TYPESCRIPT ◆ FRAMER MOTION ◆ GSAP ◆ REST APIS ◆ NODE.JS ◆
                MONGODB ◆ MANUAL QA ◆&nbsp;
              </span>
              <span>
                REACT.JS ◆ TYPESCRIPT ◆ FRAMER MOTION ◆ GSAP ◆ REST APIS ◆ NODE.JS ◆
                MONGODB ◆ MANUAL QA ◆&nbsp;
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
