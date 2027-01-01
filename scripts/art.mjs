// Draws the sample posts' covers and figures. Run with: node scripts/art.mjs
import { writeFileSync } from 'node:fs';

const DARK = '#0e1217', PALE = '#dfe6ee', BLUE = '#6fa8dc';
const PAPER = '#f3f4f5', INK = '#14171b', DEEP = '#1f5fa8', GREY = '#9aa3ad';
const svg = (w, h, s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${s}</svg>\n`;
const text = (x, y, t, { anchor = 'middle', size = 24, fill = INK } = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Instrument Sans,Helvetica,Arial,sans-serif" font-weight="500" font-size="${size}" fill="${fill}">${t}</text>`;
const save = (post, name, s) => writeFileSync(`src/content/posts/${post}/${name}.svg`, s);
const ship = (x, y, s, fill, shade) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-70-5-92-30h26L-8-12zM-70 5l-22 25h26L-8 12z" fill="${shade}"/><path d="M-78-9C-30-15 40-14 104 0 40 14-30 15-78 9z" fill="${fill}"/><path d="M-78 2 104 0C40 14-30 15-78 9z" fill="${shade}"/></g>`;

// 1. Warp drive cover: how fast space expands (up) or contracts (down) around Alcubierre's bubble.
{
  const R = 2, S = 1.9, NX = 62, NY = 34, X = 6.4, Y = 4.6;
  const f = (r) => (Math.tanh(S * (r + R)) - Math.tanh(S * (r - R))) / (2 * Math.tanh(S * R));
  const theta = (x, y) => { const r = Math.hypot(x, y) || 1e-6; return (x / r) * (f(r + 1e-4) - f(r - 1e-4)) / 2e-4; };
  const A = -0.36, E = 0.56, K = 78;
  const at = (i, j) => {
    const x = -X + (2 * X * i) / NX, y = -Y + (2 * Y * j) / NY, z = theta(x, y) * 1.75;
    const u = x * Math.cos(A) - y * Math.sin(A), v = x * Math.sin(A) + y * Math.cos(A);
    return { p: `${(600 + u * K).toFixed(1)} ${(335 + v * K * Math.sin(E) - z * K * Math.cos(E)).toFixed(1)}`, v, z };
  };
  const cells = [];
  for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) {
    const c = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
    cells.push({ v: c.reduce((a, b) => a + b.v, 0), z: c.reduce((a, b) => a + b.z, 0) / 4, d: `M${c.map((q) => q.p).join('L')}z` });
  }
  cells.sort((a, b) => a.v - b.v);
  const mix = (a, b, t) => '#' + [0, 1, 2].map((k) => Math.round(a[k] + (b[k] - a[k]) * t).toString(16).padStart(2, '0')).join('');
  const tone = (z) => { const t = Math.min(1, Math.abs(z) / 1.5); return z < 0 ? mix([22, 28, 36], [38, 92, 150], t) : mix([22, 28, 36], [150, 160, 172], t); };
  let out = '', last = '';
  for (const c of cells) { const t = tone(c.z); if (t !== last) { out += `${last && '"/>'}<path fill="${t}" d="`; last = t; } out += c.d; }
  save('could-a-warp-drive-work', 'cover', svg(1200, 630, `<rect width="1200" height="630" fill="${DARK}"/><g stroke="${PALE}" stroke-opacity=".55" stroke-width=".8" stroke-linejoin="round">${out}"/></g>${ship(600, 318, 0.62, '#fff', '#aeb9c5')}`));
}

// Warp bubble figure: the same idea, seen from the side.
{
  const cx = 360, cy = 180, rx = 120, ry = 72;
  const bend = (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, r = Math.hypot(u, v) || 1;
    return [x - rx * 0.42 * Math.exp(-((r - 1.25) ** 2) * 3) * Math.abs(u / r), y + Math.sign(v || 1) * ry * 0.55 * Math.exp(-(u * u * 1.1 + v * v * 0.9)) * Math.min(1, Math.abs(v) * 3)];
  };
  let d = '';
  const line = (fn) => { for (let k = 0; k <= 80; k++) { const [x, y] = bend(...fn(k / 80)); d += `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; } };
  for (let x = -36; x <= 756; x += 36) line((t) => [x, t * 360]);
  for (let y = 18; y < 360; y += 36) line((t) => [-36 + t * 792, y]);
  save('could-a-warp-drive-work', 'bubble', svg(720, 440, `<rect width="720" height="440" fill="${PAPER}"/><g transform="translate(0 30)"><path d="${d}" fill="none" stroke="${GREY}" stroke-width="1.5"/></g><path d="M0 0h720v62H0zM0 368h720v72H0z" fill="${PAPER}"/><ellipse cx="360" cy="210" rx="120" ry="72" fill="#fff" stroke="${DEEP}" stroke-width="3"/>${ship(352, 210, 0.8, INK, '#5c6570')}${text(150, 42, 'Space expands')}${text(570, 42, 'Space contracts')}${text(360, 410, 'Flat space inside: the ship coasts')}<path d="M360 380V284" stroke="${INK}" stroke-width="1.5"/><path d="M500 210h130" stroke="${DEEP}" stroke-width="4"/><path d="M626 197l30 13-30 13z" fill="${DEEP}"/>`));
}

// 2. Two suns cover and orbit figure.
save('a-planet-with-two-suns', 'cover', svg(1200, 630, `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#141a24"/><stop offset=".42" stop-color="#4b4a57"/><stop offset=".66" stop-color="#b98d78"/><stop offset=".74" stop-color="#e3bd98"/></linearGradient><radialGradient id="a"><stop stop-color="#fff3dc" stop-opacity=".75"/><stop offset="1" stop-color="#fff3dc" stop-opacity="0"/></radialGradient><radialGradient id="b"><stop stop-color="#d9644a" stop-opacity=".6"/><stop offset="1" stop-color="#d9644a" stop-opacity="0"/></radialGradient><linearGradient id="g" x2="0" y2="1"><stop stop-color="#3a3338"/><stop offset="1" stop-color="#171619"/></linearGradient></defs><rect width="1200" height="630" fill="url(#s)"/><circle cx="740" cy="345" r="210" fill="url(#a)"/><circle cx="740" cy="345" r="56" fill="#fff6e6"/><circle cx="905" cy="292" r="74" fill="url(#b)"/><circle cx="905" cy="292" r="19" fill="#d9644a"/><path d="M0 424c90-12 150-30 240-26s130 24 230 20 190-34 300-26 190 30 430 6v240H0z" fill="#8d6f68"/><path d="M0 452c180-22 330 0 520 2s420-26 680-10v190H0z" fill="#5d4c50"/><path d="M0 484c300-16 800-10 1200 4v150H0z" fill="url(#g)"/><path d="M316 556-20 640h-120l412-88z" fill="#08090c" opacity=".8"/><path d="M314 556-60 604v-26l330-26z" fill="#08090c" opacity=".4"/><path d="M268 556c2-46 6-74 12-112 5-34 8-78 20-82 13-3 15 40 21 74 7 40 13 76 13 118-20 8-46 9-66 2z" fill="#0c0d11"/><path d="M302 362c12 0 13 42 19 74 7 40 13 76 13 118l-9 2c0-46-6-84-12-122-4-26-6-58-11-72z" fill="#d9a888"/>`));
save('a-planet-with-two-suns', 'orbits', svg(720, 460, `<rect width="720" height="460" fill="${PAPER}"/><circle cx="360" cy="222" r="180" fill="none" stroke="${DEEP}" stroke-width="2.5"/><circle cx="360" cy="222" r="57" fill="none" stroke="${GREY}" stroke-width="1.5" stroke-dasharray="5 5"/><circle cx="347" cy="222" r="18" fill="#e0a25c"/><circle cx="404" cy="222" r="9" fill="#c2452d"/><circle cx="487" cy="95" r="12" fill="${DEEP}"/>${text(360, 148, 'Stars: 41 days')}${text(510, 88, 'Planet: 229 days', { anchor: 'start' })}${text(360, 442, 'Distances between orbits to scale', { size: 21, fill: '#5c6570' })}`));

// 3. Numb3rs cover: Rossmo's formula, scored for every block from twelve made-up incidents.
{
  const C = 20, NX = 60, NY = 32, B = 5, F = 1.2, G = 1.2, home = [33, 15];
  const spots = [[29, 9], [41, 12], [25, 17], [38, 22], [31, 25], [43, 18], [35, 6], [22, 12], [46, 9], [27, 23], [40, 27], [36, 10]];
  const score = (x, y) => spots.reduce((sum, [a, b]) => { const d = Math.abs(x - a) + Math.abs(y - b); return sum + (d > B ? 1 / d ** F : B ** (G - F) / (2 * B - d) ** G); }, 0);
  const all = []; for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) all.push([x, y, score(x, y)]);
  const top = all.reduce((a, b) => (b[2] > a[2] ? b : a)), low = Math.min(...all.map((a) => a[2]));
  console.log('Highest-scoring block', top.slice(0, 2), 'base used to place the incidents', home);
  const steps = ['#151b23', '#18222e', '#1b2b3d', '#1f3850', '#254a6b', '#2d608b', '#3f7db0', '#6fa8dc', '#b5d3ee', '#f4f8fc'];
  const by = steps.map(() => '');
  for (const [x, y, s] of all) by[Math.min(9, Math.floor((((s - low) / (top[2] - low)) ** 1.6) * 10))] += `M${x * C + 1.5} ${y * C - 3.5}h17v17h-17z`;
  save('numb3rs-and-the-sprinkler', 'cover', svg(1200, 630, `<rect width="1200" height="630" fill="${DARK}"/>${by.map((d, i) => d && `<path d="${d}" fill="${steps[i]}"/>`).join('')}${spots.map(([x, y]) => `<circle cx="${x * C + 10}" cy="${y * C + 5}" r="9" fill="${DARK}" stroke="#fff" stroke-width="3"/>`).join('')}`));
}
{
  const X = (d) => 70 + d * 60, P = (d) => (d < 2 ? 0.12 + 0.88 * Math.sin((d / 2) * Math.PI / 2) ** 2 : (2 / d) ** 1.3), Yy = (p) => 340 - p * 230;
  let d = ''; for (let k = 0; k <= 100; k++) { const q = k / 10; d += `${k ? 'L' : 'M'}${X(q).toFixed(1)} ${Yy(P(q)).toFixed(1)}`; }
  save('numb3rs-and-the-sprinkler', 'distance', svg(720, 440, `<rect width="720" height="440" fill="${PAPER}"/><path d="M70 80h120v260H70z" fill="#dfe4ea"/><path d="M70 80v260h600" fill="none" stroke="${INK}" stroke-width="2"/><path d="${d}" fill="none" stroke="${DEEP}" stroke-width="5" stroke-linejoin="round"/>${text(70, 48, 'Chance of a crime', { anchor: 'start' })}${text(70, 378, 'Home')}${text(670, 378, 'Farther away', { anchor: 'end' })}${text(130, 418, 'Too close', { fill: '#5c6570' })}${text(214, 106, 'Most likely', { anchor: 'start', fill: DEEP })}${text(560, 236, 'Too much travel', { fill: '#5c6570' })}`));
}
