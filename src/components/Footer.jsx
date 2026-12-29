import { profile } from '../data/profile.js';

export default function Footer() {
  return (
    <footer className="border-t border-line py-10">
      <div className="section-container flex flex-col items-center justify-between gap-4 text-sm text-muted sm:flex-row">
        <p className="font-display font-semibold">
          <span className="accent-gradient-text">{profile.logo}</span>{' '}
          <span className="ml-2 font-body font-normal text-muted">
            {profile.name}
          </span>
        </p>
        <p>Built with React, Vite &amp; Tailwind CSS.</p>
      </div>
    </footer>
  );
}
