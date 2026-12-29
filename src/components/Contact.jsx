import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Github, Instagram, Linkedin, Mail } from 'lucide-react';
import { profile } from '../data/profile.js';
import Reveal from './Reveal.jsx';
import SectionHeading from './SectionHeading.jsx';
import FloatingCubes from './FloatingCubes.jsx';

const CHANNELS = [
  {
    label: 'Email',
    value: profile.links.email,
    href: `mailto:${profile.links.email}`,
    Icon: Mail,
    color: '#f472b6',
  },
  {
    label: 'LinkedIn',
    value: profile.links.linkedinLabel,
    href: profile.links.linkedin,
    Icon: Linkedin,
    color: '#38bdf8',
    external: true,
  },
  {
    label: 'GitHub',
    value: profile.links.githubLabel,
    href: profile.links.github,
    Icon: Github,
    color: '#a78bfa',
    external: true,
  },
  {
    label: 'Instagram',
    value: profile.links.instagramLabel,
    href: profile.links.instagram,
    Icon: Instagram,
    color: '#fb923c',
    external: true,
  },
];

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
    <section id="contact" className="section">
      <FloatingCubes offset={4} />
      <div className="section-container relative">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <SectionHeading eyebrow="04 / Contact" title="Let&apos;s build something meaningful" accent="violet">
              Have an interesting project, collaboration idea, or just want to say hi?
              Drop me an email or connect on LinkedIn.
            </SectionHeading>
            <div className="mt-8">
              <a href={`mailto:${profile.links.email}`} className="btn btn-primary">
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Send an email</span>
              </a>
            </div>
          </div>

          <ul className="space-y-5 lg:col-span-6">
            {CHANNELS.map(({ label, value, href, Icon, color, external }, i) => (
              <li key={label}>
                <Reveal delay={i * 0.1}>
                  <div data-tilt className="contact-tile group" style={{ '--key': color }}>
                    <span className="contact-icon" aria-hidden="true">
                      <Icon className="h-6 w-6" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">
                        {label}
                      </p>
                      {/* the ::after stretches this link over the whole tile */}
                      <a
                        href={href}
                        {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
                        className="block break-words font-display text-base font-bold text-ink after:absolute after:inset-0 sm:text-lg"
                      >
                        {/* on narrow phones an email wraps before the @, not mid-word */}
                        {value.split('@')[0]}
                        {value.includes('@') && (
                          <>
                            <wbr />@{value.split('@')[1]}
                          </>
                        )}
                      </a>
                    </div>

                    {external ? (
                      <span className="contact-arrow" aria-hidden="true">
                        <ArrowUpRight className="h-5 w-5" />
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        aria-label="Copy email address"
                        className="keycap relative z-10 inline-flex shrink-0 items-center gap-1.5 px-3 py-2 text-xs font-bold"
                      >
                        {copied ? (
                          <Check className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Copy className="h-4 w-4" aria-hidden="true" />
                        )}
                        <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
                      </button>
                    )}
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
