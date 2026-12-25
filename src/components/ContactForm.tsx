import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, DragEvent, FormEvent } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Mail,
  Eye,
  EyeOff,
  RotateCcw,
  Sparkles,
  Link2,
  Paperclip,
  Upload,
  X,
} from 'lucide-react';

const RECIPIENT = 'ajuukuty@gmail.com';
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // FormSubmit attachment limit (~10 MB)

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
const PURPOSES = [
  'Job Opportunity',
  'Freelance Project',
  'Collaboration',
  'UI / QA Support',
  'General Inquiry',
] as const;

const SEND_STEPS = [
  'PACKING PAYLOAD',
  'ENCRYPTING UPLINK',
  'ROUTING TO INBOX',
  'AWAITING HANDSHAKE',
] as const;

type FormState = {
  name: string;
  email: string;
  phone: string;
  purpose: string;
  subject: string;
  message: string;
  driveLink: string;
  honey: string;
};

type SubmitStatus = 'idle' | 'sending' | 'success' | 'error';

const INITIAL_FORM: FormState = {
  name: '',
  email: '',
  phone: '',
  purpose: PURPOSES[0],
  subject: '',
  message: '',
  driveLink: '',
  honey: '',
};

export function ContactForm() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [attachment, setAttachment] = useState<File | null>(null);
  const [fileError, setFileError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [sendProgress, setSendProgress] = useState(0);
  const [sendStep, setSendStep] = useState(0);
  const reduce = useReducedMotion();

  // Animate progress & sequence steps smoothly while transmitting
  useEffect(() => {
    if (status !== 'sending') return;
    setSendProgress(reduce ? 90 : 8);
    setSendStep(0);
    if (reduce) return;

    const progressTimer = window.setInterval(() => {
      setSendProgress((prev) => {
        if (prev >= 92) return 92;
        const step = Math.max(1.2, (94 - prev) * 0.14);
        return Math.min(92, Number((prev + step).toFixed(1)));
      });
    }, 120);

    const stepTimer = window.setInterval(() => {
      setSendStep((prev) => (prev < SEND_STEPS.length - 1 ? prev + 1 : prev));
    }, 620);

    return () => {
      window.clearInterval(progressTimer);
      window.clearInterval(stepTimer);
    };
  }, [status, reduce]);

  const resolvedSubject =
    form.subject.trim() ||
    `Portfolio Inquiry - ${form.purpose} from ${form.name.trim() || 'Portfolio Visitor'}`;

  const mailtoHref = `mailto:${RECIPIENT}?subject=${encodeURIComponent(
    resolvedSubject
  )}&body=${encodeURIComponent(
    [
      'Hi Ajeeth,',
      '',
      form.message.trim() || 'Feel free to contact — reaching out from your portfolio.',
      '',
      '--- Contact Details ---',
      `Name: ${form.name.trim() || '-'}`,
      `Email: ${form.email.trim() || '-'}`,
      `Phone: ${form.phone.trim() || 'Not provided'}`,
      `Purpose: ${form.purpose}`,
      ...(form.driveLink.trim() ? [`Drive Link: ${form.driveLink.trim()}`] : []),
      ...(attachment ? [`Attachment: ${attachment.name} (please attach in your mail app)`] : []),
    ].join('\n')
  )}`;

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim()) next.name = 'Please enter your name.';
    if (!form.email.trim()) {
      next.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (form.phone.trim() && !/^[+\d\s()-]{7,20}$/.test(form.phone.trim())) {
      next.phone = 'Enter a valid phone number (optional).';
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      next.message = 'Please share a short message (at least 10 characters).';
    }
    if (form.driveLink.trim()) {
      try {
        const parsed = new URL(form.driveLink.trim());
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          next.driveLink = 'Enter a valid link starting with https:// or http://';
        }
      } catch {
        next.driveLink = 'Please enter a valid URL (e.g. https://drive.google.com/...).';
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const applyFile = (file: File | null) => {
    if (!file) {
      setAttachment(null);
      setFileError('');
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setAttachment(null);
      setFileError(
        `File is ${formatFileSize(file.size)}. Direct email uploads are capped at 10 MB — paste a Drive link above for larger files.`
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    setFileError('');
    setAttachment(file);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    applyFile(e.target.files?.[0] ?? null);
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    applyFile(e.dataTransfer.files?.[0] ?? null);
  };

  const clearFile = () => {
    setAttachment(null);
    setFileError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const update = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.honey) return; // Honeypot spam check
    if (!validate()) return;

    setStatus('sending');
    setErrorMsg('');
    const startedAt = Date.now();

    try {
      const formData = new FormData();
      formData.append('_subject', resolvedSubject);
      formData.append('_template', 'basic');
      formData.append('_captcha', 'false');
      formData.append('_honey', form.honey);
      formData.append('_replyto', form.email.trim());
      formData.append('name', form.name.trim());
      formData.append('email', form.email.trim());
      formData.append('phone', form.phone.trim() || 'Not provided');
      formData.append('purpose', form.purpose);
      formData.append('message', form.message.trim());
      if (form.driveLink.trim()) {
        formData.append('drive_link', form.driveLink.trim());
      }
      formData.append(
        'page',
        typeof window !== 'undefined'
          ? window.location.origin
          : 'https://portfolio-ajeeth.onrender.com'
      );
      if (attachment) {
        formData.append('attachment', attachment, attachment.name);
      }

      // Do NOT set Content-Type manually so the browser includes the multipart boundary
      const res = await fetch(`https://formsubmit.co/ajax/${RECIPIENT}`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
        },
        body: formData,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || data?.success === 'false') {
        throw new Error(data?.message || 'Unable to send right now. Please try again.');
      }

      // Snap to 100% and give the loader a crisp completion beat before showing success
      const elapsed = Date.now() - startedAt;
      const minWait = reduce ? 0 : Math.max(0, 1100 - elapsed);
      if (minWait > 0) {
        await new Promise((r) => window.setTimeout(r, minWait));
      }
      setSendProgress(100);
      setSendStep(SEND_STEPS.length - 1);
      if (!reduce) {
        await new Promise((r) => window.setTimeout(r, 260));
      }
      setStatus('success');
    } catch (err) {
      setStatus('error');
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Network error while sending message. You can send directly via email below.'
      );
    }
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    clearFile();
    setErrors({});
    setStatus('idle');
    setErrorMsg('');
  };

  return (
    <div className="comms-form-card">
      {/* Cinematic animated transmission loader overlay */}
      <AnimatePresence>
        {status === 'sending' && (
          <motion.div
            key="transmit-overlay"
            className="transmit-overlay"
            role="status"
            aria-live="polite"
            aria-label="Sending message"
            initial={reduce ? undefined : { opacity: 0, backdropFilter: 'blur(0px)' }}
            animate={{ opacity: 1, backdropFilter: 'blur(10px)' }}
            exit={reduce ? undefined : { opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="transmit-scanline" aria-hidden="true" />

            <div className="transmit-core">
              {/* Expanding radar shockwaves */}
              {!reduce && (
                <>
                  <span className="transmit-wave wave-a" aria-hidden="true" />
                  <span className="transmit-wave wave-b" aria-hidden="true" />
                </>
              )}

              {/* Counter-rotating mechanical SVG rings */}
              <svg className="transmit-ring ring-outer" viewBox="0 0 160 160" aria-hidden="true">
                <circle
                  cx="80"
                  cy="80"
                  r="72"
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="1.5"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="68"
                  fill="none"
                  stroke="#ff4d1a"
                  strokeWidth="2.8"
                  strokeDasharray="36 22 8 22"
                  strokeLinecap="round"
                />
              </svg>

              <svg className="transmit-ring ring-inner" viewBox="0 0 120 120" aria-hidden="true">
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="none"
                  stroke="#00e5ff"
                  strokeOpacity="0.7"
                  strokeWidth="2"
                  strokeDasharray="28 18"
                  strokeLinecap="round"
                />
                <circle cx="60" cy="10" r="3.5" fill="#ffb800" />
              </svg>

              <div className="transmit-icon-wrap">
                <Send size={24} className="transmit-icon" />
              </div>
            </div>

            <div className="transmit-meta">
              <span className="mono transmit-kicker">
                <i className="hud-dot" />
                {sendProgress >= 100 ? 'TRANSMISSION CONFIRMED' : 'UPLINK IN PROGRESS'}
              </span>

              <div className="transmit-step-slot">
                <AnimatePresence mode="wait">
                  <motion.strong
                    key={sendStep}
                    className="transmit-title"
                    initial={reduce ? undefined : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {sendProgress >= 100
                      ? 'DELIVERED TO INBOX'
                      : sendStep === 0 && attachment
                      ? 'PACKING MESSAGE & FILE'
                      : SEND_STEPS[sendStep]}
                  </motion.strong>
                </AnimatePresence>
              </div>

              <div className="transmit-bar-wrap">
                <div className="transmit-bar-labels mono">
                  <span>
                    STEP {String(sendStep + 1).padStart(2, '0')} /{' '}
                    {String(SEND_STEPS.length).padStart(2, '0')}
                  </span>
                  <span className="transmit-pct">
                    {String(Math.round(sendProgress)).padStart(3, '0')}%
                  </span>
                </div>
                <div className="transmit-bar-track">
                  <div
                    className="transmit-bar-fill"
                    style={{ width: `${sendProgress}%` }}
                  />
                </div>
              </div>

              <div className="transmit-packet mono">
                <span>TO: {RECIPIENT}</span>
                {attachment && (
                  <span className="transmit-file">
                    <Paperclip size={11} />
                    {attachment.name} · {formatFileSize(attachment.size)}
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="comms-form-head">
        <div>
          <span className="mono comms-badge">
            <i className="hud-dot" /> DIRECT TRANSMISSION
          </span>
          <h3>SEND A MESSAGE</h3>
          <p>
            Feel free to contact for roles, freelance builds, or collaborations — replies
            go straight to <strong>{RECIPIENT}</strong>.
          </p>
        </div>
        <button
          type="button"
          className="preview-toggle mono"
          onClick={() => setShowPreview((v) => !v)}
          data-cursor="link"
          aria-expanded={showPreview}
        >
          {showPreview ? <EyeOff size={13} /> : <Eye size={13} />}
          <span>{showPreview ? 'HIDE TEMPLATE' : 'PREVIEW MAIL'}</span>
        </button>
      </div>

      {/* Interactive email template preview */}
      <AnimatePresence initial={false}>
        {showPreview && (
          <motion.div
            className="mail-preview-wrap"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mail-template-card">
              <div className="mail-tpl-header">
                <span className="mono">AJEETH R® · PORTFOLIO INQUIRY</span>
                <strong>Feel Free to Contact — New Message</strong>
              </div>
              <div className="mail-tpl-rows">
                <div>
                  <span className="mono">FROM</span>
                  <b>{form.name.trim() || 'Your Name'}</b>
                </div>
                <div>
                  <span className="mono">EMAIL</span>
                  <b>{form.email.trim() || 'visitor@example.com'}</b>
                </div>
                <div>
                  <span className="mono">PHONE</span>
                  <b>{form.phone.trim() || 'Not provided'}</b>
                </div>
                <div>
                  <span className="mono">PURPOSE</span>
                  <b className="tpl-pill">{form.purpose}</b>
                </div>
                <div>
                  <span className="mono">SUBJECT</span>
                  <b>{resolvedSubject}</b>
                </div>
                {form.driveLink.trim() && (
                  <div>
                    <span className="mono">DRIVE LINK</span>
                    <b className="tpl-link">{form.driveLink.trim()}</b>
                  </div>
                )}
                {attachment && (
                  <div>
                    <span className="mono">ATTACHMENT</span>
                    <b>
                      {attachment.name} ({formatFileSize(attachment.size)})
                    </b>
                  </div>
                )}
              </div>
              <div className="mail-tpl-msg">
                <span className="mono">MESSAGE</span>
                <p>
                  {form.message.trim() ||
                    'Hi Ajeeth, I loved your portfolio and would like to discuss an opportunity.'}
                </p>
              </div>
              <div className="mail-tpl-foot mono">
                <Sparkles size={11} /> Replies route directly to the sender’s email
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {status === 'success' ? (
          <motion.div
            key="success"
            className="form-status-panel success"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35 }}
          >
            <CheckCircle2 size={34} className="status-icon" />
            <h4>MESSAGE TRANSMITTED!</h4>
            <p>
              Thanks, <strong>{form.name}</strong>. Your{' '}
              <strong>{form.purpose}</strong> inquiry has been delivered to{' '}
              <strong>{RECIPIENT}</strong>. I’ll get back to you soon at{' '}
              <strong>{form.email}</strong>.
            </p>
            <div className="status-actions">
              <button
                type="button"
                className="btn-chamfer btn-primary"
                onClick={handleReset}
                data-cursor="link"
              >
                <RotateCcw size={14} />
                <span>SEND ANOTHER</span>
              </button>
              <a
                href={mailtoHref}
                className="btn-chamfer btn-ghost"
                data-cursor="social"
                data-cursor-label="MAIL ↗"
              >
                <Mail size={14} />
                <span>OPEN IN MAIL APP</span>
              </a>
            </div>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            onSubmit={handleSubmit}
            className="comms-form"
            noValidate
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Hidden spam honeypot */}
            <input
              type="text"
              name="_honey"
              value={form.honey}
              onChange={(e) => update('honey', e.target.value)}
              style={{ display: 'none' }}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
            />

            <div className="field-row">
              <label className={`field ${errors.name ? 'has-error' : ''}`}>
                <span className="mono">
                  YOUR NAME <b>*</b>
                </span>
                <input
                  type="text"
                  placeholder="Alex Sharma"
                  value={form.name}
                  onChange={(e) => update('name', e.target.value)}
                  autoComplete="name"
                  required
                />
                {errors.name && <em className="field-err">{errors.name}</em>}
              </label>

              <label className={`field ${errors.email ? 'has-error' : ''}`}>
                <span className="mono">
                  EMAIL ADDRESS <b>*</b>
                </span>
                <input
                  type="email"
                  placeholder="you@domain.com"
                  value={form.email}
                  onChange={(e) => update('email', e.target.value)}
                  autoComplete="email"
                  required
                />
                {errors.email && <em className="field-err">{errors.email}</em>}
              </label>
            </div>

            <div className="field-row">
              <label className={`field ${errors.phone ? 'has-error' : ''}`}>
                <span className="mono">
                  PHONE NUMBER <small>(OPTIONAL)</small>
                </span>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={form.phone}
                  onChange={(e) => update('phone', e.target.value)}
                  autoComplete="tel"
                />
                {errors.phone && <em className="field-err">{errors.phone}</em>}
              </label>

              <label className="field">
                <span className="mono">
                  SUBJECT <small>(OPTIONAL)</small>
                </span>
                <input
                  type="text"
                  placeholder="Frontend role / Website build"
                  value={form.subject}
                  onChange={(e) => update('subject', e.target.value)}
                />
              </label>
            </div>

            {/* Interactive purpose selector pills */}
            <div className="field">
              <span className="mono">
                PURPOSE <b>*</b>
              </span>
              <div className="purpose-pills" role="radiogroup" aria-label="Message purpose">
                {PURPOSES.map((p) => {
                  const active = form.purpose === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => update('purpose', p)}
                      className={`purpose-pill mono ${active ? 'is-active' : ''}`}
                      data-cursor="link"
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className={`field ${errors.message ? 'has-error' : ''}`}>
              <div className="field-label-row">
                <span className="mono">
                  MESSAGE <b>*</b>
                </span>
                <span className="mono char-count">{form.message.length} / 1200</span>
              </div>
              <textarea
                rows={4}
                maxLength={1200}
                placeholder="Tell me about the opportunity, project scope, timeline or just say hi — feel free to contact!"
                value={form.message}
                onChange={(e) => update('message', e.target.value)}
                required
              />
              {errors.message && <em className="field-err">{errors.message}</em>}
            </label>

            <label className={`field ${errors.driveLink ? 'has-error' : ''}`}>
              <span className="mono field-icon-label">
                <Link2 size={11} />
                DRIVE LINK <small>(OPTIONAL)</small>
              </span>
              <input
                type="url"
                placeholder="https://drive.google.com/drive/folders/..."
                value={form.driveLink}
                onChange={(e) => update('driveLink', e.target.value)}
                autoComplete="url"
              />
              {errors.driveLink && <em className="field-err">{errors.driveLink}</em>}
            </label>

            {/* File attachment field (last input, accepts all file types) */}
            <div className={`field ${fileError ? 'has-error' : ''}`}>
              <div className="field-label-row">
                <span className="mono field-icon-label">
                  <Paperclip size={11} />
                  ATTACH FILE <small>(OPTIONAL · ALL FILES)</small>
                </span>
                <span className="mono char-count">MAX 10 MB</span>
              </div>

              {attachment ? (
                <div className="file-chip">
                  <div className="file-chip-meta">
                    <Paperclip size={14} className="file-chip-icon" />
                    <span className="file-chip-name">{attachment.name}</span>
                    <span className="mono file-chip-size">
                      {formatFileSize(attachment.size)}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="file-chip-remove"
                    onClick={clearFile}
                    aria-label="Remove attached file"
                    data-cursor="link"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <label
                  className={`file-dropzone ${isDragging ? 'is-dragging' : ''}`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  data-cursor="link"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    name="attachment"
                    className="file-input-hidden"
                    onChange={handleFileChange}
                  />
                  <Upload size={16} className="file-drop-icon" />
                  <div className="file-drop-copy">
                    <strong>Click to upload or drag &amp; drop</strong>
                    <span>
                      Accepts all file formats — for files over 10 MB, share a Drive link
                      above
                    </span>
                  </div>
                </label>
              )}

              {fileError && <em className="field-err">{fileError}</em>}
            </div>

            {status === 'error' && (
              <div className="form-error-banner" role="alert">
                <AlertCircle size={16} />
                <div>
                  <strong>Delivery interrupted:</strong> {errorMsg}{' '}
                  <a href={mailtoHref}>Open pre-filled email instead →</a>
                </div>
              </div>
            )}

            <div className="form-actions">
              <button
                type="submit"
                disabled={status === 'sending'}
                className="btn-chamfer btn-primary submit-btn"
                data-cursor="mission"
                data-cursor-label={status === 'sending' ? 'SENDING' : 'SEND ↗'}
              >
                {status === 'sending' ? (
                  <>
                    <Loader2 size={16} className="spin" />
                    <span>TRANSMITTING...</span>
                  </>
                ) : (
                  <>
                    <Send size={15} />
                    <span>SEND TO GMAIL</span>
                  </>
                )}
              </button>

              <a
                href={mailtoHref}
                className="fallback-mail-link mono"
                data-cursor="social"
                data-cursor-label="MAIL APP"
              >
                <Mail size={13} />
                <span>OR USE EMAIL APP</span>
              </a>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
