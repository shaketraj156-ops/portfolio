import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Github, Linkedin, Mail } from 'lucide-react';
import { profile } from '../data/profile.js';
import Reveal from './Reveal.jsx';

export default function Contact() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.links.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="contact" className="relative py-24 md:py-32">
      <div className="section-container">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-6" y={24}>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-violetAccent">
              04 / Contact
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold text-ink sm:text-4xl lg:text-5xl">
              Let&apos;s build something meaningful
            </h2>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
              Have an interesting project, collaboration idea, or just want to say hi?
              Drop me an email or connect on LinkedIn.
            </p>
            <div className="mt-8">
              <a
                href={`mailto:${profile.links.email}`}
                className="inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-[#050816] transition-transform hover:-translate-y-0.5"
                style={{
                  background: 'linear-gradient(120deg, #22d3ee, #a78bfa)',
                }}
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Send an email</span>
              </a>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-6" delay={0.1} y={26}>
            <div className="surface-card space-y-4 rounded-2xl p-6 sm:p-8">
              <div className="flex flex-col gap-3 rounded-xl border border-line bg-canvas/55 p-4 sm:flex-row sm:items-center sm:justify-between">
                <a
                  href={`mailto:${profile.links.email}`}
                  className="flex min-w-0 items-center gap-3.5 text-ink transition-colors hover:text-cyanAccent"
                >
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                    style={{ backgroundColor: 'var(--accent-cyan-soft)' }}
                  >
                    <Mail className="h-5 w-5 text-cyanAccent" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Email
                    </p>
                    <p className="truncate font-medium">{profile.links.email}</p>
                  </div>
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-cyanAccent hover:text-cyanAccent"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-cyanAccent" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <a
                href={profile.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-4 rounded-xl border border-line bg-canvas/55 p-4 text-ink transition-colors hover:border-violetAccent"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                    style={{ backgroundColor: 'var(--accent-violet-soft)' }}
                  >
                    <Linkedin className="h-5 w-5 text-violetAccent" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                      LinkedIn
                    </p>
                    <p className="truncate font-medium">{profile.links.linkedinLabel}</p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
              </a>

              <a
                href={profile.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-4 rounded-xl border border-line bg-canvas/55 p-4 text-ink transition-colors hover:border-cyanAccent"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                    style={{ backgroundColor: 'var(--accent-cyan-soft)' }}
                  >
                    <Github className="h-5 w-5 text-cyanAccent" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                      GitHub
                    </p>
                    <p className="truncate font-medium">{profile.links.githubLabel}</p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
