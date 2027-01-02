// Draws the posts' covers and figures. Run with: node scripts/art.mjs
import { writeFileSync } from 'node:fs';

const DARK = '#0e1217', PALE = '#dfe6ee';
const PAPER = '#f3f4f5', INK = '#14171b', DEEP = '#1f5fa8', GREY = '#9aa3ad';
const svg = (w, h, s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${s}</svg>\n`;
const text = (x, y, t, { anchor = 'middle', size = 24, fill = INK } = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Inter,Helvetica,Arial,sans-serif" font-weight="500" font-size="${size}" fill="${fill}">${t}</text>`;
const save = (post, name, s) => writeFileSync(`src/content/posts/${post}/${name}.svg`, s);
const ship = (x, y, s, fill, shade) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-70-5-92-30h26L-8-12zM-70 5l-22 25h26L-8 12z" fill="${shade}"/><path d="M-78-9C-30-15 40-14 104 0 40 14-30 15-78 9z" fill="${fill}"/><path d="M-78 2 104 0C40 14-30 15-78 9z" fill="${shade}"/></g>`;

// Warp drive cover: how fast space expands (up) or contracts (down) around Alcubierre's bubble.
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


// Star Trek weapons post.
{
  const POST = 'star-trek-weapons', SOFT = '#5c6570', AMBER = '#e0a25c', PALEBLUE = '#cfe0f2';
  const paper = (w, h, s) => svg(w, h, `<rect width="${w}" height="${h}" fill="${PAPER}"/>${s}`);
  const arrow = (x1, y1, x2, y2, { color = DEEP, width = 5, dash = '' } = {}) => {
    const a = Math.atan2(y2 - y1, x2 - x1), ex = x2 - 16 * Math.cos(a), ey = y2 - 16 * Math.sin(a);
    return `<path d="M${x1} ${y1}L${ex.toFixed(1)} ${ey.toFixed(1)}" stroke="${color}" stroke-width="${width}"${dash && ` stroke-dasharray="${dash}"`}/><path transform="translate(${x2} ${y2}) rotate(${((a * 180) / Math.PI).toFixed(1)})" d="M-20-11 0 0-20 11z" fill="${color}"/>`;
  };
  // The attacker: a blunt wedge, pointing right.
  const enemy = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M34 0-14-24-30-16-20 0-30 16-14 24z" fill="${AMBER}" stroke="${INK}" stroke-width="2"/>`;
  const ghost = (x, y, s) => `<g opacity=".32">${ship(x, y, s, DEEP, DEEP)}</g>`;

  // Cover: waves from 24 small sources in a row, each a little later than the last, adding up to one slanted beam.
  {
    const N = 24, WAVE = 0.46, STEER = 0.66, GAP = WAVE / 2, k = (2 * Math.PI) / WAVE;
    const field = (x, y) => {
      let re = 0, im = 0;
      for (let n = 0; n < N; n++) { const sx = (n - (N - 1) / 2) * GAP, r = Math.hypot(x - sx, y) + 0.25, p = k * r + k * sx * Math.sin(STEER); re += Math.cos(p) / Math.sqrt(r); im += Math.sin(p) / Math.sqrt(r); }
      return [re, Math.hypot(re, im)];
    };
    let rows = '';
    for (let j = 0; j < 80; j++) {
      const y = 12.5 - j * 0.16, base = 14 + j * 8.1, K = 62 + j * 0.3;
      const pts = []; for (let i = 0; i <= 240; i++) { const [z, size] = field((i * 5 - 210) / K, y); const e = Math.min(1, size / 5); pts.push([i * 5, (base - Math.max(-1, Math.min(1, z / 5)) * 15 * e).toFixed(1), e]); }
      let bright = '', on = false;
      for (const [x, v, e] of pts) { if (e > 0.5) { bright += `${on ? 'L' : 'M'}${x} ${v}`; on = true; } else on = false; }
      rows += `<path d="M${pts.map(([x, v]) => `${x} ${v}`).join('L')}"/>${bright && `<path d="${bright}" fill="none" stroke="#a9d0f5" stroke-width="2.4"/>`}`;
    }
    save(POST, 'cover', svg(1200, 630, `<rect width="1200" height="630" fill="${DARK}"/><g fill="${DARK}" stroke="#36506c" stroke-width="1.2" stroke-linejoin="round">${rows}</g>${ship(985, 400, 0.95, '#fff', '#aeb9c5')}`));
  }

  // Phaser as a flow: plasma, crystal, strip, beam.
  {
    let cells = ''; for (let i = 0; i < 9; i++) cells += `<rect x="${402}" y="${92 + i * 28}" width="36" height="22" rx="4" fill="${i === 4 ? DEEP : PALEBLUE}" stroke="${DEEP}" stroke-width="2"/>`;
    save(POST, 'phaser', paper(720, 420, `<rect x="30" y="182" width="130" height="66" rx="33" fill="#fff" stroke="${GREY}" stroke-width="3"/>${text(95, 223, 'Plasma', { size: 22 })}${arrow(162, 215, 212, 215)}<path d="M264 155 306 215 264 275 222 215z" fill="${AMBER}" stroke="${INK}" stroke-width="3"/><path d="M264 155V275M222 215H306" stroke="${INK}" stroke-width="1.5"/>${arrow(310, 215, 384, 215)}<rect x="390" y="78" width="60" height="274" rx="16" fill="#fff" stroke="${INK}" stroke-width="3"/>${cells}<path d="M440 215H690" stroke="${DEEP}" stroke-width="12"/><path d="M440 215H690" stroke="#fff" stroke-width="4"/>${text(95, 50, '1. Power')}${text(264, 50, '2. Crystal')}${text(420, 50, '3. Strip')}${text(590, 50, '4. Beam')}${text(264, 316, 'makes', { size: 21, fill: SOFT })}${text(264, 342, 'nadions', { size: 21, fill: SOFT })}${text(420, 392, 'many small emitters', { size: 21, fill: SOFT })}`));
  }

  // Torpedo cutaway.
  save(POST, 'torpedo', paper(720, 360, `<path d="M70 130H540Q650 138 672 180 650 222 540 230H70Q52 180 70 130z" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M58 152 22 142V218L58 208z" fill="${GREY}"/><rect x="82" y="148" width="86" height="64" rx="8" fill="${PALEBLUE}" stroke="${DEEP}" stroke-width="3"/><rect x="198" y="148" width="140" height="64" rx="32" fill="#fff" stroke="${GREY}" stroke-width="3"/><rect x="362" y="148" width="140" height="64" rx="32" fill="#fff" stroke="${DEEP}" stroke-width="3" stroke-dasharray="8 6"/><circle cx="268" cy="180" r="17" fill="${GREY}"/><circle cx="432" cy="180" r="17" fill="${DEEP}"/><path d="M536 152H580Q626 160 640 180 626 200 580 208H536z" fill="${AMBER}" stroke="${INK}" stroke-width="2"/><g stroke="${INK}" stroke-width="1.5"><path d="M125 142V92M268 218V268M432 142V92M588 212V268"/></g>${text(125, 78, 'Engine')}${text(268, 296, 'Matter')}${text(432, 78, 'Antimatter')}${text(588, 296, 'Guidance')}${text(432, 262, 'held by', { size: 21, fill: SOFT })}${text(432, 288, 'magnets', { size: 21, fill: SOFT })}`));

  // Navy and photon torpedoes at the same scale: 104 pixels to a meter (5.8 m and 2.1 m long).
  save(POST, 'torpedoes', paper(720, 380, `${text(58, 62, 'Navy Mark 48: 5.8 meters', { anchor: 'start' })}<path d="M58 88 30 80V152L58 144z" fill="${SOFT}"/><path d="M110 88H620Q661 92 661 116 661 140 620 144H110L58 128V104z" fill="${GREY}" stroke="${INK}" stroke-width="3"/><path d="M600 89V143M460 88V144M200 88V144" stroke="${INK}" stroke-width="1.5"/>${text(58, 226, 'Photon torpedo: 2.1 meters', { anchor: 'start' })}<path d="M70 252H226Q264 258 276 276 264 294 226 299H70Q58 276 70 252z" fill="${DEEP}" stroke="${INK}" stroke-width="3"/><path d="M90 276H240" stroke="${PALEBLUE}" stroke-width="5"/><path d="M58 340H162M58 332V348M162 332V348" stroke="${INK}" stroke-width="2"/>${text(176, 348, '1 meter', { anchor: 'start', size: 21, fill: SOFT })}`));

  // Phased array as ripples: dropped together, then one after another.
  {
    const panel = (ox, tilt, label, note) => {
      const n = 6, gap = 30, x0 = ox - ((n - 1) * gap) / 2, y0 = 290; let s = '';
      const radius = (i) => 84 + ((n - 1) / 2 - i) * gap * Math.sin(tilt);
      for (let i = 0; i < n; i++) for (const back of [0, 26]) {
        const R = radius(i) - back, x = x0 + i * gap;
        if (R > 8) s += `<path d="M${x - R} ${y0}A${R} ${R} 0 0 1 ${x + R} ${y0}" fill="none" stroke="${GREY}" stroke-width="1.6"${back ? ' opacity=".5"' : ''}/>`;
      }
      const touch = (i) => [x0 + i * gap + radius(i) * Math.sin(tilt), y0 - radius(i) * Math.cos(tilt)];
      const [ax, ay] = touch(0), [bx, by] = touch(n - 1), mx = (ax + bx) / 2, my = (ay + by) / 2;
      s += `<path d="M${ax} ${ay}L${bx} ${by}" stroke="${DEEP}" stroke-width="6" stroke-linecap="round"/>${arrow(mx, my, mx + 96 * Math.sin(tilt), my - 96 * Math.cos(tilt))}`;
      for (let i = 0; i < n; i++) s += `<circle cx="${x0 + i * gap}" cy="${y0}" r="9" fill="${INK}"/>`;
      return s + text(ox, 352, label) + text(ox, 384, note, { size: 21, fill: SOFT });
    };
    save(POST, 'array', paper(720, 420, `${panel(170, 0, 'All together', 'wave goes straight')}${panel(565, 0.5, 'One after another', 'wave goes at an angle')}<path d="M350 50V380" stroke="${GREY}" stroke-width="1.5"/>`));
  }

  // Light lag: why two seconds.
  {
    const row = (y, label, body) => `${text(40, y - 40, label, { anchor: 'start' })}${enemy(76, y + 30)}${body}`;
    const X = 590, S = 0.62;
    save(POST, 'lag', paper(720, 600, `${row(74, '0 seconds: light leaves your ship', `${ship(X, 104, S, INK, SOFT)}${arrow(520, 104, 340, 104, { color: AMBER, dash: '10 7' })}`)}<path d="M40 164H680M40 340H680" stroke="${GREY}" stroke-width="1.5"/>${row(244, '1 second: they see it, and fire', `${ghost(X, 274, S)}${ship(X, 316, S, INK, SOFT)}${arrow(124, 274, 330, 274, { width: 7 })}`)}${row(424, '2 seconds: the beam arrives', `<path d="M124 454H700" stroke="${DEEP}" stroke-width="7"/>${ghost(X, 454, S)}${ship(X, 540, S, INK, SOFT)}${arrow(X - 88, 466, X - 88, 536, { color: INK, width: 3 })}${text(X - 104, 510, 'one ship length', { anchor: 'end', size: 22 })}`)}`));
  }

  // Turning circles: same turning force, twice the speed, four times the radius.
  {
    const r = 62, R = 4 * r, x = 250, y = 400;
    save(POST, 'turn', paper(720, 470, `<path d="M60 ${y}H${x}" stroke="${GREY}" stroke-width="3" stroke-dasharray="8 8"/><path d="M${x} ${y}A${R} ${R} 0 0 0 ${x + R} ${y - R}" fill="none" stroke="${AMBER}" stroke-width="6"/><path d="M${x + R - 14} ${y - R + 4}l14-26 14 26z" fill="${AMBER}"/><path d="M${x} ${y}A${r} ${r} 0 1 0 ${x - r} ${y - r}" fill="none" stroke="${DEEP}" stroke-width="6"/><g transform="translate(${x - r} ${y - r}) rotate(90)">${ship(0, 0, 0.42, INK, SOFT)}</g><circle cx="${x + R * Math.sin(0.95)}" cy="${y - R + R * Math.cos(0.95)}" r="13" fill="${AMBER}" stroke="${INK}" stroke-width="2"/>${text(x, y - 2 * r - 50, 'Your ship')}${text(x, y - 2 * r - 22, 'tight turn', { size: 21, fill: SOFT })}${text(x + R + 24, y - R - 50, 'Torpedo')}${text(x + R + 84, y - 104, 'twice as fast,', { anchor: 'middle', size: 21, fill: SOFT })}${text(x + R + 84, y - 78, 'wide turn', { size: 21, fill: SOFT })}`));
  }

  // The Picard Maneuver as the enemy sees it.
  {
    const row = (y, label, body) => `${text(40, y - 42, label, { anchor: 'start' })}${enemy(76, y + 24)}${body}`;
    save(POST, 'twoplaces', paper(720, 560, `${row(76, 'Before', ship(600, 100, -0.6, INK, SOFT))}<path d="M40 154H680M40 340H680" stroke="${GREY}" stroke-width="1.5"/>${row(240, 'The jump: two Stargazers', `${ship(210, 264, -0.6, INK, SOFT)}${ghost(600, 264, -0.6)}${arrow(520, 264, 300, 264, { color: AMBER, dash: '10 7' })}${text(210, 322, 'really here', { size: 22 })}${text(600, 322, 'old light', { size: 22, fill: DEEP })}`)}${row(420, 'One second later', `${ship(210, 444, -0.6, INK, SOFT)}${text(210, 502, 'phasers, torpedoes', { size: 22 })}`)}`));
  }
}
