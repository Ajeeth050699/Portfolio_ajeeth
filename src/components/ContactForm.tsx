import { useState } from 'react';
import type { FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
} from 'lucide-react';

const RECIPIENT = 'ajuukuty@gmail.com';
const PURPOSES = [
  'Job Opportunity',
  'Freelance Project',
  'Collaboration',
  'UI / QA Support',
  'General Inquiry',
] as const;

type FormState = {
  name: string;
  email: string;
  phone: string;
  purpose: string;
  subject: string;
  message: string;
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
  honey: '',
};

export function ContactForm() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [showPreview, setShowPreview] = useState(false);

  const resolvedSubject =
    form.subject.trim() ||
    `[${form.purpose}] New message from ${form.name.trim() || 'Portfolio Visitor'}`;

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
    setErrors(next);
    return Object.keys(next).length === 0;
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

    try {
      const res = await fetch(`https://formsubmit.co/ajax/${RECIPIENT}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          _subject: resolvedSubject,
          _template: 'table',
          _captcha: 'false',
          _replyto: form.email.trim(),
          Greeting: 'Feel free to contact — new inquiry from your interactive portfolio!',
          Name: form.name.trim(),
          Email: form.email.trim(),
          Phone: form.phone.trim() || 'Not provided',
          Purpose: form.purpose,
          Subject: form.subject.trim() || '(Auto-generated from purpose)',
          Message: form.message.trim(),
          Source: 'AJEETH R® Portfolio v3.5',
          SubmittedAt: new Date().toLocaleString(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || data?.success === 'false') {
        throw new Error(data?.message || 'Unable to send right now. Please try again.');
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
    setErrors({});
    setStatus('idle');
    setErrorMsg('');
  };

  return (
    <div className="comms-form-card">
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
