// Draws the posts' figures. Run with: node scripts/art.mjs
import { writeFileSync } from 'node:fs';

const PAPER = '#f3f4f5', INK = '#14171b', DEEP = '#1f5fa8', GREY = '#9aa3ad';
const svg = (w, h, s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${s}</svg>\n`;
const text = (x, y, t, { anchor = 'middle', size = 24, fill = INK } = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Inter,Helvetica,Arial,sans-serif" font-weight="500" font-size="${size}" fill="${fill}">${t}</text>`;
const save = (post, name, s) => writeFileSync(`src/content/posts/${post}/${name}.svg`, s);
const ship = (x, y, s, fill, shade) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-70-5-92-30h26L-8-12zM-70 5l-22 25h26L-8 12z" fill="${shade}"/><path d="M-78-9C-30-15 40-14 104 0 40 14-30 15-78 9z" fill="${fill}"/><path d="M-78 2 104 0C40 14-30 15-78 9z" fill="${shade}"/></g>`;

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

// Star Trek shields post.
{
  const POST = 'star-trek-shields', SOFT = '#5c6570', AMBER = '#e0a25c', PALEBLUE = '#cfe0f2';
  const paper = (w, h, s) => svg(w, h, `<rect width="${w}" height="${h}" fill="${PAPER}"/>${s}`);
  const note = (x, y, t, o = {}) => text(x, y, t, { size: 21, fill: SOFT, ...o });
  const head = (x, y, deg, color, s = 1) => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg.toFixed(1)}) scale(${s})" d="M-20-11 0 0-20 11z" fill="${color}"/>`;
  const line = (x1, y1, x2, y2, color, w = 4) => `<path d="M${x1} ${y1}L${x2 - (18 * (x2 - x1)) / Math.hypot(x2 - x1, y2 - y1)} ${y2 - (18 * (y2 - y1)) / Math.hypot(x2 - x1, y2 - y1)}" stroke="${color}" stroke-width="${w}"/>${head(x2, y2, (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI, color)}`;
  const rule = (y) => `<path d="M40 ${y}H680" stroke="${GREY}" stroke-width="1.5"/>`;
  // Streamlines of a flow around a circle, coming from the left. Returns points from x = -6 to xEnd, in radii.
  const flow = (y0, xEnd) => {
    let x = -6, y = y0; const pts = [[x, y]];
    while (x < xEnd && pts.length < 4000) {
      const r2 = x * x + y * y, r4 = r2 * r2, u = 1 - (x * x - y * y) / r4, v = (-2 * x * y) / r4, s = Math.hypot(u, v) || 1;
      x += (0.02 * u) / s; y += (0.02 * v) / s; pts.push([x, y]);
    }
    return pts;
  };
  const stream = (pts, cx, cy, R, color, w, arrow = true) => {
    const q = pts.map(([x, y]) => [cx + x * R, cy + y * R]).filter(([x]) => x > 36), [a, b] = [q.at(-8), q.at(-1)];
    return `<path d="M${q.slice(0, -6).filter((_, i) => i % 6 === 0).map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="${color}" stroke-width="${w}"/>${arrow ? head(b[0], b[1], (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI, color, 0.8) : ''}`;
  };
  const bubble = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="${PALEBLUE}" stroke-width="16"/><circle cx="${cx}" cy="${cy}" r="${r + 8}" fill="none" stroke="${DEEP}" stroke-width="3"/>`;
  const burst = (x, y, r) => { let d = ''; for (let i = 0; i < 20; i++) { const a = (i * Math.PI) / 10, q = i % 2 ? r * 0.5 : r; d += `${i ? 'L' : 'M'}${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; } return `<path d="${d}z" fill="${AMBER}" stroke="${INK}" stroke-width="2"/>`; };

  // One shield, two kinds of trouble.
  {
    const cx = 440, R = 104;
    // Each streamline lets go of the shield at a different place, so the beam fans out.
    const beam = [-0.16, -0.1, -0.04, 0.04, 0.1, 0.16].map((y) => {
      const pts = flow(y, { 0.16: -0.62, 0.1: -0.36, 0.04: -0.08 }[Math.abs(y)]), [a, b] = [pts.at(-9), pts.at(-1)], s = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let k = 1; k < 200 && Math.abs(b[1] + (k * 0.02 * (b[1] - a[1])) / s) < 1.5 && b[0] + k * 0.02 < 2.2; k++) pts.push([b[0] + (k * 0.02 * (b[0] - a[0])) / s, b[1] + (k * 0.02 * (b[1] - a[1])) / s]);
      return stream(pts, cx, 190, R, AMBER, 4);
    }).join('');
    const casing = (x, y, deg) => `<g transform="translate(${x} ${y}) rotate(${deg})"><path d="M-34-12H16Q34-8 38 0 34 8 16 12H-34z" fill="${DEEP}" stroke="${INK}" stroke-width="2"/></g>`;
    const path = `<path d="M130 480H232Q298 480 322 410L334 372" fill="none" stroke="${DEEP}" stroke-width="4" stroke-dasharray="10 7"/>`;
    save(POST, 'deflect', paper(720, 660, `${text(40, 46, 'A beam', { anchor: 'start' })}${beam}${bubble(cx, 190, R - 14)}${ship(cx - 4, 190, 0.62, INK, SOFT)}${note(40, 250, 'bent and spread out', { anchor: 'start' })}${rule(364)}<g transform="translate(0 34)">${text(40, 376, 'A torpedo', { anchor: 'start' })}${path}${bubble(cx, 500, R - 14)}${ship(cx - 4, 500, 0.62, INK, SOFT)}${casing(92, 480, 0)}${casing(262, 472, -22)}${burst(342, 372, 30)}${note(386, 380, 'bursts outside', { anchor: 'start' })}${note(40, 540, 'shoved aside', { anchor: 'start' })}</g>`));
  }

  // Force field or shield.
  {
    let air = ''; for (let i = 0; i < 26; i++) { const x = 58 + ((i * 47) % 92), y = 122 + ((i * 83) % 206); air += `<circle cx="${x}" cy="${y}" r="5" fill="${DEEP}"/>`; }
    const cx = 540, cy = 224, r = 84; let out = '';
    for (const a of [-150, -90, -30, 30, 90, 150]) {
      const t = (a * Math.PI) / 180, ux = Math.cos(t), uy = Math.sin(t), x = cx + ux * (r + 16), y = cy + uy * (r + 16), px = -uy, py = ux;
      const A = [x + ux * 46 - px * 30, y + uy * 46 - py * 30], B = [x + ux * 46 + px * 30, y + uy * 46 + py * 30];
      out += `<path d="M${A.map((n) => n.toFixed(1)).join(' ')}L${x.toFixed(1)} ${y.toFixed(1)}L${(B[0] - ux * 9 - px * 6).toFixed(1)} ${(B[1] - uy * 9 - py * 6).toFixed(1)}" fill="none" stroke="${AMBER}" stroke-width="4" stroke-linejoin="round"/>${head(B[0], B[1], (Math.atan2(B[1] - y, B[0] - x) * 180) / Math.PI, AMBER, 0.8)}`;
    }
    save(POST, 'field-or-shield', paper(720, 430, `${text(178, 50, 'Force field')}${text(540, 50, 'Shield')}<path d="M350 30V400" stroke="${GREY}" stroke-width="1.5"/><path d="M40 92H178M40 356H178" stroke="${INK}" stroke-width="5"/>${air}<rect x="170" y="108" width="16" height="232" fill="${PALEBLUE}" stroke="${DEEP}" stroke-width="3"/><rect x="158" y="84" width="40" height="24" rx="5" fill="${INK}"/><rect x="158" y="340" width="40" height="24" rx="5" fill="${INK}"/>${note(104, 402, 'air')}${note(256, 402, 'space')}${note(212, 102, 'emitter', { anchor: 'start' })}${out}${bubble(cx, cy, r - 8)}${ship(cx - 3, cy, 0.5, INK, SOFT)}${note(540, 402, 'attacks turned away')}`));
  }

  // Frequency: pulses out of step, then in step.
  {
    const P = 96, X0 = 132, bar = 56;
    const row = (y, label, shift, color, end) => {
      let s = text(40, y - 26, label, { anchor: 'start' }) + note(40, y + 36, 'shield', { anchor: 'start' }) + note(40, y + 112, 'beam', { anchor: 'start' });
      for (let i = 0; i < 6; i++) {
        const x = X0 + i * P, b = x + bar + 6 + shift, w = P - bar - 12;
        s += `<rect x="${x}" y="${y}" width="${bar}" height="58" rx="4" fill="${DEEP}"/>`;
        s += `<rect x="${b}" y="${y + 98}" width="${w}" height="16" rx="8" fill="${color}" stroke="${INK}" stroke-width="1.5"/>`;
        s += shift ? `<path d="M${b + w / 2} ${y + 92}V${y + 72}" stroke="${INK}" stroke-width="3"/><path d="M${b + w / 2 - 12} ${y + 68}h24" stroke="${INK}" stroke-width="5"/>` : line(b + w / 2, y + 92, b + w / 2, y - 12, AMBER, 4);
      }
      return s + note(700, y + 148, end, { anchor: 'end' });
    };
    save(POST, 'frequency', paper(720, 480, `${row(74, 'Out of step', -42, '#fff', 'every pulse is blocked')}${rule(242)}${row(304, 'In step', 0, AMBER, 'every pulse gets through')}`));
  }

  // Harmonics 1, 3 and 5 add up to something close to a gate.
  {
    const wave = (y, A, f, color, w) => { let d = ''; for (let k = 0; k <= 480; k++) d += `${k ? 'L' : 'M'}${190 + k} ${(y - A * f((k / 480) * 4 * Math.PI)).toFixed(1)}`; return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`; };
    const h = (n) => (t) => Math.sin(n * t) / n, sum = (t) => h(1)(t) + h(3)(t) + h(5)(t);
    save(POST, 'harmonics', paper(720, 500, `${text(40, 82, 'Main beat', { anchor: 'start' })}${wave(76, 38, h(1), GREY, 4)}${text(40, 160, '3 × as fast', { anchor: 'start' })}${wave(154, 38, h(3), GREY, 4)}${text(40, 226, '5 × as fast', { anchor: 'start' })}${wave(220, 38, h(5), GREY, 4)}${rule(262)}${text(40, 382, 'Together', { anchor: 'start' })}<path d="M190 376H670" stroke="${GREY}" stroke-width="1.5" stroke-dasharray="6 6"/>${wave(376, 66, sum, DEEP, 6)}${note(250, 300, 'closed')}${note(490, 300, 'closed')}${note(370, 468, 'open')}${note(610, 468, 'open')}`));
  }

  // The solar wind flowing around Earth's magnetic field.
  {
    const cx = 330, cy = 236, R = 120;
    const lines = [-1.3, -0.95, -0.6, -0.3, -0.08, 0.08, 0.3, 0.6, 0.95, 1.3].map((y) => stream(flow(y, 2.9), cx, cy, R, AMBER, 4)).join('');
    let inner = ''; for (const s of [0.5, 0.72, 0.94]) for (const m of [-1, 1]) { let d = ''; for (let k = 0; k <= 60; k++) { const t = (k / 60) * Math.PI, r = R * s * Math.sin(t) ** 2; d += `${k ? 'L' : 'M'}${(cx + m * r * Math.sin(t)).toFixed(1)} ${(cy - r * Math.cos(t)).toFixed(1)}`; } inner += `<path d="${d}" fill="none" stroke="${DEEP}" stroke-width="2"/>`; }
    save(POST, 'magnetosphere', paper(720, 520, `${lines}<circle cx="${cx}" cy="${cy}" r="${R - 4}" fill="#fff" stroke="${DEEP}" stroke-width="3"/>${inner}<circle cx="${cx}" cy="${cy}" r="22" fill="${DEEP}"/>${text(40, 494, 'Solar wind', { anchor: 'start' })}${text(cx, 494, 'Magnetic shield', { anchor: 'middle', fill: DEEP })}`));
  }

  // Wall areas on a scale where each line is a thousand times the last.
  {
    const x = (a) => 40 + (Math.log10(a) / 15) * 620; let s = '';
    for (const [k, l] of [[0, '1'], [3, '1 thousand'], [6, '1 million'], [9, '1 billion'], [12, '1 trillion']]) s += `<path d="M${x(10 ** k)} 30V404" stroke="${GREY}" stroke-width="1.5"/>${text(x(10 ** k), 434, l, { size: 20, fill: SOFT, anchor: k ? 'middle' : 'start' })}`;
    [['Brig doorway', 5, GREY], ['Picard\u2019s Enterprise', 7e5, DEEP], ['Deep Space Nine', 8e6, DEEP], ['A planet like Earth', 5.3e14, AMBER]].forEach(([l, a, c], i) => { const y = 72 + i * 88; s += `<rect x="40" y="${y}" width="${(x(a) - 40).toFixed(1)}" height="34" fill="${c}"/><rect x="38" y="${y - 32}" width="${l.length * 12.6}" height="28" fill="${PAPER}"/>${text(40, y - 10, l, { anchor: 'start' })}`; });
    save(POST, 'sizes', paper(720, 490, `${s}${note(360, 472, 'square meters of wall')}`));
  }
}
