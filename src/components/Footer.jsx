import { profile } from '../data/profile.js';
import Logo from './Logo.jsx';

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-line py-8">
      <p className="section-container flex items-center justify-center gap-2 text-sm text-muted">
        <Logo className="h-7 w-7" />
        <span>{profile.name}</span>
      </p>
    </footer>
  );
}
