import { Keyboard } from 'lucide-react';
import { keyColor } from '../data/keyColors.js';

// Three rings turning around a keycap, in CSS 3D.
// Paused while the 3D keyboard is on screen, which needs the graphics power.
export default function Gyroscope({ paused }) {
  return (
    <div className={`gyro relative h-52 w-52 ${paused ? 'gyro-paused' : ''}`} aria-hidden="true">
      {[0, 2, 4].map((color, i) => (
        <span key={color} className={`gyro-ring gyro-ring-${i + 1}`} style={{ '--key': keyColor(color) }}>
          <i />
        </span>
      ))}
      <span className="keycap gyro-core flex items-center justify-center" style={{ '--key': keyColor(1) }}>
        <Keyboard className="h-9 w-9" />
      </span>
    </div>
  );
}
