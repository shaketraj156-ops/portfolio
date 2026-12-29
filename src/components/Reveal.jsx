import { motion } from 'framer-motion';

const easeOutExpo = [0.22, 1, 0.36, 1];

export default function Reveal({ children, className = '', delay = 0, y = 20 }) {
  return (
    <motion.div
      className={className}
      // tips up into place, like a card being stood upright
      style={{ transformPerspective: 1200, transformOrigin: '50% 100%' }}
      initial={{ opacity: 0, y, rotateX: 16 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      // "some" rather than a ratio, so very tall blocks still reveal on phones
      viewport={{ once: true, amount: 'some', margin: '0px 0px -60px 0px' }}
      transition={{ duration: 0.8, delay, ease: easeOutExpo }}
    >
      {children}
    </motion.div>
  );
}
