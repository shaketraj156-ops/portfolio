import { existsSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const publicPath = (path) => fileURLToPath(new URL(`./public/${path}`, import.meta.url));

const list = (path) => (existsSync(publicPath(path)) ? readdirSync(publicPath(path)) : []);

// Screenshot file -> what to show: the small copy when its size tag matches, else the original.
const thumbs = list('projects/thumbs');
const shots = Object.fromEntries(
  list('projects')
    .filter((file) => file.endsWith('.png'))
    .map((file) => {
      const thumb = `${file.slice(0, -4)}-${statSync(publicPath(`projects/${file}`)).size}.webp`;
      return [file, thumbs.includes(thumb) ? `thumbs/${thumb}` : file];
    })
);

export default defineConfig({
  plugins: [react()],
  // Checked when the dev server starts or the site is built, so restart or
  // rebuild after adding files to public/.
  define: {
    __HAS_RESUME__: JSON.stringify(existsSync(publicPath('resume.pdf'))),
    __HAS_INTRO_AUDIO__: JSON.stringify(existsSync(publicPath('audio/intro.mp3'))),
    __PROJECT_SHOTS__: JSON.stringify(shots),
  },
  build: {
    target: 'es2020',
  },
});
