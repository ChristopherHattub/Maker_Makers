// Page colours for every holiday (used by build.mjs). bg/bg2: page and its pattern; card, panel, edge, text, muted; accent; stage: what is behind the model.
const dots = (a, b) => `radial-gradient(circle at 12px 12px, ${a} 0 2.4px, transparent 2.8px), radial-gradient(circle at 36px 36px, ${b} 0 2.4px, transparent 2.8px)`;
const sky = (stars, ...stops) => stars.map(([x, y, r, c]) => `radial-gradient(circle at ${x}% ${y}%, ${c} 0 ${r}px, transparent ${r + 0.8}px)`).concat(`linear-gradient(180deg, ${stops.join(', ')})`).join(', ');
const glow = (x, y, a, b) => `radial-gradient(circle at ${x}% ${y}%, ${a}, transparent ${b}%)`;
const scatter = (n, seed, colors, r) => { let s = seed; const q = () => (s = (s * 16807) % 2147483647) / 2147483647; return Array.from({ length: n }, (_, i) => [Math.round(q() * 100), Math.round(q() * 62), r[0] + Math.round(q() * (r[1] - r[0]) * 10) / 10, colors[i % colors.length]]); };

export const THEMES = {
  halloween: { bg: '#221433', bg2: ['#3a2356', '#4a2a35'], panel: '#2f1d47', card: '#3d2860', edge: '#6b4a9c', text: '#fbeeff', muted: '#c9b3e6', accent: '#e8650f', amber: '#ffb347', green: '#8fe06a', dark: true,
    stage: glow(78, 20, '#fff3c4 0 6%, rgba(255, 226, 150, 0.35) 6.6%', 22) + ', ' + sky(scatter(16, 77, ['#ffffff', '#ffe9b0'], [0.8, 1.6]), '#2a1650 0%', '#5b2c83 45%', '#b2527c 72%', '#f08a3c 100%') },
  christmas: { bg: '#f3e9dc', bg2: ['#ecd2cb', '#cfe0cd'], panel: '#fffaf3', card: '#fbf0e4', edge: '#e6c9b8', text: '#3b2320', muted: '#7d5a52', accent: '#c02a33', amber: '#9a5316', green: '#21693f',
    stage: sky(scatter(22, 13, ['#ffffff'], [1.2, 3]), '#2f5d8f 0%', '#6fa3cc 48%', '#bfdcee 74%', '#eef6fb 100%') },
  hanukkah: { bg: '#e3ebf8', bg2: ['#cbd9f1', '#f0e2b8'], panel: '#fbfdff', card: '#eef4fd', edge: '#bccdea', text: '#1d2c50', muted: '#53648c', accent: '#2450b0', amber: '#8a5d0a', green: '#23694f',
    stage: sky(scatter(18, 41, ['#ffffff', '#ffe7a3'], [0.9, 1.9]), '#16275e 0%', '#2d4b9c 50%', '#7391d2 78%', '#f4d58c 100%') },
  newyear: { bg: '#14193a', bg2: ['#2a3163', '#4a3f2a'], panel: '#1e2550', card: '#2a3268', edge: '#5a64a8', text: '#f4f2ff', muted: '#b9bfe6', accent: '#a9780f', amber: '#ffd23f', green: '#7fe0b0', dark: true,
    stage: glow(20, 22, 'rgba(255, 190, 90, 0.5)', 16) + ', ' + glow(80, 16, 'rgba(120, 200, 255, 0.45)', 15) + ', ' + glow(58, 34, 'rgba(255, 120, 190, 0.35)', 12) + ', ' + sky(scatter(20, 5, ['#ffffff', '#ffd23f'], [0.8, 1.6]), '#0d1233 0%', '#28307a 55%', '#6a4a9e 100%') },
  valentines: { bg: '#fde4ea', bg2: ['#f8c5d2', '#ffffff'], panel: '#fffafb', card: '#fff0f4', edge: '#f3bccb', text: '#4c1a2b', muted: '#8d5265', accent: '#c92a55', amber: '#95540f', green: '#2d6b4c',
    stage: glow(18, 22, 'rgba(255, 255, 255, 0.75) 0 5%', 16) + ', ' + glow(82, 28, 'rgba(255, 255, 255, 0.6) 0 4%', 14) + ', linear-gradient(180deg, #ffb7c9 0%, #ffd3dd 55%, #fff0ee 100%)' },
  easter: { bg: '#e8f4dc', bg2: ['#d2e8bd', '#fbe0ea'], panel: '#fffef8', card: '#f6faea', edge: '#c9dcb0', text: '#33412a', muted: '#647552', accent: '#a8447c', amber: '#8f5a0c', green: '#3d7030',
    stage: glow(16, 20, '#ffffff 0 5%, rgba(255, 255, 255, 0.55) 7%', 13) + ', ' + glow(27, 22, 'rgba(255, 255, 255, 0.85) 0 4%', 9) + ', ' + glow(80, 26, 'rgba(255, 255, 255, 0.9) 0 5%', 11) + ', linear-gradient(180deg, #9fdcf5 0%, #cdeefa 52%, #f4fadb 76%, #cfeaa5 100%)' },
  birthday: { bg: '#fdf0dc', bg2: ['#ffd0dc', '#bfe6f2'], panel: '#fffdf8', card: '#fff5e6', edge: '#f1cfa8', text: '#42264f', muted: '#7d5f86', accent: '#a83e95', amber: '#95540f', green: '#1f6e60',
    stage: scatter(26, 91, ['#ff8fc0', '#ffd23f', '#7cc7f5', '#8fe0c0', '#b79cf0'], [2, 4]).map(([x, y, r, c]) => `radial-gradient(circle at ${x}% ${y}%, ${c} 0 ${r}px, transparent ${r + 0.6}px)`).join(', ') + ', linear-gradient(180deg, #fff4d6 0%, #ffe0e8 60%, #e9dcfb 100%)' },
  stpatricks: { bg: '#e2f0dc', bg2: ['#c3dfb8', '#f3e3a8'], panel: '#fbfef8', card: '#eff8ea', edge: '#b5d4a8', text: '#1e3a22', muted: '#4f6d50', accent: '#207a3c', amber: '#8a5d0a', green: '#207a3c',
    stage: 'radial-gradient(ellipse at 50% 108%, transparent 0 56%, rgba(160, 110, 220, 0.5) 56.5% 59%, rgba(90, 150, 240, 0.5) 59.5% 62%, rgba(90, 200, 110, 0.5) 62.5% 65%, rgba(255, 215, 70, 0.55) 65.5% 68%, rgba(255, 140, 60, 0.5) 68.5% 71%, rgba(235, 80, 80, 0.5) 71.5% 74%, transparent 74.5%), linear-gradient(180deg, #a5dcee 0%, #dff4ec 60%, #b9e09d 100%)' },
  july4: { bg: '#e8edf6', bg2: ['#f2c4c6', '#c0cfee'], panel: '#fdfdff', card: '#f1f5fc', edge: '#c3cfe6', text: '#1c2748', muted: '#546088', accent: '#b8262f', amber: '#8a5d0a', green: '#23694f',
    stage: glow(20, 24, 'rgba(255, 90, 90, 0.55)', 15) + ', ' + glow(80, 20, 'rgba(255, 255, 255, 0.5)', 13) + ', ' + glow(62, 12, 'rgba(110, 160, 255, 0.6)', 13) + ', ' + sky(scatter(18, 23, ['#ffffff'], [0.9, 1.9]), '#131f52 0%', '#2c4596 52%', '#6d78bd 78%', '#e8a08c 100%') },
  harvest: { bg: '#f6e6c8', bg2: ['#f0d3a4', '#ecc6a2'], panel: '#fff8ea', card: '#fbeed4', edge: '#e3c795', text: '#442a18', muted: '#7d5d43', accent: '#b4411f', amber: '#94540a', green: '#4d6b25',
    stage: glow(78, 22, '#fff4cf 0 6%, rgba(255, 236, 180, 0.5) 6.6%', 24) + ', linear-gradient(180deg, #f8c97c 0%, #fbdfae 50%, #f6e6c4 72%, #dcae62 100%)' }
};

export function css(name) {
  const t = THEMES[name], k = 'fest-' + name, rgba = (h, a) => `rgba(${[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(', ')}, ${a})`;
  return `/* ${name} theme (tools/holiday/themes.mjs) */
@font-face { font-family: 'Fredoka'; src: url('../vendor/fonts/fredoka-400-latin.woff2') format('woff2'); font-display: swap; }
body.mm-soft.fest {
  --s-bg: ${t.bg}; --s-panel: ${t.panel}; --s-panel-a: ${rgba(t.panel, 0.97)}; --s-accent: ${t.dark ? t.amber : t.accent}; --s-accent-dim: ${rgba(t.dark ? t.amber : t.accent, 0.38)};
  --s-text: ${t.text}; --s-muted: ${t.muted}; --s-amber: ${t.amber}; --s-green: ${t.green}; --s-edge: ${t.edge};
  --s-card: ${t.card}; --s-card-a: ${rgba(t.panel, 0.93)};
  --s-stage: ${t.stage};
  --s-font: 'Fredoka', 'Trebuchet MS', 'Segoe UI', sans-serif;
  --s-bg-img: ${dots(t.bg2[0], t.bg2[1])};
  background-size: 48px 48px;
}
.fest .mm-tab, .fest .mm-btn, .fest .mm-acc-title, .fest .mm-gen-title { letter-spacing: 0.02em; }
.fest .mm-tab { font-size: 0.7rem; letter-spacing: 0; padding-left: 0.15rem; padding-right: 0.15rem; }
.fest .mm-tab[aria-selected="true"], .fest .mm-btn--solid, .fest .mm-btn--solid:hover:not(:disabled) { background: ${t.accent} !important; color: #fff !important; }
.fest .mm-stage canvas { cursor: pointer !important; }
.fest .mm-swatch { background: ${t.card}; border-radius: 12px; }
.fest .mm-printchip, .fest .mm-printlist, .fest .mm-toast, .fest .mm-viewport .mm-btn { background: ${rgba(t.panel, 0.94)}; color: ${t.text}; }
.fest .fest-text { width: 100%; box-sizing: border-box; padding: 0.6rem 0.8rem; border: 2px solid var(--s-edge); border-radius: 12px; background: var(--s-card); color: var(--s-text); font: inherit; font-size: 1rem; }
.fest .fest-text:focus-visible { outline: 2px solid var(--s-accent); outline-offset: 1px; }`;
}
