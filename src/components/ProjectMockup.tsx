import { Activity, AlertTriangle, CheckCircle2, Film, MapPin, Play, Shield, Sparkles, TrendingUp, Users } from 'lucide-react';
import type { VisualKind } from '../data/portfolio';

interface ProjectMockupProps {
  kind: VisualKind;
  shortLabel: string;
}

export function ProjectMockup({ kind, shortLabel }: ProjectMockupProps) {
  if (kind === 'ats') {
    return (
      <div className="mock-frame mock-browser">
        <div className="mock-chrome">
          <span className="dot" />
          <span className="dot" />
          <span className="dot" />
          <div className="mock-url">{shortLabel}</div>
          <span className="mock-live-chip">AI</span>
        </div>
        <div className="mock-ats-body">
          <aside className="mock-rail">
            <b>SS</b>
            <i className="active" />
            <i />
            <i />
            <i />
          </aside>
          <div className="mock-ats-main">
            <div className="mock-row-head">
              <div>
                <small>PIPELINE COMMAND</small>
                <strong>44 Active Screens</strong>
              </div>
              <span className="mock-score-pill">
                <Sparkles size={10} /> 94% Match
              </span>
            </div>
            <div className="mock-kpi-strip">
              <div>
                <b>128</b>
                <span>Candidates</span>
              </div>
              <div>
                <b>24</b>
                <span>Employers</span>
              </div>
              <div>
                <b>16</b>
                <span>Vendors</span>
              </div>
            </div>
            <div className="mock-bars">
              {[38, 62, 54, 84, 72, 95, 68].map((h, i) => (
                <span key={i} style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'learn') {
    return (
      <div className="mock-frame mock-browser">
        <div className="mock-chrome">
          <span className="dot" />
          <span className="dot" />
          <span className="dot" />
          <div className="mock-url">{shortLabel}</div>
          <span className="mock-live-chip">XP</span>
        </div>
        <div className="mock-learn-body">
          <div className="mock-learn-hero">
            <div>
              <small>LEARNING PATH</small>
              <strong>Assessment Arena</strong>
            </div>
            <div className="mock-ring">
              <span>82%</span>
            </div>
          </div>
          <div className="mock-modules">
            {[
              { label: 'Core Modules', pct: 92 },
              { label: 'Mock Assessments', pct: 78 },
              { label: 'AI Readiness', pct: 86 },
            ].map((m) => (
              <div key={m.label} className="mock-module">
                <div className="mock-module-top">
                  <span>{m.label}</span>
                  <b>{m.pct}%</b>
                </div>
                <div className="mock-track">
                  <i style={{ width: `${m.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mock-footer-chip">
            <TrendingUp size={11} /> Interactive Skill Journey
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'civic') {
    return (
      <div className="mock-phone-stage">
        <div className="mock-phone">
          <div className="mock-notch" />
          <div className="mock-phone-header">
            <small>CIVIC REPORT</small>
            <strong>People Connect</strong>
          </div>
          <div className="mock-map">
            <div className="mock-map-grid" />
            <div className="mock-pin">
              <MapPin size={14} />
            </div>
            <span className="mock-radar" />
          </div>
          <div className="mock-ticket">
            <div className="mock-ticket-row">
              <b>#PC-2041</b>
              <span className="status-pill">ROUTED</span>
            </div>
            <p>Streetlight outage · Photo verified</p>
            <div className="mock-steps-mini">
              <CheckCircle2 size={11} /> Reported <CheckCircle2 size={11} /> Assigned
            </div>
          </div>
        </div>
        <div className="mock-float-card civic-float">
          <small>FULL-STACK BUILD</small>
          <b>Expo · Node · Mongo</b>
        </div>
      </div>
    );
  }

  if (kind === 'play') {
    return (
      <div className="mock-phone-stage">
        <div className="mock-phone mock-play-phone">
          <div className="mock-notch" />
          <div className="mock-reel">
            <div className="mock-reel-badge">
              <Film size={10} /> EP 04 · VERTICAL
            </div>
            <div className="mock-play-btn">
              <Play size={18} fill="currentColor" />
            </div>
            <div className="mock-reel-meta">
              <strong>Midnight Protocol</strong>
              <span>Short-form episodic drama</span>
              <div className="mock-progress-line">
                <i />
              </div>
            </div>
          </div>
        </div>
        <div className="mock-float-card play-float">
          <small>DISTRIBUTION</small>
          <b>Google Play Store</b>
        </div>
      </div>
    );
  }

  return (
    <div className="mock-frame mock-browser mock-crowd">
      <div className="mock-chrome">
        <span className="dot" />
        <span className="dot" />
        <span className="dot" />
        <div className="mock-url">{shortLabel}</div>
        <span className="mock-live-chip pulse">
          <Activity size={9} /> OPS
        </span>
      </div>
      <div className="mock-crowd-body">
        <div className="mock-row-head">
          <div>
            <small>ZONE TELEMETRY</small>
            <strong>Crowd Flow Monitor</strong>
          </div>
          <span className="mock-alert-pill">
            <AlertTriangle size={10} /> Sector B
          </span>
        </div>
        <div className="mock-heatmap">
          {[0.28, 0.55, 0.88, 0.42, 0.94, 0.61, 0.35, 0.76, 0.49, 0.81, 0.33, 0.66].map((lvl, i) => (
            <div
              key={i}
              className="heat-cell"
              style={{
                opacity: 0.25 + lvl * 0.75,
                transform: `scale(${0.92 + lvl * 0.08})`,
                background:
                  lvl > 0.8
                    ? 'linear-gradient(135deg, #ff4d1a, #ff9900)'
                    : lvl > 0.55
                      ? 'linear-gradient(135deg, #ffb800, #ff6b1a)'
                      : 'linear-gradient(135deg, #00e5ff, #0077ff)',
              }}
            />
          ))}
        </div>
        <div className="mock-crowd-stats">
          <div>
            <Users size={11} /> <b>Zone Grid</b>
          </div>
          <div>
            <Shield size={11} /> <b>Safety Alerts</b>
          </div>
        </div>
      </div>
    </div>
  );
}
