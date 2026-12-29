import { motion } from 'framer-motion';
import { GraduationCap, MapPin } from 'lucide-react';
import { profile } from '../data/profile.js';

const inView = { once: true, amount: 'some', margin: '0px 0px -60px 0px' };

export default function EducationTimeline() {
  const { degree, college, location, years } = profile.education;
  const [start, end] = years.split('–');

  return (
    <div className="relative pl-14">
      <motion.span
        aria-hidden="true"
        className="absolute bottom-2 left-[19px] top-2 w-0.5 origin-top rounded-full"
        style={{ background: 'linear-gradient(var(--accent-cyan), var(--accent-violet))' }}
        initial={{ scaleY: 0 }}
        whileInView={{ scaleY: 1 }}
        viewport={inView}
        transition={{ duration: 1.1, ease: 'easeInOut' }}
      />
      <span
        aria-hidden="true"
        className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full border border-cyanAccent bg-surface"
      >
        <GraduationCap className="h-5 w-5 text-cyanAccent" />
      </span>
      <span
        aria-hidden="true"
        className="absolute bottom-0 left-[13px] h-3.5 w-3.5 rounded-full border-2 border-violetAccent bg-surface"
      />

      <p className="flex h-10 items-center font-display text-3xl font-extrabold text-cyanAccent">
        {start}
      </p>

      <motion.div
        data-tilt
        className="surface-card tilt-3d mt-3 p-6"
        initial={{ opacity: 0, x: 24 }}
        whileInView={{ opacity: 1, x: 0 }}
        transformTemplate={(_, generated) => `perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) ${generated}`}
        viewport={inView}
        transition={{ duration: 0.6, delay: 0.3 }}
      >
        <p className="eyebrow text-muted">Education · {years}</p>
        <h3 className="mt-3 font-display text-xl font-bold text-ink sm:text-2xl">{degree}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">{college}</p>
        <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-muted">
          <MapPin className="h-4 w-4 text-violetAccent" aria-hidden="true" />
          {location}
        </p>
      </motion.div>

      <p className="mt-4 font-display text-3xl font-extrabold leading-none text-violetAccent">{end}</p>
    </div>
  );
}
