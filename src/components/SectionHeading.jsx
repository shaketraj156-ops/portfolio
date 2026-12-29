import Reveal from './Reveal.jsx';

export default function SectionHeading({ eyebrow, title, accent = 'cyan', children }) {
  return (
    <Reveal className="max-w-2xl">
      <p
        className="keycap eyebrow inline-block px-3.5 py-2"
        style={{ '--key': accent === 'cyan' ? '#22d3ee' : '#a78bfa' }}
      >
        {eyebrow}
      </p>
      <h2 className="section-title">{title}</h2>
      {children && <p className="lead mt-5">{children}</p>}
    </Reveal>
  );
}
