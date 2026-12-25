import { useEffect, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';
import {
  motion,
  AnimatePresence,
  useInView,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useReducedMotion,
} from 'framer-motion';
import {
  ArrowUpRight,
  ArrowDown,
  Github,
  Linkedin,
  Instagram,
  Mail,
  Copy,
  Check,
  Zap,
  Crosshair,
  Layers,
  Terminal,
} from 'lucide-react';
import {
  projects,
  skills,
  processSteps,
  journey,
  socials,
  type ProjectCategory,
  type ProjectItem,
  type SocialLink,
} from './data/portfolio';
import { HudChrome } from './components/HudChrome';
import { ParticleField } from './components/ParticleField';
import { ProjectMockup } from './components/ProjectMockup';
import { ContactForm } from './components/ContactForm';
import { FireLoader } from './components/FireLoader';
import { BrandLogo } from './components/BrandLogo';
import { StudioSection } from './components/StudioSection';

function useCompactViewport(breakpoint = 960) {
  const [compact, setCompact] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(`(max-width: ${breakpoint}px)`).matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint}px)`);
    const update = () => setCompact(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [breakpoint]);

  return compact;
}

function SocialIcon({ id, size = 16 }: { id: SocialLink['id']; size?: number }) {
  if (id === 'linkedin') return <Linkedin size={size} />;
  if (id === 'github') return <Github size={size} />;
  if (id === 'instagram') return <Instagram size={size} />;
  return <Mail size={size} />;
}

function ParallaxWatermark({ text, offset = 120 }: { text: string; offset?: number }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const x = useTransform(scrollYProgress, [0, 1], [-offset, offset]);
  const y = useTransform(scrollYProgress, [0, 1], [35, -35]);

  return (
    <div ref={ref} className="watermark-wrap" aria-hidden="true">
      <motion.span className="watermark-text" style={reduce ? undefined : { x, y }}>
        {text}
      </motion.span>
    </div>
  );
}

function KineticMarquee() {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const x1 = useTransform(scrollYProgress, [0, 1], ['0%', '-18%']);
  const x2 = useTransform(scrollYProgress, [0, 1], ['-18%', '0%']);

  const rowA =
    'FRONTEND ARCHITECTURE ◆ REACT 19 & VITE ◆ LAYERED PARALLAX ◆ MOBILE APPS ◆ AI PLATFORMS ◆ ';
  const rowB =
    'SKILLSTREAM AI ◆ GRADEUP AI ◆ PEOPLE CONNECT ◆ DRAMAPLEX ◆ CROWD MANAGEMENT SYSTEM ◆ ';

  return (
    <div ref={ref} className="marquee-band" aria-hidden="true">
      <motion.div className="marquee-track primary-track" style={reduce ? undefined : { x: x1 }}>
        <span>{rowA.repeat(3)}</span>
      </motion.div>
      <motion.div className="marquee-track secondary-track" style={reduce ? undefined : { x: x2 }}>
        <span>{rowB.repeat(3)}</span>
      </motion.div>
    </div>
  );
}

function MissionCard({
  project,
  index,
  total,
  compact,
}: {
  project: ProjectItem;
  index: number;
  total: number;
  compact: boolean;
}) {
  const cardRef = useRef<HTMLElement | null>(null);
  const reduce = useReducedMotion();
  const isRevealed = useInView(cardRef, { once: true, amount: 0.08 });
  const isFocused = useInView(cardRef, { amount: 0.42 });
  const dir = index % 2 === 0 ? 1 : -1;

  // Scroll-driven card choreography + internal 5-layer parallax (smooth on desktop & mobile)
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start end', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.35,
  });

  const cardScale = useTransform(
    smoothScroll,
    [0, 0.28, 0.72, 1],
    compact ? [0.92, 1, 1, 0.95] : [0.89, 1, 1, 0.94]
  );
  const cardY = useTransform(
    smoothScroll,
    [0, 0.25, 0.75, 1],
    compact ? [34, 0, 0, -16] : [48, 0, 0, -24]
  );
  const cardX = useTransform(
    smoothScroll,
    [0, 0.28, 0.72, 1],
    compact ? [0, 0, 0, 0] : [-30 * dir, 0, 0, 14 * dir]
  );
  const cardRotateX = useTransform(
    smoothScroll,
    [0, 0.28, 0.74, 1],
    compact ? [0, 0, 0, 0] : [10, 0, 0, -5]
  );
  const cardRotateY = useTransform(
    smoothScroll,
    [0, 0.28, 0.74, 1],
    compact ? [0, 0, 0, 0] : [-4.5 * dir, 0, 0, 2 * dir]
  );

  // Per-card top laser progress bar synchronized with scroll
  const progressScaleX = useTransform(smoothScroll, [0.08, 0.88], [0, 1]);

  // Multi-layer stage parallax
  const backY = useTransform(smoothScroll, [0, 1], compact ? [-28, 28] : [-58, 58]);
  const ghostX = useTransform(smoothScroll, [0, 1], compact ? [-18, 18] : [-34 * dir, 34 * dir]);
  const reticleRotate = useTransform(smoothScroll, [0, 1], [0, 145 * dir]);
  const midY = useTransform(smoothScroll, [0, 1], compact ? [24, -24] : [52, -52]);
  const midScale = useTransform(
    smoothScroll,
    [0, 0.5, 1],
    compact ? [0.94, 1.02, 0.96] : [0.9, 1.03, 0.94]
  );
  const frontY = useTransform(smoothScroll, [0, 1], compact ? [32, -32] : [86, -86]);
  const infoY = useTransform(smoothScroll, [0, 1], compact ? [14, -10] : [30, -22]);

  // Interactive 3D mouse tilt on desktop hover
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const smoothTiltX = useSpring(tiltX, { stiffness: 180, damping: 20 });
  const smoothTiltY = useSpring(tiltY, { stiffness: 180, damping: 20 });
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);

  const handleMove = (e: ReactMouseEvent<HTMLElement>) => {
    if (reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    tiltX.set((0.5 - py) * 14);
    tiltY.set((px - 0.5) * 16);
    glareX.set(px * 100);
    glareY.set(py * 100);
  };

  const handleLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  const glareBg = useTransform(
    [glareX, glareY],
    ([gx, gy]) =>
      `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.18), transparent 52%)`
  );

  const reveal = isRevealed || Boolean(reduce);
  const stepMotion = (delay: number) => ({
    initial: reduce ? undefined : { opacity: 0, y: 18 },
    animate: reveal ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 0.52, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <motion.article
      ref={cardRef}
      layout
      style={
        reduce
          ? undefined
          : {
              scale: cardScale,
              x: cardX,
              y: cardY,
              rotateX: cardRotateX,
              rotateY: cardRotateY,
              transformPerspective: 1200,
              zIndex: index + 1,
            }
      }
      initial={reduce ? undefined : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduce ? undefined : { opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`mission-card tone-${project.tone} ${isFocused ? 'is-focused' : ''}`}
    >
      {/* Scroll-synced glowing laser progress bar along top edge */}
      {!reduce && (
        <span className="mission-progress-bar" aria-hidden="true">
          <motion.i style={{ scaleX: progressScaleX }} />
        </span>
      )}

      <div className="corner-bracket tl" aria-hidden="true" />
      <div className="corner-bracket tr" aria-hidden="true" />
      <div className="corner-bracket bl" aria-hidden="true" />
      <div className="corner-bracket br" aria-hidden="true" />

      {/* Layered 3D parallax stage (clickable live launch) */}
      <a
        href={project.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mission-stage"
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        data-cursor="mission"
        data-cursor-label="LAUNCH ↗"
        aria-label={`Open ${project.name}`}
      >
        {/* Layer 0: Ambient energy field & horizontally gliding giant depth index */}
        <motion.div
          className="stage-layer-back"
          style={reduce ? undefined : { y: backY }}
          aria-hidden="true"
        >
          <div className="stage-grid" />
          <motion.span
            className="stage-ghost-num"
            style={reduce ? undefined : { x: ghostX }}
          >
            {project.n}
          </motion.span>
        </motion.div>

        {/* Scroll-rotated precision mechanical reticle ring behind mockup */}
        <motion.svg
          className="stage-reticle"
          viewBox="0 0 240 240"
          style={reduce ? undefined : { rotate: reticleRotate }}
          aria-hidden="true"
        >
          <circle
            cx="120"
            cy="120"
            r="108"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="16 20 4 20"
          />
          <circle
            cx="120"
            cy="120"
            r="84"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeWidth="1"
            strokeDasharray="6 10"
          />
          <line x1="120" y1="2" x2="120" y2="20" stroke="currentColor" strokeWidth="1.5" />
          <line x1="120" y1="220" x2="120" y2="238" stroke="currentColor" strokeWidth="1.5" />
          <line x1="2" y1="120" x2="20" y2="120" stroke="currentColor" strokeWidth="1.5" />
          <line x1="220" y1="120" x2="238" y2="120" stroke="currentColor" strokeWidth="1.5" />
        </motion.svg>

        {/* Vertical radar scanline sweep */}
        {!reduce && <span className="stage-scanline" aria-hidden="true" />}

        {/* Layer 1: Top telemetry strip */}
        <div className="stage-hud-top mono">
          <span>{project.codename}</span>
          <span className="stage-status">
            <i /> {project.status}
          </span>
        </div>

        {/* Layer 2: Bespoke interactive 3D mockup with scroll scale-pop */}
        <motion.div
          className="stage-layer-mid"
          style={
            reduce
              ? undefined
              : {
                  y: midY,
                  scale: midScale,
                  rotateX: smoothTiltX,
                  rotateY: smoothTiltY,
                  transformPerspective: 1000,
                }
          }
        >
          <ProjectMockup kind={project.visual} shortLabel={project.shortLabel} />
          {!reduce && <motion.div className="stage-glare" style={{ background: glareBg }} />}
        </motion.div>

        {/* Layer 3: Floating front HUD badge moving fastest on scroll */}
        <motion.div
          className="stage-layer-front mono"
          style={reduce ? undefined : { y: frontY }}
          aria-hidden="true"
        >
          <span className="depth-chip">
            <Layers size={11} /> MISSION {project.n} / {String(total).padStart(2, '0')}
          </span>
        </motion.div>
      </a>

      {/* Mission briefing info with staggered reveal & counter-parallax drift */}
      <motion.div className="mission-info" style={reduce ? undefined : { y: infoY }}>
        <motion.div className="mission-meta-top mono" {...stepMotion(0.05)}>
          <span className="mission-type">{project.type}</span>
          <span className="mission-cat">{project.category}</span>
        </motion.div>

        <motion.h3 {...stepMotion(0.11)}>{project.name}</motion.h3>
        <motion.p className="mission-desc" {...stepMotion(0.17)}>
          {project.desc}
        </motion.p>

        <ul className="mission-highlights">
          {project.highlights.map((item, i) => (
            <motion.li key={item} {...stepMotion(0.22 + i * 0.06)}>
              <Zap size={12} aria-hidden="true" />
              <span>{item}</span>
            </motion.li>
          ))}
        </ul>

        <motion.div className="mission-stack" {...stepMotion(0.32)}>
          {project.stack.map((tech) => (
            <span key={tech} className="mono">
              {tech}
            </span>
          ))}
        </motion.div>

        <motion.div className="mission-specs" {...stepMotion(0.37)}>
          <div>
            <small className="mono">ROLE</small>
            <p>{project.role}</p>
          </div>
          <div>
            <small className="mono">IMPACT</small>
            <p>{project.impact}</p>
          </div>
        </motion.div>

        <motion.div className="mission-actions" {...stepMotion(0.42)}>
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-chamfer btn-mission"
            data-cursor="mission"
            data-cursor-label="OPEN ↗"
          >
            <span>{project.cta}</span>
            <ArrowUpRight size={16} />
          </a>
          {project.externalNote && (
            <span className="mono mission-note">{project.externalNote}</span>
          )}
        </motion.div>
      </motion.div>
    </motion.article>
  );
}

function SkillCard({
  skill,
  index,
  scrollProgress,
  compact,
}: {
  skill: (typeof skills)[number];
  index: number;
  scrollProgress: ReturnType<typeof useScroll>['scrollYProgress'];
  compact: boolean;
}) {
  const reduce = useReducedMotion();
  // Desktop gets staggered 3-column parallax deck; tablet/mobile stays razor-aligned with smooth scale entrance
  const col = index % 3;
  const range = compact
    ? [0, 0]
    : col === 0
      ? [34, -22]
      : col === 1
        ? [-18, 28]
        : [48, -34];
  const colY = useTransform(scrollProgress, [0, 1], range);

  const handleMove = (e: ReactMouseEvent<HTMLElement>) => {
    if (compact) return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <motion.article
      className="arsenal-card"
      onMouseMove={handleMove}
      style={reduce || compact ? undefined : { y: colY }}
      initial={
        reduce
          ? undefined
          : compact
            ? { opacity: 0, y: 26, scale: 0.96 }
            : { opacity: 0, y: 28, rotateX: 8 }
      }
      whileInView={compact ? { opacity: 1, y: 0, scale: 1 } : { opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.55, delay: compact ? index * 0.04 : index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      data-cursor="link"
    >
      <div className="arsenal-card-head mono">
        <span className="arsenal-code">MOD // {skill.code}</span>
        <span className="arsenal-pct">{skill.level}%</span>
      </div>
      <h3>{skill.title}</h3>
      <div className="arsenal-meter" aria-hidden="true">
        <motion.div
          className="arsenal-meter-fill"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: skill.level / 100 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.9, delay: 0.1 + index * 0.05, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <div className="arsenal-tags">
        {skill.items.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>
    </motion.article>
  );
}

function ProtocolCard({
  num,
  title,
  desc,
  idx,
  scrollProgress,
  compact,
}: {
  num: string;
  title: string;
  desc: string;
  idx: number;
  scrollProgress: ReturnType<typeof useScroll>['scrollYProgress'];
  compact: boolean;
}) {
  const reduce = useReducedMotion();
  const rotate = useTransform(
    scrollProgress,
    [0, 1],
    [idx % 2 === 0 ? -45 : 45, idx % 2 === 0 ? 45 : -45]
  );
  const driftY = useTransform(
    scrollProgress,
    [0, 1],
    compact ? [0, 0] : [idx % 2 === 0 ? 22 : -18, idx % 2 === 0 ? -18 : 22]
  );

  return (
    <motion.div
      className="protocol-step"
      style={reduce || compact ? undefined : { y: driftY }}
      initial={reduce ? undefined : { opacity: 0, scale: 0.94, y: 22 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.48, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="protocol-node mono">
        <motion.span
          className="protocol-hex"
          style={reduce ? undefined : { rotate }}
          aria-hidden="true"
        />
        <span className="protocol-num">{num}</span>
      </div>
      <h3>{title}</h3>
      <p>{desc}</p>
    </motion.div>
  );
}

export default function App() {
  const reduce = Boolean(useReducedMotion());
  const compact = useCompactViewport(960);
  const [filter, setFilter] = useState<ProjectCategory>('ALL');
  const [copied, setCopied] = useState(false);

  // Sector 01: Hero multi-layer parallax references
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const layerBgY = useTransform(heroScroll, [0, 1], ['0%', '18%']);
  const layerGhostX = useTransform(heroScroll, [0, 1], ['0%', '-16%']);
  const layerGhostY = useTransform(heroScroll, [0, 1], ['0%', '30%']);
  const layerGridY = useTransform(heroScroll, [0, 1], ['0%', '26%']);
  const layerOrbY = useTransform(heroScroll, [0, 1], ['0%', '38%']);
  const layerOrbScale = useTransform(heroScroll, [0, 1], [1, 0.82]);
  const layerOrbRotate = useTransform(heroScroll, [0, 1], [0, 56]);
  const layerChipsY = useTransform(heroScroll, [0, 1], ['0%', '-32%']);
  const layerCopyY = useTransform(heroScroll, [0, 1], ['0%', '20%']);
  const layerFade = useTransform(heroScroll, [0, 0.85], [1, 0]);

  // Smooth desktop pointer parallax on hero stage
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smX = useSpring(mouseX, { stiffness: 70, damping: 20 });
  const smY = useSpring(mouseY, { stiffness: 70, damping: 20 });
  const orbMouseX = useTransform(smX, [-1, 1], [-28, 28]);
  const orbMouseY = useTransform(smY, [-1, 1], [-24, 24]);
  const copyMouseX = useTransform(smX, [-1, 1], [-10, 10]);
  const copyMouseY = useTransform(smY, [-1, 1], [-8, 8]);
  const gridMouseX = useTransform(smX, [-1, 1], [14, -14]);

  const handleHeroPointer = (e: ReactMouseEvent<HTMLElement>) => {
    if (reduce) return;
    const x = (e.clientX / window.innerWidth) * 2 - 1;
    const y = (e.clientY / window.innerHeight) * 2 - 1;
    mouseX.set(x);
    mouseY.set(y);
  };

  // Sector 03: Arsenal staggered 3-column parallax
  const arsenalRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: arsenalScroll } = useScroll({
    target: arsenalRef,
    offset: ['start end', 'end start'],
  });

  // Sector 04: Selected Missions scroll progress rail & header reveal
  const workRef = useRef<HTMLElement | null>(null);
  const workHeadRef = useRef<HTMLDivElement | null>(null);
  const workHeadInView = useInView(workHeadRef, { once: true, amount: 0.1 });
  const { scrollYProgress: workScroll } = useScroll({
    target: workRef,
    offset: ['start 80%', 'end 25%'],
  });
  const workProgressScale = useSpring(workScroll, { stiffness: 130, damping: 24 });

  // Sector 05: Protocol scroll-drawn energy line + rotating hex nodes
  const processRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: processScroll } = useScroll({
    target: processRef,
    offset: ['start 82%', 'end 52%'],
  });
  const processScaleX = useSpring(processScroll, { stiffness: 120, damping: 24 });

  // Sector 06: Journey scroll-filled spine
  const journeyRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: journeyScroll } = useScroll({
    target: journeyRef,
    offset: ['start 78%', 'end 62%'],
  });
  const spineScaleY = useSpring(journeyScroll, { stiffness: 120, damping: 26 });

  // Sector 07: Final Comms expanding radar rings
  const contactRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: contactScroll } = useScroll({
    target: contactRef,
    offset: ['start end', 'end end'],
  });
  const radarScale = useTransform(contactScroll, [0, 1], [0.65, 1.18]);
  const radarRotate = useTransform(contactScroll, [0, 1], [0, 90]);

  const filteredProjects =
    filter === 'ALL' ? projects : projects.filter((p) => p.category === filter);

  const filterTabs: { id: ProjectCategory; label: string; count: number }[] = [
    { id: 'ALL', label: 'ALL MISSIONS', count: projects.length },
    { id: 'WEB', label: 'WEB / SAAS', count: projects.filter((p) => p.category === 'WEB').length },
    { id: 'MOBILE', label: 'MOBILE', count: projects.filter((p) => p.category === 'MOBILE').length },
    { id: 'CIVIC', label: 'CIVIC & OPS', count: projects.filter((p) => p.category === 'CIVIC').length },
  ];

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText('ajuukuty@gmail.com');
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = 'mailto:ajuukuty@gmail.com';
    }
  };

  return (
    <div className="app-shell">
      <FireLoader disabled={reduce} />
      <div className="grain" aria-hidden="true" />
      <div className="scanlines" aria-hidden="true" />
      <ParticleField disabled={reduce} />
      <HudChrome reduceMotion={reduce} />

      <main id="home">
        {/* ================= SECTOR 01: MULTI-LAYER PARALLAX HERO ================= */}
        <section
          ref={heroRef}
          className="hero"
          onMouseMove={handleHeroPointer}
          aria-label="Hero introduction"
        >
          <motion.div
            className="hero-nebula"
            style={reduce ? undefined : { y: layerBgY }}
            aria-hidden="true"
          />

          <motion.div
            className="hero-ghost"
            style={reduce ? undefined : { x: layerGhostX, y: layerGhostY }}
            aria-hidden="true"
          >
            <span>FRONTEND</span>
            <span>ENGINEER</span>
          </motion.div>

          <motion.div
            className="hero-floor-wrap"
            style={reduce ? undefined : { y: layerGridY, x: gridMouseX }}
            aria-hidden="true"
          >
            <div className="hero-floor-grid" />
          </motion.div>

          <motion.div
            className="reactor-wrap"
            style={
              reduce
                ? undefined
                : { y: layerOrbY, scale: layerOrbScale, x: orbMouseX }
            }
            aria-hidden="true"
          >
            <motion.div
              className="reactor-inner"
              style={reduce ? undefined : { rotate: layerOrbRotate, y: orbMouseY }}
            >
              <div className="reactor-ring ring-outer" />
              <div className="reactor-ring ring-mid" />
              <div className="reactor-ring ring-tilt-a">
                <span className="satellite" />
              </div>
              <div className="reactor-ring ring-tilt-b">
                <span className="satellite sat-cyan" />
              </div>
              <div className="reactor-sphere">
                <div className="reactor-core" />
                <div className="reactor-reticle">
                  <Crosshair size={22} />
                </div>
              </div>
              <div className="reactor-label mono">
                PLAYABLE
                <br />
                DIGITAL
                <br />
                SYSTEMS
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            className="hero-chips"
            style={reduce ? undefined : { y: layerChipsY }}
            aria-hidden="true"
          >
            <div className="holo-chip chip-a mono">
              <span className="dot-live" /> REACT 19 · VITE 6
            </div>
            <div className="holo-chip chip-b mono">
              <Terminal size={11} /> 05 LIVE PROJECTS
            </div>
            <div className="holo-chip chip-c mono">
              <Layers size={11} /> PARALLAX ENGINE
            </div>
          </motion.div>

          <div className="hero-top mono">
            <span className="hero-badge">
              <i className="hud-dot" /> SYS.ONLINE // PORTFOLIO v3.5
            </span>
            <span className="hero-loc">INDIA · WORLDWIDE REMOTE</span>
          </div>

          <motion.div
            className="hero-copy"
            style={
              reduce
                ? undefined
                : { y: layerCopyY, opacity: layerFade, x: copyMouseX }
            }
          >
            <motion.p
              className="eyebrow mono"
              initial={reduce ? undefined : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              AJEETH R — FRONTEND DEVELOPER &amp; CREATIVE UI ENGINEER
            </motion.p>

            <motion.h1
              initial={reduce ? undefined : { opacity: 0, y: 36 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            >
              I CRAFT
              <br />
              <span className="text-glow">INTERACTIVE</span>
              <br />
              <span className="text-stroke">WORLDS</span>
              <span className="accent-dot">.</span>
            </motion.h1>

            <motion.div
              className="hero-bottom"
              style={reduce ? undefined : { y: copyMouseY }}
              initial={reduce ? undefined : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.7 }}
            >
              <p>
                Merging engineering precision, layered motion and bold product craft
                to build high-impact web, mobile and real-time operational experiences.
              </p>
              <div className="hero-actions">
                <a
                  className="btn-chamfer btn-primary"
                  href="#work"
                  data-cursor="mission"
                  data-cursor-label="EXPLORE"
                >
                  <span>ENTER MISSIONS</span>
                  <ArrowUpRight size={16} />
                </a>
                <a
                  className="btn-chamfer btn-ghost"
                  href="#contact"
                  data-cursor="social"
                  data-cursor-label="CONNECT"
                >
                  <span>START COMMS</span>
                  <ArrowUpRight size={16} />
                </a>
              </div>
            </motion.div>

            {/* Quick social bar right in the hero */}
            <motion.div
              className="hero-socials"
              initial={reduce ? undefined : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.42, duration: 0.6 }}
            >
              {socials
                .filter((s) => s.id !== 'email')
                .map((s) => (
                  <a
                    key={s.id}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hero-social-chip mono"
                    data-cursor="social"
                    data-cursor-label={`${s.label} ↗`}
                    aria-label={`${s.label} (${s.handle})`}
                  >
                    <SocialIcon id={s.id} size={13} />
                    <span>{s.label}</span>
                  </a>
                ))}
            </motion.div>
          </motion.div>

          <div className="hero-footer mono">
            <a className="scroll-cue" href="#studio">
              <span>SCROLL TO DESCEND</span>
              <ArrowDown size={14} className="bounce-arrow" />
            </a>
            <span className="hero-coords">SECTOR 01 / 07 · DEPTH 0.00</span>
          </div>
        </section>

        <KineticMarquee />

        {/* ================= SECTOR 02: THE STUDIO (ANIMATED GYRO + FLIGHT DECK) ================= */}
        <StudioSection
          compact={compact}
          reduce={Boolean(reduce)}
          watermark={<ParallaxWatermark text="STUDIO" offset={90} />}
        />

        {/* ================= SECTOR 03: SKILL ARSENAL (STAGGERED PARALLAX COLUMNS) ================= */}
        <section ref={arsenalRef} className="section expertise" id="expertise">
          <ParallaxWatermark text="ARSENAL" offset={110} />
          <div className="section-kicker mono">
            <span>03 / SKILL ARSENAL</span>
            <span>LOADOUT &amp; CAPABILITIES</span>
          </div>

          <h2 className="display-lg section-head-space">
            FROM FIRST PIXEL
            <br />
            TO FINAL <span className="accent">DEPLOYMENT.</span>
          </h2>

          <div className="arsenal-grid">
            {skills.map((skill, idx) => (
              <SkillCard
                key={skill.title}
                skill={skill}
                index={idx}
                scrollProgress={arsenalScroll}
                compact={compact}
              />
            ))}
          </div>

          <div className="soft-strip">
            <span className="mono accent">FIELD ATTRIBUTES</span>
            <p>
              Communication · Team Leadership · Customer Interaction · Business
              Development · Marketing Exposure · Requirement Gathering · Independent
              Research · Cross-functional Collaboration
            </p>
          </div>
        </section>

        {/* ================= SECTOR 04: MISSIONS (SCROLL-CHOREOGRAPHED DECK) ================= */}
        <section ref={workRef} className="section work" id="work">
          <ParallaxWatermark text="MISSIONS" offset={140} />
          <div className="section-kicker mono">
            <span>04 / SELECTED MISSIONS</span>
            <span className="studio-kicker-live">
              <i className="hud-dot" />
              LIVE BUILDS &amp; CASE STUDIES
            </span>
          </div>

          <div ref={workHeadRef} className="work-top-row">
            <h2 className="display-lg work-headline">
              <span className="studio-line-mask">
                <motion.span
                  className="studio-line-inner"
                  initial={reduce ? undefined : { y: '100%', opacity: 0 }}
                  animate={workHeadInView || reduce ? { y: '0%', opacity: 1 } : undefined}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                >
                  BUILT TO SHIP.
                </motion.span>
              </span>
              <span className="studio-line-mask">
                <motion.span
                  className="studio-line-inner accent"
                  initial={reduce ? undefined : { y: '100%', opacity: 0 }}
                  animate={workHeadInView || reduce ? { y: '0%', opacity: 1 } : undefined}
                  transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                >
                  DESIGNED TO PLAY.
                </motion.span>
              </span>
            </h2>
            <motion.p
              className="work-lead"
              initial={reduce ? undefined : { opacity: 0, y: 18 }}
              animate={workHeadInView || reduce ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            >
              Explore five real-world products across AI SaaS, education, civic tech,
              mobile streaming and crowd operations.
            </motion.p>
          </div>

          {/* Scroll-synced Mission Progress Rail */}
          <div className="work-progress-rail" aria-hidden="true">
            <span className="work-progress-label mono">MISSION TRACK</span>
            <div className="work-progress-track">
              <motion.i
                style={reduce ? { scaleX: 1 } : { scaleX: workProgressScale }}
              />
            </div>
            <span className="work-progress-count mono">
              {String(filteredProjects.length).padStart(2, '0')} ACTIVE
            </span>
          </div>

          <div className="filter-bar" role="tablist" aria-label="Filter projects by category">
            {filterTabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`filter-btn mono ${active ? 'is-active' : ''}`}
                >
                  {active && (
                    <motion.span
                      layoutId="activeFilterPill"
                      className="filter-active-bg"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    />
                  )}
                  <span className="filter-label">
                    {tab.label} <b>[{String(tab.count).padStart(2, '0')}]</b>
                  </span>
                </button>
              );
            })}
          </div>

          <motion.div layout className="mission-list">
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project, idx) => (
                <MissionCard
                  key={project.id}
                  project={project}
                  index={idx}
                  total={projects.length}
                  compact={compact}
                />
              ))}
            </AnimatePresence>
          </motion.div>

          <p className="mono disclaimer">
            VISUALS ARE ORIGINAL LAYERED CONCEPT MOCKUPS REPRESENTING EACH PRODUCT
            EXPERIENCE; CLICKING ANY CARD OR BUTTON OPENS THE LIVE DESTINATION.
          </p>
        </section>

        {/* ================= SECTOR 05: EXECUTION PROTOCOL (ROTATING HEX NODES) ================= */}
        <section className="section process" id="process">
          <ParallaxWatermark text="PROTOCOL" offset={100} />
          <div className="section-kicker mono">
            <span>05 / EXECUTION PROTOCOL</span>
            <span>HOW I SHIP</span>
          </div>

          <h2 className="display-lg section-head-space">
            GOOD IDEAS DESERVE
            <br />
            <span className="accent">GREAT EXECUTION.</span>
          </h2>

          <div ref={processRef} className="protocol-wrap">
            <div className="protocol-rail" aria-hidden="true">
              <motion.div
                className="protocol-rail-fill"
                style={reduce ? { scaleX: 1 } : { scaleX: processScaleX }}
              />
            </div>

            <div className="protocol-grid">
              {processSteps.map(([num, title, desc], idx) => (
                <ProtocolCard
                  key={num}
                  num={num}
                  title={title}
                  desc={desc}
                  idx={idx}
                  scrollProgress={processScroll}
                  compact={compact}
                />
              ))}
            </div>
          </div>
        </section>

        {/* ================= SECTOR 06: CAREER LOGS (ALTERNATING SLIDE + SPINE) ================= */}
        <section className="section journey" id="journey">
          <ParallaxWatermark text="LOGS" offset={90} />
          <div className="section-kicker mono">
            <span>06 / CAREER LOGS</span>
            <span>EXPERIENCE TIMELINE</span>
          </div>

          <h2 className="display-lg section-head-space">
            ALWAYS BUILDING.
            <br />
            <span className="accent">ALWAYS EVOLVING.</span>
          </h2>

          <div ref={journeyRef} className="timeline-shell">
            <div className="timeline-spine" aria-hidden="true">
              <motion.div
                className="timeline-spine-fill"
                style={reduce ? { scaleY: 1 } : { scaleY: spineScaleY }}
              />
            </div>

            <div className="timeline-items">
              {journey.map((job, idx) => (
                <motion.article
                  key={job.company}
                  className="log-entry"
                  initial={
                    reduce
                      ? undefined
                      : { opacity: 0, x: idx % 2 === 0 ? -36 : 36, y: 12 }
                  }
                  whileInView={{ opacity: 1, x: 0, y: 0 }}
                  viewport={{ once: true, amount: 0.28 }}
                  transition={{ duration: 0.62, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="log-dot" aria-hidden="true" />
                  <div className="log-date mono">
                    <span>{job.date}</span>
                    <em className="log-tag">{job.tag}</em>
                  </div>
                  <div className="log-body">
                    <h3>{job.company}</h3>
                    <b className="mono">{job.role}</b>
                    <p>{job.desc}</p>
                  </div>
                  <span className="log-idx mono">0{idx + 1}</span>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* ================= SECTOR 07: FINAL COMMS (EXPANDING RADAR + SOCIAL PORTALS) ================= */}
        <section ref={contactRef} className="section contact" id="contact">
          <motion.div
            className="contact-rings"
            style={reduce ? undefined : { scale: radarScale, rotate: radarRotate }}
            aria-hidden="true"
          >
            <span />
            <span />
            <span />
          </motion.div>
          <ParallaxWatermark text="COMMS" offset={110} />

          <div className="section-kicker mono">
            <span>07 / FINAL STAGE · COMMS</span>
            <span>OPEN FOR OPPORTUNITIES</span>
          </div>

          <div className="contact-layout">
            <div className="contact-left">
              <p className="mono contact-pre">
                HAVE A PRODUCT, A ROLE, OR AN AMBITIOUS IDEA?
              </p>
              <motion.h2
                className="contact-title"
                initial={reduce ? undefined : { opacity: 0, y: 38 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              >
                LET’S BUILD
                <br />
                SOMETHING <span className="accent">UNREAL.</span>
              </motion.h2>

              <p className="contact-sub">
                Feel free to contact for frontend roles, React Native apps, SaaS
                dashboards or creative collaborations. Use the direct form or reach
                out through any profile below.
              </p>

              <div className="contact-email-row">
                <a
                  className="contact-mail"
                  href="mailto:ajuukuty@gmail.com"
                  data-cursor="social"
                  data-cursor-label="MAIL ↗"
                >
                  <span>ajuukuty@gmail.com</span>
                  <ArrowUpRight size={24} />
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="btn-chamfer btn-copy mono"
                  data-cursor="copy"
                  data-cursor-label={copied ? 'DONE!' : 'COPY'}
                  aria-label="Copy email address"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copied ? 'COPIED' : 'COPY EMAIL'}</span>
                </button>
              </div>
            </div>

            <motion.div
              className="contact-right"
              initial={reduce ? undefined : { opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.16 }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            >
              <ContactForm />
            </motion.div>
          </div>

          {/* Interactive Social Portal Cards */}
          <div className="social-portal-grid">
            {socials.map((item, idx) => (
              <motion.a
                key={item.id}
                href={item.url}
                target={item.external ? '_blank' : undefined}
                rel={item.external ? 'noopener noreferrer' : undefined}
                className={`social-portal portal-${item.id}`}
                data-cursor="social"
                data-cursor-label={item.action}
                initial={reduce ? undefined : { opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="portal-top">
                  <span className="portal-icon">
                    <SocialIcon id={item.id} size={18} />
                  </span>
                  <ArrowUpRight size={16} className="portal-arrow" />
                </div>
                <div className="portal-body">
                  <span className="mono portal-label">{item.label}</span>
                  <strong>{item.handle}</strong>
                </div>
                <span className="mono portal-cta">{item.action} →</span>
              </motion.a>
            ))}
          </div>

          <div className="quick-launches">
            <span className="mono quick-label">QUICK LAUNCH LIVE BUILDS</span>
            <div className="quick-grid">
              {projects.map((p) => (
                <a
                  key={p.id}
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="quick-pill mono"
                  data-cursor="mission"
                  data-cursor-label="LIVE ↗"
                >
                  <span>{p.name}</span>
                  <ArrowUpRight size={13} />
                </a>
              ))}
            </div>
          </div>

          <footer className="footer">
            <a className="brand" href="#home">
              <BrandLogo size={26} />
              AJEETH R<span className="brand-reg">®</span>
            </a>
            <p className="mono">THINK. DESIGN. ENGINEER. PLAY.</p>
            <span className="mono">
              © {new Date().getFullYear()} AJEETH R · CREATIVE DEVELOPER
            </span>
          </footer>
        </section>
      </main>
    </div>
  );
}
