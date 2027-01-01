// Draws the sample posts' covers and figures. Run with: node scripts/art.mjs
import { writeFileSync } from 'node:fs';

const DARK = '#0e1217', PALE = '#dfe6ee', BLUE = '#6fa8dc';
const PAPER = '#f3f4f5', INK = '#14171b', DEEP = '#1f5fa8', GREY = '#9aa3ad';
const svg = (w, h, s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${s}</svg>\n`;
const text = (x, y, t, { anchor = 'middle', size = 24, fill = INK } = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Inter,Helvetica,Arial,sans-serif" font-weight="500" font-size="${size}" fill="${fill}">${t}</text>`;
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
  save('science-of-warp-drive', 'cover', svg(1200, 630, `<rect width="1200" height="630" fill="${DARK}"/><g stroke="${PALE}" stroke-opacity=".55" stroke-width=".8" stroke-linejoin="round">${out}"/></g>${ship(600, 318, 0.62, '#fff', '#aeb9c5')}`));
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
  save('science-of-warp-drive', 'bubble', svg(720, 440, `<rect width="720" height="440" fill="${PAPER}"/><g transform="translate(0 30)"><path d="${d}" fill="none" stroke="${GREY}" stroke-width="1.5"/></g><path d="M0 0h720v62H0zM0 368h720v72H0z" fill="${PAPER}"/><ellipse cx="360" cy="210" rx="120" ry="72" fill="#fff" stroke="${DEEP}" stroke-width="3"/>${ship(352, 210, 0.8, INK, '#5c6570')}${text(150, 42, 'Space expands')}${text(570, 42, 'Space contracts')}${text(360, 410, 'Flat space inside: the ship coasts')}<path d="M360 380V284" stroke="${INK}" stroke-width="1.5"/><path d="M500 210h130" stroke="${DEEP}" stroke-width="4"/><path d="M626 197l30 13-30 13z" fill="${DEEP}"/>`));
}

// The show's warp engine as a flow: fuel, dilithium, plasma, coils.
{
  const tank = (y, label, real) => `<rect x="36" y="${y}" width="190" height="66" rx="33" fill="#fff" stroke="${real ? GREY : DEEP}" stroke-width="3"${real ? '' : ' stroke-dasharray="8 6"'}/>${text(131, y + 41, label, { size: 22 })}`;
  const arrow = (d, x, y, r = 0) => `<path d="${d}" fill="none" stroke="${DEEP}" stroke-width="5" stroke-linejoin="round"/><path transform="translate(${x} ${y}) rotate(${r})" d="M-4-12 18 0-4 12z" fill="${DEEP}"/>`;
  let coils = ''; for (let i = 0; i < 6; i++) coils += `<ellipse cx="${520 + i * 28}" cy="240" rx="9" ry="31" fill="#cfe0f2" stroke="${DEEP}" stroke-width="3"/>`;
  let field = ''; for (let i = 0; i < 3; i++) field += `<ellipse cx="590" cy="240" rx="${112 - i * 9 + 0}" ry="${116 - i * 24}" fill="none" stroke="${GREY}" stroke-width="1.8"/>`;
  save('science-of-warp-drive', 'engine', svg(720, 480, `<rect width="720" height="480" fill="${PAPER}"/>${field}${tank(76, 'Deuterium', true)}${tank(338, 'Antideuterium', false)}<rect x="290" y="70" width="88" height="340" rx="20" fill="#fff" stroke="${GREY}" stroke-width="3"/>${arrow('M226 109H334V176', 334, 180, 90)}${arrow('M226 371H334V304', 334, 300, -90)}<path d="M334 200 366 240 334 280 302 240z" fill="#e0a25c" stroke="${INK}" stroke-width="3"/><path d="M334 200V280M302 240H366" stroke="${INK}" stroke-width="1.5"/>${arrow('M370 240H470', 468, 240)}<rect x="488" y="200" width="204" height="80" rx="40" fill="#fff" stroke="${INK}" stroke-width="3"/>${coils}${text(131, 50, '1. Fuel')}${text(334, 50, '2. Dilithium')}${text(424, 306, '3.')}${text(430, 334, 'Plasma')}${text(590, 50, '4. Warp coils')}${text(590, 396, 'Warp field')}${text(131, 440, 'held by magnets', { size: 21, fill: '#5c6570' })}`));
}

// Warp drive post: a heavy ball's dent in a sheet of space, with a planet circling in it.
{
  const X = 7.2, Y = 5.4, K = 52, T = 0.74, CX = 360, CY = 212;
  const z = (r) => -4.4 / Math.sqrt(r * r + 0.9);
  const at = (x, y, h = z(Math.hypot(x, y))) => [CX + x * K, CY + y * K * Math.sin(T) - h * K * 0.72 * Math.cos(T)];
  const pt = (a) => a.map((n) => n.toFixed(1)).join(' ');
  const N = 84, M = 60, px = (i, j) => pt(at(-X + (2 * X * i) / N, -Y + (2 * Y * j) / M));
  let d = '';
  for (let j = 0; j < M; j += 3) for (let i = 0; i < N; i += 3) {
    const e = []; for (let k = 0; k < 3; k++) e.push(px(i + k, j)); for (let k = 0; k < 3; k++) e.push(px(i + 3, j + k)); for (let k = 3; k > 0; k--) e.push(px(i + k, j + 3)); for (let k = 3; k > 0; k--) e.push(px(i, j + k));
    d += `<path d="M${e.join('L')}z"/>`;
  }
  let o = ''; for (let k = 0; k <= 90; k++) { const a = (k / 90) * 2 * Math.PI; o += `${k ? 'L' : 'M'}${pt(at(3.4 * Math.cos(a), 3.4 * Math.sin(a)))}`; }
  const [sx, sy] = at(0, 0), [ex, ey] = at(3.4 * Math.cos(0.5), 3.4 * Math.sin(0.5));
  save('science-of-warp-drive', 'dent', svg(720, 480, `<rect width="720" height="480" fill="${PAPER}"/><g fill="#fff" stroke="${GREY}" stroke-width="1.2" stroke-linejoin="round">${d}</g><path d="${o}" fill="none" stroke="${DEEP}" stroke-width="3" stroke-dasharray="9 7"/><circle cx="${sx}" cy="${sy - 26}" r="34" fill="#e0a25c"/><circle cx="${ex}" cy="${ey - 6}" r="12" fill="${DEEP}"/>${text(sx, sy - 74, 'Sun')}${text(ex + 24, ey + 4, 'Planet', { anchor: 'start', fill: DEEP })}`));
}

// Starlight bending past the Sun (angle exaggerated).
save('science-of-warp-drive', 'starlight', svg(720, 400, `<rect width="720" height="400" fill="${PAPER}"/><path d="M60 93 450 208" fill="none" stroke="${GREY}" stroke-width="3" stroke-dasharray="8 8"/><path d="M60 290 290 214Q375 186 450 208L640 264" fill="none" stroke="${DEEP}" stroke-width="4"/><circle cx="370" cy="262" r="46" fill="#e0a25c"/><circle cx="60" cy="93" r="9" fill="#fff" stroke="${GREY}" stroke-width="3"/><circle cx="60" cy="290" r="10" fill="${INK}"/><circle cx="650" cy="266" r="16" fill="${DEEP}"/>${text(40, 62, 'Where we see the star', { anchor: 'start', fill: '#5c6570' })}${text(40, 336, 'Where it really is', { anchor: 'start' })}${text(370, 342, 'Sun')}${text(650, 318, 'Earth')}`));

// Expanding space: the same five galaxies before and after every square doubles in width.
{
  const row = (y, w) => {
    const x0 = 360 - 2.5 * w; let s = '';
    for (let i = 0; i < 5; i++) s += `<rect x="${x0 + i * w}" y="${y}" width="${w}" height="84" fill="#fff" stroke="${GREY}" stroke-width="1.5"/>`;
    for (let i = 0; i < 5; i++) s += `<g transform="translate(${x0 + (i + 0.5) * w} ${y + 42}) rotate(-24)"><ellipse rx="25" ry="9" fill="${i ? '#8b96a2' : DEEP}"/><circle r="8" fill="${i ? '#5c6570' : INK}"/></g>`;
    return s;
  };
  save('science-of-warp-drive', 'expansion', svg(720, 420, `<rect width="720" height="420" fill="${PAPER}"/>${text(360, 52, 'Earlier')}${row(74, 64)}${text(360, 226, 'Later')}${row(248, 128)}${text(104, 358, 'Us', { fill: DEEP })}${text(360, 396, 'Same squares, same galaxies, more space', { fill: '#5c6570' })}`));
}

// One warp trip in three moments, then the fold, which skips the trip.
{
  const star = (x, y) => `<circle cx="${x}" cy="${y}" r="13" fill="#e0a25c" stroke="${INK}" stroke-width="2"/>`;
  const S = 46, WIDE = 92, TIGHT = [14, 20, 28], BUBBLE = 90;
  const trip = (y, label, behind, ahead) => {
    let x = 60, s = text(60, y - 14, label, { anchor: 'start' });
    const box = (w, fill = '#fff') => { s += `<rect x="${x}" y="${y}" width="${w}" height="64" fill="${fill}" stroke="${GREY}" stroke-width="1.5"/>`; x += w; };
    box(40); behind.forEach((w) => box(w)); const bx = x; box(BUBBLE, '#cfe0f2'); ahead.forEach((w) => box(w)); box(40);
    return `${s}<circle cx="80" cy="${y + 32}" r="13" fill="${DEEP}"/>${star(640, y + 32)}${ship(bx + 43, y + 32, 0.4, INK, '#5c6570')}`;
  };
  save('science-of-warp-drive', 'trip', svg(720, 430, `<rect width="720" height="430" fill="${PAPER}"/>${trip(58, 'Leaving home', [], [...TIGHT, ...Array(8).fill(S)])}${trip(172, 'Halfway', [S, S, S, WIDE], [...TIGHT, S, S, S])}${trip(286, 'Arriving', [...Array(6).fill(S), WIDE], TIGHT)}${text(60, 398, 'Home', { anchor: 'start', fill: DEEP })}${text(660, 398, 'Star', { anchor: 'end' })}`));
  // The folded sheet: a side profile, pushed back along a depth direction.
  const prof = []; for (let x = 520; x >= 230; x -= 58) prof.push([x, 530]); for (let k = 1; k < 24; k++) { const a = (k / 24) * Math.PI; prof.push([230 - 62 * Math.sin(a), 592 - 62 * Math.cos(a)]); } for (let x = 230; x <= 520; x += 58) prof.push([x, 654]);
  const back = ([x, y]) => `${x + 96} ${y - 46}`, last = prof.length - 1;
  const sheet = (from, to) => {
    const run = prof.slice(from, to + 1);
    const rules = run.map((p, k) => (from + k <= 5 || from + k === 8 || from + k >= last - 5 || (from + k - 5) % 6 === 0 ? `M${p}L${back(p)}` : '')).join('');
    return `<path d="M${run.join('L')}L${run.map(back).reverse().join('L')}z" fill="#fff"/><path d="M${run.join('L')}M${run.map(back).join('L')}${rules}" fill="none" stroke="${GREY}" stroke-width="1.5"/>`;
  };
  const mid = 8; // where the curved end turns out of sight
  save('science-of-warp-drive', 'fold', svg(720, 330, `<rect width="720" height="330" fill="${PAPER}"/><g transform="translate(-10 -400)">${sheet(mid, last)}${sheet(0, mid)}${star(440, 631)}<path d="M440 522v86" stroke="${DEEP}" stroke-width="4"/><path d="M430 596l10 20 10-20z" fill="${DEEP}"/>${ship(440, 507, 0.38, INK, '#5c6570')}${text(462, 576, 'Shortcut', { anchor: 'start', fill: DEEP })}</g>${text(300, 300, 'The long way around', { fill: '#5c6570' })}`));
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
