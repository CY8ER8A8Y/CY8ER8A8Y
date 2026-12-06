// @ts-nocheck
/**
 * The energy map: an isometric neighbourhood whose energy system can be
 * taken apart in layers, with live power and data flows and a simulated
 * controller.
 *
 * Framework-free and drawn in plain SVG: `mountEnergyMap(root)` builds the
 * scene inside the elements with `em-…` ids in `root` and returns a handle.
 * Ported from a standalone prototype; the code is kept close to that
 * version, hence no type annotations.
 */

/* interface colours, matched to the site */
const FLOW = '#2446a6', FLOW_D = '#1d3587', FLOW_U = '#c3cff0', CABLE = '#9fb0dc';
const MK = '#2446a6', MKW = '#dfe6f8', INK = '#121a3a', INK2 = '#4a5170';
const WARN = '#d9682f', WARN_W = '#f6e0d2', WARN_T = '#b4441f';

export function mountEnergyMap(root) {
/* ---------- geo: projection, shading, solids ---------- */
const D = Math.PI / 180;
const V = { az: 45 * D, el: 30 * D, cx: 114, cy: 70 };
let CA, SA, CE, SE, VD;
function setView(az, el, cx, cy) {
  V.az = az; V.el = el; if (cx != null) { V.cx = cx; V.cy = cy; }
  CA = Math.cos(az); SA = Math.sin(az); CE = Math.cos(el); SE = Math.sin(el);
  VD = [SA * CE, CA * CE, SE];
}
setView(V.az, V.el);
const P = (x, y, z) => { const dx = x - V.cx, dy = y - V.cy, v = dx * SA + dy * CA; return [dx * CA - dy * SA, v * SE - z * CE, v]; };
const r2 = n => Math.round(n * 100) / 100;
function dP(a) { let s = ''; for (let i = 0; i < a.length; i++) { const p = P(a[i][0], a[i][1], a[i][2]); s += (i ? 'L' : 'M') + r2(p[0]) + ' ' + r2(p[1]); } return s; }

const DARK = [28, 42, 36];
const hx = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mixc = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const toHex = c => '#' + c.map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
const LIGHT = (() => { const l = [-0.35, 0.45, 0.82], n = Math.hypot(...l); return l.map(v => v / n); })();
const TC = {};
function tone(hex, n) {
  const d = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
  const f = Math.min(1, Math.max(0, 0.70 + 0.30 * (d + 0.4) / 1.22));
  const k = hex + Math.round(f * 60);
  if (!TC[k]) { const fill = mixc(hx(hex), DARK, (1 - f) * 0.95); TC[k] = [toHex(fill), toHex(mixc(fill, DARK, 0.3))]; }
  return TC[k];
}
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
function newell(p) { let x = 0, y = 0, z = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; x += (a[1] - b[1]) * (a[2] + b[2]); y += (a[2] - b[2]) * (a[0] + b[0]); z += (a[0] - b[0]) * (a[1] + b[1]); } return unit([x, y, z]); }
const cen = p => { const c = [0, 0, 0]; p.forEach(q => { c[0] += q[0]; c[1] += q[1]; c[2] += q[2]; }); return c.map(v => v / p.length); };
const vis = n => dot(n, VD) > 0.002;

/* a filled planar polygon, culled when it faces away; c = a point inside the solid */
function face(pts, col, c, o) {
  let n = newell(pts);
  if (c) { const m = cen(pts); if ((m[0] - c[0]) * n[0] + (m[1] - c[1]) * n[1] + (m[2] - c[2]) * n[2] < 0) n = n.map(v => -v); }
  if (!vis(n)) return '';
  return facen(pts, col, n, o);
}
function facen(pts, col, n, o) {
  const t = tone(col, n);
  return `<path d="${dP(pts)}Z" fill="${o && o.fill || t[0]}" stroke="${o && o.stroke || t[1]}" stroke-width="${o && o.sw != null ? o.sw : 0.12}"${o && o.cls ? ` class="${o.cls}"` : ''}/>`;
}
/* two-sided (thin panels): back side gets its own colour */
function face2(pts, front, back, up, o) {
  let n = newell(pts); if (up && n[2] < 0) n = n.map(v => -v);
  if (vis(n)) return facen(pts, front, n, o);
  return facen(pts, back, n.map(v => -v), o);
}
function box(x0, y0, z0, x1, y1, z1, col, o) {
  const c = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], top = o && o.top || col;
  return face([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], col, c, o) +
    face([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], col, c, o) +
    face([[x1, y1, z0], [x0, y1, z0], [x0, y1, z1], [x1, y1, z1]], col, c, o) +
    face([[x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1]], col, c, o) +
    face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], top, c, o);
}
/* a plane frame on a face: at(a,b,d) -> world point, d = offset along outward normal */
function plane(o, u, v, flipUp) {
  let n = unit(cross(u, v)); if (flipUp && n[2] < 0) n = n.map(x => -x);
  return { n, vis: vis(n), at: (a, b, d = 0) => [o[0] + u[0] * a + v[0] * b + n[0] * d, o[1] + u[1] * a + v[1] * b + n[1] * d, o[2] + u[2] * a + v[2] * b + n[2] * d] };
}
/* the four vertical faces of a footprint, each with its length */
function sides(x0, y0, x1, y1, z = 0) {
  return [
    { pl: plane([x0, y0, z], [1, 0, 0], [0, 0, 1]), len: x1 - x0 },
    { pl: plane([x1, y0, z], [0, 1, 0], [0, 0, 1]), len: y1 - y0 },
    { pl: plane([x1, y1, z], [-1, 0, 0], [0, 0, 1]), len: x1 - x0 },
    { pl: plane([x0, y1, z], [0, -1, 0], [0, 0, 1]), len: y1 - y0 }];
}
function prect(pl, a0, b0, a1, b1, col, d = 0.04, o) {
  if (!pl.vis) return '';
  return facen([pl.at(a0, b0, d), pl.at(a1, b0, d), pl.at(a1, b1, d), pl.at(a0, b1, d)], col, pl.n, o);
}
function pline(pl, a0, b0, a1, b1, col, w = 0.08, d = 0.05) {
  if (!pl.vis) return '';
  return `<path d="${dP([pl.at(a0, b0, d), pl.at(a1, b1, d)])}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
}
function pcircle(pl, a, b, r, col, o, d = 0.05, n = 22) {
  if (!pl.vis) return '';
  const pts = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; pts.push(pl.at(a + Math.cos(t) * r, b + Math.sin(t) * r, d)); }
  return facen(pts, col, pl.n, o);
}
function seg(pts, col, w = 0.1, extra = '') { return `<path d="${dP(pts)}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"${extra}/>`; }
function dotAt(x, y, z, r, col, extra = '') { const p = P(x, y, z); return `<circle cx="${r2(p[0])}" cy="${r2(p[1])}" r="${r}" fill="${col}"${extra}/>`; }

/* smooth vertical cylinder: one horizontal gradient sampled from true facing */
let GR = new Map(), GP = '';
function cylGrad(col) {
  const id = GP + 'cg' + col.slice(1);
  if (!GR.has(id)) {
    let st = '';
    for (let i = 0; i <= 10; i++) {
      const s = -0.985 + 1.97 * i / 10, c = Math.sqrt(1 - s * s);
      st += `<stop offset="${r2((s + 1) / 2)}" stop-color="${tone(col, [s * CA + c * SA, -s * SA + c * CA, 0])[0]}"/>`;
    }
    GR.set(id, `<linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0">${st}</linearGradient>`);
  }
  return id;
}
function vcyl(x, y, z0, z1, r0, r1, col, o) {
  const B = P(x, y, z0), T = P(x, y, z1), id = cylGrad(col), sk = tone(col, [0, 0, 1]);
  let s = `<path d="M${r2(B[0] - r0)} ${r2(B[1])}A${r0} ${r2(r0 * SE)} 0 0 0 ${r2(B[0] + r0)} ${r2(B[1])}L${r2(T[0] + r1)} ${r2(T[1])}L${r2(T[0] - r1)} ${r2(T[1])}Z" fill="url(#${id})" stroke="${sk[1]}" stroke-width="${o && o.sw || 0.1}"/>`;
  if (!(o && o.noTop)) s += `<ellipse cx="${r2(T[0])}" cy="${r2(T[1])}" rx="${r1}" ry="${r2(r1 * SE)}" fill="${o && o.top || sk[0]}" stroke="${sk[1]}" stroke-width="${o && o.sw || 0.1}"/>`;
  return s;
}
function hdisc(x, y, z, r, col, o) { const p = P(x, y, z); return `<ellipse cx="${r2(p[0])}" cy="${r2(p[1])}" rx="${r}" ry="${r2(r * SE)}" fill="${col}"${o && o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 0.08}"` : ''}/>`; }
let SPH = new Set();
function sphere(x, y, z, r, col) { const id = GP + 'sp' + col.slice(1); SPH.add(col); const p = P(x, y, z); return `<circle cx="${r2(p[0])}" cy="${r2(p[1])}" r="${r}" fill="url(#${id})" stroke="${tone(col, [0, 0, 1])[1]}" stroke-width=".08"/>`; }
function defsNow() {
  let s = ''; GR.forEach(v => s += v);
  SPH.forEach(c => { const a = toHex(mixc(hx(c), [255, 255, 255], 0.35)), b = c, d = toHex(mixc(hx(c), DARK, 0.32)); s += `<radialGradient id="${GP}sp${c.slice(1)}" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${d}"/></radialGradient>`; });
  return s;
}

/* ---------- depth ordering: separating axes on footprints, then Kahn ---------- */
function sbox(it, lift) {
  const f = it.fp, z0 = it.z[0] + lift, z1 = it.z[1] + lift; let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (const x of [f[0], f[2]]) for (const y of [f[1], f[3]]) for (const z of [z0, z1]) { const p = P(x, y, z); if (p[0] < a) a = p[0]; if (p[0] > c) c = p[0]; if (p[1] < b) b = p[1]; if (p[1] > d) d = p[1]; }
  return [a - (it.pad || 0), b - (it.pad || 0), c + (it.pad || 0), d + (it.pad || 0)];
}
function order(a, b) {
  const A = a.fp, B = b.fp, e = 0.001; let rx = 0, ry = 0;
  if (Math.abs(SA) > 1e-4) { if (A[2] <= B[0] + e) rx = SA > 0 ? -1 : 1; else if (B[2] <= A[0] + e) rx = SA > 0 ? 1 : -1; }
  if (Math.abs(CA) > 1e-4) { if (A[3] <= B[1] + e) ry = CA > 0 ? -1 : 1; else if (B[3] <= A[1] + e) ry = CA > 0 ? 1 : -1; }
  if (rx && ry && rx !== ry) return 0;
  if (rx) return rx; if (ry) return ry;
  if (a.z[1] <= b.z[0] + e) return -1; if (b.z[1] <= a.z[0] + e) return 1;
  return 0;
}
function depthOf(it) { return P((it.fp[0] + it.fp[2]) / 2, (it.fp[1] + it.fp[3]) / 2, 0)[2]; }
function sortItems(list) {
  const n = list.length, bb = list.map(it => sbox(it, 0)), out = [], indeg = new Array(n).fill(0), adj = list.map(() => []), dep = list.map(depthOf), done = new Array(n).fill(false);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const p = bb[i], q = bb[j]; if (p[0] >= q[2] || q[0] >= p[2] || p[1] >= q[3] || q[1] >= p[3]) continue;
    const r = order(list[i], list[j]); if (r < 0) { adj[i].push(j); indeg[j]++; } else if (r > 0) { adj[j].push(i); indeg[i]++; }
  }
  for (let k = 0; k < n; k++) {
    let best = -1;
    for (let i = 0; i < n; i++) if (!done[i] && indeg[i] === 0 && (best < 0 || dep[i] < dep[best])) best = i;
    if (best < 0) for (let i = 0; i < n; i++) if (!done[i] && (best < 0 || dep[i] < dep[best])) best = i; // cycle: farthest first
    done[best] = true; out.push(list[best]); adj[best].forEach(j => indeg[j]--);
  }
  return out;
}
/* ---------- scene: the neighbourhood model, built once in world units (1 = 1 m) ---------- */
const C = { wall: '#F3F4F2', white: '#F7F8F6', grey: '#E3E5E8', mid: '#C5CAD0', steel: '#9AA1AA', green: '#2446a6', roof: '#5f6670', facade: '#D3CEC5', dgreen: '#1d3587', lgreen: '#c3cff0', mint: '#EEF0EC', char: '#121a3a', orange: '#E0873F', porange: '#F6E3D2', panel: '#2B3444', glass: '#D3DCE2', gdark: '#56606B', road: '#DDE0E3', lawn: '#E3EADF', pad: '#E7E9EB' };
const LAYERS = [
  { k: 'use', n: 'Verbruik', num: 4, d: 'Gebouwen, laadpalen, auto’s en warmtepompen' },
  { k: 'dist', n: 'Verdeling', num: 2, d: 'Verdeelkasten, kabels en de netaansluiting' },
  { k: 'store', n: 'Opslag', num: 3, d: 'Modulaire batterijcontainers' },
  { k: 'gen', n: 'Opwek', num: 1, d: 'Zonnepanelen en windturbines' },
  { k: 'brain', n: 'Sturing', num: 5, d: 'Besturingskast en energiemanagementsysteem' }];
const LI = {}; LAYERS.forEach((l, i) => LI[l.k] = i);
const LGAP = 36;
const ITEMS = [];
function add(o) { o.i = ITEMS.length; o.kids = []; if (o.parent) o.parent.kids.push(o); ITEMS.push(o); return o; }

/* --- small shared parts --- */
function win(pl, a0, a1, b0 = 1.6, b1 = 3.1) {
  return prect(pl, a0, b0, a1, b1, C.gdark, .03, { sw: .06 }) + prect(pl, a0 + .13, b0 + .13, a1 - .13, b1 - .13, C.glass, .05, { sw: .04 }) + pline(pl, (a0 + a1) / 2, b0 + .13, (a0 + a1) / 2, b1 - .13, '#9fb1aa', .06, .07);
}
function pvArr(pl, a0, a1, b0, b1, cols, rows) {
  if (!pl.vis) return '';
  let s = prect(pl, a0, b0, a1, b1, C.panel, .12, { stroke: '#cdd6d2', sw: .1 });
  for (let i = 1; i < cols; i++) { const a = a0 + (a1 - a0) * i / cols; s += pline(pl, a, b0, a, b1, '#8da19b', .07, .14); }
  for (let j = 1; j < rows; j++) { const b = b0 + (b1 - b0) * j / rows; s += pline(pl, a0, b, a1, b, '#8da19b', .07, .14); }
  return s;
}
function hull(bot, top, col, topCol, o) { // convex frustum from two rings of 4
  const c = cen(bot.concat(top)); let s = '';
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; s += face([bot[i], bot[j], top[j], top[i]], col, c, o); }
  return s + face(top, topCol || col, c, o);
}

/* --- houses --- */
const HOUSES = [];
function house(x0, y0, k) {
  const x1 = x0 + 12, y1 = y0 + 9, h = 5.5, ym = y0 + 4.5, rise = 3.2, oy = .7, ox = .45, ze = h - oy * rise / 4.5, zr = h + rise;
  const rc = [(x0 + x1) / 2, ym, h - .5];
  const b = add({
    cat: 'gebouw', layer: 'use', fp: [x0 - ox, y0 - oy, x1 + ox, y1 + oy], z: [0, zr], draw: () => {
      let s = box(x0, y0, 0, x1, y1, h, C.wall);
      s += face([[x0, y0, h], [x0, y1, h], [x0, ym, zr]], C.wall, [x0 + 1, ym, h]);
      s += face([[x1, y0, h], [x1, y1, h], [x1, ym, zr]], C.wall, [x1 - 1, ym, h]);
      sides(x0, y0, x1, y1).forEach((f, i) => {
        if (!f.pl.vis) return; const L = f.len;
        s += pline(f.pl, 0, .4, L, .4, '#cfd6d2', .08);
        if (i % 2 === 0) { s += win(f.pl, 1.5, 3.3) + win(f.pl, L - 3.3, L - 1.5); s += (i === 2 ? prect(f.pl, 5.3, .4, 6.7, 2.5, C.facade, .04, { sw: .05 }) + dotAt(...f.pl.at(6.45, 1.4, .08), .06, '#e8efe9') : win(f.pl, 5.1, 6.9)); }
        else s += win(f.pl, 3.6, 5.4) + win(f.pl, 3.9, 5.1, 6.0, 7.0);
      });
      s += face([[x0 - ox, y1 + oy, ze - .32], [x1 + ox, y1 + oy, ze - .32], [x1 + ox, y1 + oy, ze], [x0 - ox, y1 + oy, ze]], C.white, rc);
      s += face([[x0 - ox, y0 - oy, ze - .32], [x1 + ox, y0 - oy, ze - .32], [x1 + ox, y0 - oy, ze], [x0 - ox, y0 - oy, ze]], C.white, rc);
      s += face([[x0 - ox, y0 - oy, ze], [x1 + ox, y0 - oy, ze], [x1 + ox, ym, zr], [x0 - ox, ym, zr]], C.roof, rc);
      s += face([[x0 - ox, y1 + oy, ze], [x1 + ox, y1 + oy, ze], [x1 + ox, ym, zr], [x0 - ox, ym, zr]], C.roof, rc);
      s += seg([[x0 - ox, ym, zr + .03], [x1 + ox, ym, zr + .03]], '#4a515b', .16);
      // chimney flue on the far slope
      return s;
    }
  });
  const both = k % 2 === 0, L = Math.hypot(4.5 + oy, zr - ze);
  add({
    cat: 'pv', layer: 'gen', parent: b, fp: b.fp, z: [ze, zr + .3], draw: () => {
      let s = pvArr(plane([x0 - ox, y1 + oy, ze], [1, 0, 0], unit([0, -(4.5 + oy), zr - ze]), true), 1.4, 12 + 2 * ox - 1.4, .75, L - .6, 5, 2);
      if (both) s += pvArr(plane([x0 - ox, y0 - oy, ze], [1, 0, 0], unit([0, 4.5 + oy, zr - ze]), true), 1.4, 12 + 2 * ox - 1.4, .75, L - .6, 5, 2);
      return s;
    }
  });
  // heat pump beside the east gable
  const hx0 = x1 + .7, hy0 = y0 + 5.4, hx1 = hx0 + 1.8, hy1 = hy0 + .9;
  add({ cat: 'warmtepomp', layer: 'use', fp: [hx0, hy0, hx1, hy1], z: [0, 1.4], draw: () => hpSmall(hx0, hy0, hx1, hy1) });
  HOUSES.push({ x0, y0, x1, y1, h, zr, xc: (x0 + x1) / 2, ym, hp: [hx0 + .9, hy0 + .45], item: b });
}
function hpSmall(x0, y0, x1, y1) {
  let s = box(x0 + .12, y0 + .12, 0, x0 + .34, y1 - .12, .14, C.steel) + box(x1 - .34, y0 + .12, 0, x1 - .12, y1 - .12, .14, C.steel);
  s += box(x0, y0, .14, x1, y1, 1.4, C.white);
  sides(x0, y0, x1, y1, .14).forEach((f, i) => {
    if (!f.pl.vis) return;
    if (i === 2) { s += pcircle(f.pl, .62, .62, .44, C.gdark, { sw: .04 }, .03, 20) + pcircle(f.pl, .62, .62, .16, C.mid, { sw: .03 }, .05, 12) + pline(f.pl, .2, .62, 1.04, .62, '#8a9792', .04, .06) + pline(f.pl, .62, .2, .62, 1.04, '#8a9792', .04, .06); for (let k = 0; k < 4; k++) s += pline(f.pl, 1.2, .3 + k * .22, 1.62, .3 + k * .22, '#b5beb9', .05); }
    if (i === 0) s += prect(f.pl, .3, .3, 1.5, 1.0, '#e8ecea', .03, { sw: .04 });
  });
  return s;
}

/* --- utility buildings --- */
function bldg(o) {
  const { x0, y0, x1, y1, h, floors } = o;
  const b = add({
    cat: 'gebouw', layer: 'use', fp: [x0, y0, x1, y1], z: [0, h + 1.4], name: o.name, draw: () => {
      let s = box(x0, y0, 0, x1, y1, h, o.facade, { top: '#E8EDE9' });
      sides(x0, y0, x1, y1).forEach((f, i) => {
        if (!f.pl.vis) return; const L = f.len, fh = h / floors;
        s += prect(f.pl, 0, 0, L, .7, '#c4ccc7', .03, { sw: .04 });
        if (o.hall) {
          s += prect(f.pl, 0, 3.4, L, h - .9, '#E4E8E5', .03, { sw: .05 });
          for (let a = .8; a < L - .4; a += .8) s += pline(f.pl, a, 3.45, a, h - .95, '#cdd4cf', .05, .05);
          s += prect(f.pl, 1, h - 3.2, L - 1, h - 2.2, C.glass, .06, { sw: .05 });
          for (let a = 1 + 2; a < L - 1.1; a += 2) s += pline(f.pl, a, h - 3.2, a, h - 2.2, '#8fa49c', .06, .07);
          if (i === 2) for (let k = 0; k < 3; k++) { const a0 = 5 + k * 9; s += prect(f.pl, a0, .7, a0 + 5, 4.4, '#D9DEDB', .05, { sw: .06 }); for (let b2 = 1.0; b2 < 4.3; b2 += .35) s += pline(f.pl, a0 + .05, b2, a0 + 4.95, b2, '#bcc5c0', .04, .07); s += prect(f.pl, a0 - .3, 4.4, a0 + 5.3, 4.65, C.steel, .1, { sw: .04 }); }
          if (i === 0 || i === 1) s += prect(f.pl, 2, .7, 3.6, 3.0, C.gdark, .05, { sw: .05 });
        } else {
          for (let k = 0; k < floors; k++) {
            const b0 = k * fh + fh * .3, b1 = k * fh + fh * .78;
            s += prect(f.pl, .9, b0, L - .9, b1, C.glass, .04, { sw: .06, stroke: o.mull });
            for (let a = .9 + 2.4; a < L - 1.0; a += 2.4) s += pline(f.pl, a, b0, a, b1, o.mull, .1, .06);
            s += pline(f.pl, .9, (b0 + b1) / 2, L - .9, (b0 + b1) / 2, '#e9f0ec', .04, .07);
          }
          if (i === 2) { const a0 = L / 2 - 2; s += prect(f.pl, a0, .7, a0 + 4, fh * .72, C.gdark, .07, { sw: .05 }) + pline(f.pl, a0 + 2, .7, a0 + 2, fh * .72, '#a8b6b0', .06, .09); }
        }
        s += prect(f.pl, 0, h - .75, L, h - .35, C.lgreen, .04, { sw: .04 });
      });
      s += facen([[x0 + .6, y0 + .6, h + .01], [x1 - .6, y0 + .6, h + .01], [x1 - .6, y1 - .6, h + .01], [x0 + .6, y1 - .6, h + .01]], '#DDE4DF', [0, 0, 1], { sw: .08, stroke: '#c9d1cc' });
      s += box(x0 + 1.6, y0 + 1.6, h, x0 + 5.6, y0 + 4.4, h + 1.3, C.mid, { top: '#d5dbd7' }) + hdisc(x0 + 3.6, y0 + 3, h + 1.32, .9, '#9aa5a0');
      s += box(x0 + 1.6, y0 + 5.4, h, x0 + 3.0, y0 + 6.8, h + .5, C.steel);
      return s;
    }
  });
  const px0 = x0 + 7, py0 = y0 + 1.2, px1 = x1 - 1, py1 = y1 - 1.2;
  add({
    cat: 'pv', layer: 'gen', parent: b, fp: [x0, y0, x1, y1], z: [h, h + 1.3], draw: () => {
      const rows = []; for (let y = py0; y + 1.9 <= py1; y += 2.7) rows.push(y);
      if (CA < 0) rows.reverse();
      let s = '';
      rows.forEach(y => {
        const lo = y + 1.9, zl = h + .35, zh = h + 1.15, pts = [[px0, lo, zl], [px1, lo, zl], [px1, y, zh], [px0, y, zh]];
        for (let x = px0 + .6; x < px1; x += 5) s += seg([[x, y + .1, h], [x, y + .1, zh - .05]], '#9aa5a0', .08);
        s += face2(pts, C.panel, '#CDD3CF', true, { stroke: '#c9d3cf', sw: .08 });
        let n = newell(pts); if (n[2] < 0) n = n.map(v => -v);
        if (vis(n)) {
          for (let x = px0 + 1.05; x < px1 - .2; x += 1.05) s += seg([[x, lo, zl + .02], [x, y, zh + .02]], '#7f948e', .05);
          s += seg([[px0, y + .95, (zl + zh) / 2 + .02], [px1, y + .95, (zl + zh) / 2 + .02]], '#7f948e', .05);
        }
      });
      return s;
    }
  });
  return b;
}

/* --- vehicles and charging --- */
function carSVG(xc, y0, col, dy = 0) {
  y0 += dy; const x0 = xc - .95, x1 = xc + .95, y1 = y0 + 4.5; let s = '';
  for (const yw of [y0 + .75, y1 - 1.35]) { s += box(x0 - .02, yw, 0, x0 + .3, yw + .66, .66, '#2b302e') + box(x1 - .3, yw, 0, x1 + .02, yw + .66, .66, '#2b302e'); }
  s += box(x0, y0 + .1, .3, x1, y1 - .05, .9, col, {});
  s += hull([[x0 + .08, y0 + 1.25, .9], [x1 - .08, y0 + 1.25, .9], [x1 - .08, y1 - .65, .9], [x0 + .08, y1 - .65, .9]], [[x0 + .2, y0 + 1.95, 1.52], [x1 - .2, y0 + 1.95, 1.52], [x1 - .2, y1 - 1.15, 1.52], [x0 + .2, y1 - 1.15, 1.52]], '#46544F', col);
  const f = sides(x0, y0 + .1, x1, y1 - .05, .3);
  s += prect(f[0].pl, .18, .3, .5, .48, '#F8FBF9', .03, { sw: .03 }) + prect(f[0].pl, 1.4, .3, 1.72, .48, '#F8FBF9', .03, { sw: .03 });
  s += prect(f[2].pl, .18, .32, .5, .46, '#e7b6a6', .03, { sw: .03 }) + prect(f[2].pl, 1.4, .32, 1.72, .46, '#e7b6a6', .03, { sw: .03 });
  return s;
}
const CARS = [];
function car(xc, y0, col, opts = {}) {
  const it = add({ cat: 'laden', layer: 'use', fp: [xc - .97, y0, xc + .97, y0 + 4.5], z: [0, 1.6], sub: 'car', draw: () => carSVG(xc, y0, col, it.dy || 0) });
  it.dy = 0; it.xc = xc; it.y0 = y0; Object.assign(it, opts); CARS.push(it); return it;
}
const CHARGERS = [];
function charger(xc, yc, node) {
  const it = add({
    cat: 'laden', layer: 'use', fp: [xc - .55, yc - .42, xc + .55, yc + .42], z: [0, 1.9], draw: () => {
      let s = box(xc - .55, yc - .42, 0, xc + .55, yc + .42, .1, C.mid);
      s += box(xc - .34, yc - .2, .1, xc + .34, yc + .2, 1.72, C.white);
      s += box(xc - .38, yc - .24, 1.72, xc + .38, yc + .24, 1.85, C.green);
      const f = sides(xc - .34, yc - .2, xc + .34, yc + .2, .1);
      s += prect(f[2].pl, .14, 1.0, .54, 1.4, C.char, .03, { sw: .03 }) + prect(f[2].pl, .2, 1.27, .48, 1.34, '#9fb4ee', .05, { sw: 0 }) + pcircle(f[2].pl, .34, .72, .08, C.green, { sw: .02 }, .05, 10);
      s += prect(f[1].pl, .1, .55, .3, 1.15, C.mid, .03, { sw: .03 });
      return s;
    }
  });
  it.xc = xc; it.yc = yc; it.node = node; CHARGERS.push(it); return it;
}

/* --- storage, cabinets, grid --- */
function batterySVG(x0, y0, xp = 0) {
  const x1 = x0 + 13, y1 = y0 + 4.5, h = 4.8; let s = '';
  const hv = () => { let t = box(x1, y0 + .9, .9, x1 + 1.5, y1 - .9, 3.6, C.mid, { top: '#d3d9d5' }); const f = sides(x1, y0 + .9, x1 + 1.5, y1 - .9, .9); if (f[1].pl.vis) t += pcircle(f[1].pl, 1.35, 1.35, .9, C.gdark, { sw: .04 }, .03, 22) + pcircle(f[1].pl, 1.35, 1.35, .3, C.mid, { sw: .03 }, .05, 12); f.forEach((g, i) => { if (i % 2 === 0 && g.pl.vis) for (let k = 0; k < 6; k++) t += pline(g.pl, .2, .4 + k * .35, 1.3, .4 + k * .35, '#aab4af', .05); }); return t; };
  if (SA < 0) s += hv();
  for (const a of [1, 6.1, 11.2]) s += box(x0 + a, y0 - .25, 0, x0 + a + .8, y1 + .25, .35, C.steel);
  s += box(x0, y0, .35, x1, y1, h, C.white, { top: '#EDF1EE' });
  sides(x0, y0, x1, y1, .35).forEach((f, i) => {
    if (!f.pl.vis) return; const L = f.len, H = h - .35;
    s += prect(f.pl, 0, 0, L, .24, '#dfe4e1', .04, { sw: .04 }) + prect(f.pl, 0, H - .24, L, H, '#dfe4e1', .04, { sw: .04 });
    s += prect(f.pl, 0, 0, .24, H, '#dfe4e1', .05, { sw: .04 }) + prect(f.pl, L - .24, 0, L, H, '#dfe4e1', .05, { sw: .04 });
    if (i % 2 === 0) {
      for (let a = .62; a < L - .5; a += .46) s += pline(f.pl, a, .26, a, H - .26, '#d3d9d5', .06, .045);
      s += prect(f.pl, .24, H - 1.0, L - .24, H - .62, C.green, .06, { sw: .03 });
      s += prect(f.pl, 1.0, 1.0, 2.6, 2.0, '#f0f3f1', .07, { sw: .04 }); for (let k = 0; k < 3; k++) s += pline(f.pl, 1.2, 1.3 + k * .25, 2.4 - k * .3, 1.3 + k * .25, '#9aa5a0', .05, .08);
    } else {
      s += pline(f.pl, L / 2, .24, L / 2, H - .24, '#aab4af', .06, .05);
      for (const a of [.8, 1.6, L - 1.6, L - .8]) s += pline(f.pl, a, .3, a, H - .3, '#b8c1bc', .07, .06);
      if (i === 3) s += prect(f.pl, L / 2 - .9, 1.4, L / 2 - .3, 2.0, '#F8FBF9', .07, { sw: .03 });
    }
  });
  for (const [x, y] of [[x0 + .3, y0 + .3], [x1 - .3, y0 + .3], [x1 - .3, y1 - .3], [x0 + .3, y1 - .3]]) s += dotAt(x, y, h + .01, .12, '#c3cbc6');
  if (SA >= 0) s += hv();
  return s;
}
function cabSVG(x0, y0, x1, y1, h, kind, xp = 0) {
  let s = box(x0 - .1, y0 - .1, 0, x1 + .1, y1 + .1, .25, '#8E9994');
  s += box(x0, y0, .25, x1, y1, h, kind === 'bk' ? '#E7EBE8' : C.white, { top: '#eef2ef' });
  s += box(x0 - .1, y0 - .1, h, x1 + .1, y1 + .1, h + .14, '#d6dcd8');
  const W = x1 - x0, H = h - .25, f = sides(x0, y0, x1, y1, .25);
  const fr = f[2].pl;
  if (fr.vis) {
    const doors = W > 3.2 ? 2 : 1, dw = (W - .3) / doors;
    for (let k = 0; k < doors; k++) {
      const a0 = .15 + k * dw, a1 = a0 + dw - .06;
      s += prect(fr, a0, .12, a1, H - .12, kind === 'bk' ? '#EEF1EF' : '#FAFBFA', .04, { sw: .05 });
      s += prect(fr, a1 - .28, H * .45, a1 - .16, H * .6, C.steel, .07, { sw: .02 });
      for (let v = 0; v < 3; v++) s += prect(fr, a0 + .3, .35 + v * .16, a1 - .5, .43 + v * .16, '#aab4af', .06, { sw: 0 });
      s += prect(fr, a0 + .3, H - .62, a0 + .95, H - .3, '#f1f4f2', .06, { sw: .03 }) + pline(fr, a0 + .38, H - .4, a0 + .85, H - .4, '#9aa5a0', .03, .07) + pline(fr, a0 + .38, H - .5, a0 + .7, H - .5, '#9aa5a0', .03, .07);
      s += prect(fr, a0 - .04, H * .2, a0 + .04, H * .3, C.steel, .07, { sw: 0 }) + prect(fr, a0 - .04, H * .7, a0 + .04, H * .8, C.steel, .07, { sw: 0 });
    }
    if (kind === 'bk') { s += prect(fr, .5, H * .5, 1.7, H * .78, C.char, .07, { sw: .03 }) + prect(fr, .62, H * .56, 1.58, H * .72, '#24304f', .08, { sw: 0 }); for (let k = 0; k < 4; k++) s += pcircle(fr, .6 + k * .3, H * .42, .05, k === 3 ? C.orange : '#4fd17e', { sw: 0 }, .08, 8); }
    else s += prect(fr, .5, H * .62, .9, H * .78, '#f6f7f6', .08, { sw: .03 }) + `<path d="${dP([fr.at(.7, H * .76, .1), fr.at(.6, H * .66, .1), fr.at(.72, H * .69, .1), fr.at(.66, H * .63, .1)])}" stroke="${C.char}" stroke-width=".04" fill="none"/>`;
  }
  [f[1], f[3]].forEach(g => { if (g.pl.vis) for (let k = 0; k < 5; k++) s += prect(g.pl, g.len * .25, .5 + k * .2, g.len * .75, .58 + k * .2, '#b4bdb8', .04, { sw: 0 }); });
  return s;
}
function cabinet(cat, layer, x0, y0, w, d, h, kind, node) {
  const x1 = x0 + w, y1 = y0 + d;
  return add({ cat, layer, fp: [x0 - .1, y0 - .1, x1 + .1, y1 + .1], z: [0, h + .2], kind, node, at: [x0 + w / 2, y0 + d / 2, h * .6], draw: () => cabSVG(x0, y0, x1, y1, h, kind) });
}
function trafo(x0, y0, x1, y1, h) {
  return add({
    cat: 'net', layer: 'dist', fp: [x0 - .35, y0 - .35, x1 + .35, y1 + .35], z: [0, h + .5], draw: () => {
      let s = box(x0, y0, 0, x1, y1, h, '#DCE1DE', { top: '#e5e9e6' }) + box(x0 - .35, y0 - .35, h, x1 + .35, y1 + .35, h + .45, '#C3CAC6', { top: '#d0d6d2' });
      sides(x0, y0, x1, y1).forEach((f, i) => {
        if (!f.pl.vis) return; const L = f.len;
        s += prect(f.pl, 0, 0, L, .35, '#c2c9c5', .03, { sw: .03 });
        const groups = i % 2 === 0 ? [[.8, 3.4], [L - 3.4, L - .8]] : [[.8, L - .8]];
        groups.forEach(([a0, a1], g) => {
          s += prect(f.pl, a0, .8, a1, h - .8, '#E8ECE9', .04, { sw: .05 });
          if (i === 2 && g === 0) { s += pline(f.pl, (a0 + a1) / 2, .8, (a0 + a1) / 2, h - .8, '#aab4af', .05, .06); s += `<path d="${dP([f.pl.at(a0 + .4, h - 1.5, .08), f.pl.at(a0 + .8, h - 2.2, .08), f.pl.at(a0 + 1.2, h - 1.5, .08)])}Z" fill="none" stroke="${C.char}" stroke-width=".05"/>`; }
          else for (let b = 1.0; b < h - .9; b += .28) s += pline(f.pl, a0 + .1, b, a1 - .1, b, '#b9c2bd', .05, .06);
        });
      });
      return s;
    }
  });
}
function pylon(x, y) {
  return add({
    cat: 'net', layer: 'dist', fp: [x - 2.4, y - 2.4, x + 2.4, y + 2.4], z: [0, 34], pad: 6, draw: () => {
      const lv = [[0, 2.3], [10, 1.6], [20, 1.0], [27, .75], [33, .5]], col = '#8f9a95';
      const ring = (z, r) => [[x - r, y - r, z], [x + r, y - r, z], [x + r, y + r, z], [x - r, y + r, z]];
      let s = '';
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) s += box(x + a * 2.3 - .4, y + b * 2.3 - .4, 0, x + a * 2.3 + .4, y + b * 2.3 + .4, .4, C.mid);
      for (let k = 0; k < lv.length - 1; k++) {
        const A = ring(lv[k][0] + (k ? 0 : .4), lv[k][1]), B = ring(lv[k + 1][0], lv[k + 1][1]);
        for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; s += seg([A[i], B[i]], col, .16) + seg([A[i], B[j]], col, .06) + seg([A[j], B[i]], col, .06); }
        s += seg([...B, B[0]], col, .08);
      }
      for (const z of [26, 31]) { const w = z === 26 ? 6 : 4.5; s += seg([[x - w, y, z], [x + w, y, z]], col, .18) + seg([[x - w, y, z], [x - .8, y, z - 1.6]], col, .06) + seg([[x + w, y, z], [x + .8, y, z - 1.6]], col, .06); for (const a of [-w + .3, w - .3]) s += seg([[x + a, y, z], [x + a, y, z - 1.4]], '#5f6b66', .1) + dotAt(x + a, y, z - 1.45, .14, '#5f6b66'); }
      // overhead conductors leave the model, fading
      for (const [a, z] of [[-5.7, 24.55], [5.7, 24.55], [4.2, 29.55]]) for (let k = 0; k < 6; k++) { const t0 = k / 6, t1 = (k + 1) / 6; s += `<path d="${dP([[x + a + t0 * 3, y + t0 * 30, z - Math.sin(t0 * 2) * 2.2], [x + a + t1 * 3, y + t1 * 30, z - Math.sin(t1 * 2) * 2.2]])}" stroke="#7d8984" stroke-width=".07" fill="none" opacity="${r2(1 - t0 * .95)}"/>`; }
      return s;
    }
  });
}

/* --- wind --- */
const TURBINES = [];
function rotorSVG(t, ang) {
  const { x, y, H } = t, hy = y + 2.35, n = [0, 1, 0], nn = vis(n) ? n : [0, -1, 0]; let s = '';
  for (let k = 0; k < 3; k++) {
    const a = ang + k * 2.0944, r = [Math.cos(a), 0, Math.sin(a)], q = [-Math.sin(a), 0, Math.cos(a)];
    const p = (d, w) => [x + r[0] * d + q[0] * w, hy, H + r[2] * d + q[2] * w];
    s += facen([p(.7, .42), p(3, .78), p(15, .1), p(15.2, -.02), p(3.2, -.36), p(.7, -.32)], '#F2F4F2', nn, { sw: .08 });
  }
  return s + sphere(x, hy + .2, H, .62, '#EEF1EF');
}
function turbine(x, y, k) {
  const H = 44, t = { x, y, H, k };
  t.item = add({
    cat: 'wind', layer: 'gen', fp: [x - 1.8, y - 1.8, x + 1.8, y + 1.8], z: [0, 60], pad: 15, draw: () => {
      const front = CA >= 0; let s = vcyl(x, y, 0, .5, 2.2, 2.2, '#D7DCD9') + vcyl(x, y, .5, H - .6, 1.25, .62, '#F3F5F3', { noTop: true });
      const nac = box(x - .85, y - 3.4, H - .8, x + .85, y + 1.6, H + .85, '#EEF1EF', { top: '#F6F8F6' }) + vcyl(x, y + 1.9, H - .3, H + .3, .55, .55, '#e3e7e4');
      const rot = `<g class="rotor" data-k="${k}">${rotorSVG(t, S.rot + k)}</g>`;
      s += front ? nac + rot : rot + nac;
      return s;
    }
  });
  TURBINES.push(t);
}

/* --- intelligence --- */
function emsSVG(x0, y0, x1, y1, h) {
  let s = box(x0 - .1, y0 - .1, 0, x1 + .1, y1 + .1, .3, '#8E9994') + box(x0, y0, .3, x1, y1, h, '#F4F7F5', { top: '#E9EEEB' });
  const f = sides(x0, y0, x1, y1, .3);
  f.forEach((g, i) => { if (!g.pl.vis) return; const L = g.len; s += prect(g.pl, 0, h - .95, L, h - .6, C.green, .04, { sw: .03 }); if (i === 2) { s += prect(g.pl, .5, .4, 2.0, h - 1.3, '#FAFBFA', .04, { sw: .05 }) + prect(g.pl, 1.7, 1.1, 1.85, 1.5, C.steel, .06, { sw: 0 }); for (let k = 0; k < 6; k++) s += pcircle(g.pl, 2.7 + k * .42, h - 1.4, .08, k % 3 === 2 ? C.orange : '#4fd17e', { sw: 0 }, .06, 8); } if (i % 2 === 1) for (let k = 0; k < 6; k++) s += prect(g.pl, .6, .6 + k * .24, L - .6, .68 + k * .24, '#b4bdb8', .04, { sw: 0 }); });
  const mx = x0 + 1.2, my = y0 + 1.2;
  s += vcyl(mx, my, h, h + 6.2, .14, .1, '#c9d0cc') + vcyl(mx, my, h + 4.4, h + 4.9, .32, .32, '#E9EDEA') + vcyl(mx, my, h + 5.6, h + 5.9, .26, .26, '#E9EDEA') + sphere(mx, my, h + 6.35, .26, MK);
  s += box(x1 - 2.2, y0 + .8, h, x1 - .6, y0 + 2.6, h + .7, C.mid) + hdisc(x1 - 1.4, y0 + 1.7, h + .72, .55, '#aab4af');
  return s;
}
function screenSVG(cx, cy, z0, W, Hh) {
  const u = unit([-1, 1, 0]), o = [cx - u[0] * W / 2, cy - u[1] * W / 2, z0];
  const pl = plane(o, u, [0, 0, 1]), A = a => W - a; let s = '';
  for (const a of [W * .3, W * .7]) s += vcyl(o[0] + u[0] * a - .1, o[1] + u[1] * a - .1, 0, z0 + .2, .09, .09, '#8E9994', { noTop: true });
  s += box(o[0] + u[0] * W * .5 - .7, o[1] + u[1] * W * .5 - .7, 0, o[0] + u[0] * W * .5 + .7, o[1] + u[1] * W * .5 + .7, .15, C.mid);
  const R = (a0, b0, a1, b1, col, d, op) => facen([pl.at(A(a0), b0, d), pl.at(A(a1), b0, d), pl.at(A(a1), b1, d), pl.at(A(a0), b1, d)], col, pl.n, op);
  if (!pl.vis) return s + face2([pl.at(0, 0, 0), pl.at(W, 0, 0), pl.at(W, Hh, 0), pl.at(0, Hh, 0)], '#3c4743', '#7e8a85', false);
  s += R(0, 0, W, Hh, '#3B4642', 0, { sw: .06 }) + R(.18, .18, W - .18, Hh - .18, '#F7F9F8', .03, { sw: 0 });
  s += R(.35, Hh - .65, W - .35, Hh - .45, C.green, .05, { sw: 0 });
  for (let k = 0; k < 3; k++) s += R(.35 + k * 1.1, Hh - 1.3, 1.25 + k * 1.1, Hh - .85, '#E8ECF4', .05, { sw: .02, stroke: '#d3d9e6' }) + R(.45 + k * 1.1, Hh - 1.15, .45 + k * 1.1 + .25 + k * .15, Hh - 1.05, k === 1 ? C.orange : C.dgreen, .06, { sw: 0 });
  for (let k = 0; k < 7; k++) { const hh = [.4, .7, .55, .9, .75, 1.0, .6][k]; s += R(.4 + k * .3, .4, .58 + k * .3, .4 + hh, k === 5 ? C.orange : C.green, .05, { sw: 0 }); }
  const cxA = W - .95, cyB = .95; let ring = []; for (let i = 0; i <= 20; i++) { const t = i / 20 * Math.PI * 2; ring.push(pl.at(A(cxA + Math.cos(t) * .55), cyB + Math.sin(t) * .55, .06)); }
  s += `<path d="${dP(ring)}" fill="none" stroke="${C.green}" stroke-width=".14"/>` + `<path d="${dP(ring.slice(0, 7))}" fill="none" stroke="${C.orange}" stroke-width=".14"/>`;
  return s;
}

/* --- context --- */
function tree(x, y, r = 2.1, h = 2.6) {
  add({ cat: 'ctx', layer: 'use', fp: [x - .4, y - .4, x + .4, y + .4], z: [0, h + r * 2], pad: r, draw: () => vcyl(x, y, 0, h, .22, .18, '#a08f78', { noTop: true }) + sphere(x, y, h + r * .85, r, '#9fd0aa') });
}
function fence(x0, y0, x1, y1) {
  add({
    cat: 'ctx', layer: 'use', fp: [Math.min(x0, x1) - .05, Math.min(y0, y1) - .05, Math.max(x0, x1) + .05, Math.max(y0, y1) + .05], z: [0, 2], draw: () => {
      const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(L / 3)); let s = '';
      for (const z of [.35, 1.2, 1.95]) s += seg([[x0, y0, z], [x1, y1, z]], '#a9b3ae', z > 1.9 ? .1 : .05);
      for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; s += seg([[x, y, 0], [x, y, 2.0]], '#97a29d', .11) + dotAt(x, y, 2.02, .07, '#97a29d'); }
      return s;
    }
  });
}

/* ---------- build the neighbourhood ---------- */
const S = { rot: 0 };
[8, 29, 50, 71].forEach((x, k) => { house(x, 6, k); house(x, 30, k + 1); house(x, 80, k + 1); house(x, 104, k); });
const C1 = bldg({ x0: 112, y0: 6, x1: 150, y1: 34, h: 24, floors: 6, facade: C.facade, mull: '#68707a', name: 'Kantoor' });
const C2 = bldg({ x0: 160, y0: 6, x1: 198, y1: 38, h: 15, floors: 3, facade: C.facade, mull: '#68707a', hall: true, name: 'Productiehal' });
const C3 = bldg({ x0: 112, y0: 80, x1: 146, y1: 104, h: 13, floors: 3, facade: '#F1F4F2', mull: '#68707a', name: 'School' });
// heat pumps for the larger buildings
function hpLarge(x0, y0) {
  const x1 = x0 + 5, y1 = y0 + 2.6, h = 2.3;
  return add({
    cat: 'warmtepomp', layer: 'use', fp: [x0, y0, x1, y1], z: [0, h + .2], big: true, at: [x0 + 2.5, y0 + 1.3, h], draw: () => {
      let s = box(x0 + .2, y0 + .2, 0, x1 - .2, y1 - .2, .25, C.steel) + box(x0, y0, .25, x1, y1, h, C.white, { top: '#E9EDEA' });
      sides(x0, y0, x1, y1, .25).forEach((f, i) => { if (!f.pl.vis) return; for (let k = 0; k < 6; k++) s += pline(f.pl, .3, .3 + k * .28, f.len - .3, .3 + k * .28, '#bcc5c0', .05); });
      for (const a of [1.3, 3.7]) { s += hdisc(x0 + a, y0 + 1.3, h + .01, 1.05, '#4c5a55', { stroke: '#9aa5a0' }) + hdisc(x0 + a, y0 + 1.3, h + .03, .3, C.mid) + `<g class="fan" data-x="${x0 + a}" data-y="${y0 + 1.3}" data-z="${h + .04}">${fanSVG(x0 + a, y0 + 1.3, h + .04, S.rot * 3)}</g>`; }
      return s;
    }
  });
}
function fanSVG(x, y, z, a) { let s = ''; for (let k = 0; k < 4; k++) { const t = a + k * Math.PI / 2; s += seg([[x, y, z], [x + Math.cos(t) * .95, y + Math.sin(t) * .95, z]], '#c9d0cc', .22); } return s; }
const HPL = [hpLarge(180, 40), hpLarge(118, 105.4)];
// parking + charging
const P1 = [116, 123, 130, 137, 144], PR = [12, 20, 28, 36], P2 = [116, 124, 132, 140];
P1.forEach(x => charger(x, 41.3, [x, 40.4])); PR.forEach(x => charger(x, 47.5, [x, 46.5])); P2.forEach(x => charger(x, 111.3, [x, 110.4]));
car(116, 42.4, C.green); car(123, 42.4, C.white); car(137, 42.4, C.green); car(144, 42.4, C.white, { arrive: true });
car(12, 48.6, C.white); car(28, 48.6, C.green); car(36, 48.6, C.white);
car(116, 112.4, C.green); car(132, 112.4, C.green); car(140, 112.4, C.white);
car(84, 50.2, C.green);
// hub
const BAT = [82, 88.2, 94.4].map(y => add({ cat: 'opslag', layer: 'store', fp: [158, y, 172.6, y + 4.5], z: [0, 5.1], at: [165, y + 2.25, 4.8], y0: y, draw: () => batterySVG(158, y) }));
const VK = [
  cabinet('verdeelkast', 'dist', 188, 102, 6, 2.4, 2.6, 'vk', [191, 100.8]),
  cabinet('verdeelkast', 'dist', 150.7, 26, 2.4, 1.4, 1.9, 'vk', [155, 26.7]),
  cabinet('verdeelkast', 'dist', 168, 38.7, 3.6, 1.3, 1.9, 'vk', [172, 40.8]),
  cabinet('verdeelkast', 'dist', 146.8, 92, 2.6, 1.4, 1.9, 'vk', [151, 92.7]),
  cabinet('verdeelkast', 'dist', 91.6, 52.3, 2.4, 1.4, 1.9, 'vk', [96, 53]),
  cabinet('verdeelkast', 'dist', 91.6, 97.8, 2.4, 1.4, 1.9, 'vk', [96, 98.5])];
const BK = cabinet('besturingskast', 'brain', 176, 102, 5, 2.4, 2.6, 'bk', [178.5, 100.8]);
const EMS = add({ cat: 'ems', layer: 'brain', fp: [175.9, 111.9, 182.1, 116.6], z: [0, 10], at: [177.2, 113.2, 9.6], draw: () => emsSVG(176, 112, 182, 116.5, 3) });
const SCR = add({ cat: 'ems', layer: 'brain', fp: [185.8, 114.8, 190.2, 119.2], z: [0, 5], draw: () => screenSVG(188, 117, 1.6, 5.2, 3.3) });
const TRAFO = trafo(190, 82, 200, 90, 4.4);
const PYLON = pylon(216, 112);
[10, 30, 50].forEach((y, k) => turbine(218, y, k));
// hub fence with a gate on the north side
fence(156, 78, 178, 78); fence(186, 78, 204, 78); fence(204, 78, 204, 128); fence(156, 128, 204, 128); fence(156, 78, 156, 128);
// trees
[[6, 122], [16, 130], [28, 121], [40, 131], [54, 123], [66, 132], [80, 124], [90, 133], [3, 60], [58, 51], [66, 47], [74, 55], [150, 132], [138, 133], [126, 131], [208, 132], [212, 80], [220, 92], [90, 2.2], [204, 3]].forEach(([x, y], i) => tree(x, y, 1.7 + (i % 3) * .35, 2.2 + (i % 2) * .6));

/* ---------- cable network as a graph (distribution layer) ---------- */
const GN = new Map(), GE = [];
const key = p => p[0].toFixed(1) + ',' + p[1].toFixed(1);
function gline(pts) { for (let i = 0; i < pts.length; i++) { GN.set(key(pts[i]), pts[i]); if (i) GE.push([key(pts[i - 1]), key(pts[i])]); } }
gline([[96, 74], [211, 74]]);
gline([[211, 74], [211, 10], [215.8, 10]]); gline([[211, 30], [215.8, 30]]); gline([[211, 50], [215.8, 50]]);
gline([[155, 26.7], [155, 74]]); gline([[116, 40.4], [155, 40.4]]); P1.forEach(x => gline([[x, 40.4], [x, 40.9]]));
gline([[172, 40.8], [172, 74]]); gline([[183, 42.7], [183, 46], [172, 46]]); gline([[171.7, 39.4], [172, 39.4], [172, 40.8]]); gline([[153.2, 26.7], [155, 26.7]]); gline([[149.5, 92.7], [151, 92.7]]); gline([[94.1, 53], [96, 53]]); gline([[94.1, 98.5], [96, 98.5]]);
gline([[151, 74], [151, 110.4]]); gline([[116, 110.4], [151, 110.4]]); P2.forEach(x => gline([[x, 110.4], [x, 110.9]])); gline([[121, 108.2], [121, 110.4]]);
gline([[182, 74], [182, 100.8]]); gline([[174, 84.25], [174, 100.8], [195, 100.8], [195, 90.2]]);
BAT.forEach(b => gline([[172.8, b.y0 + 2.25], [174, b.y0 + 2.25]]));
gline([[178.5, 100.8], [178.5, 101.8]]); gline([[191, 100.8], [191, 101.8]]);
gline([[200.2, 86], [207, 86], [207, 112], [213.6, 112]]);
gline([[96, 22.5], [96, 98.5]]); gline([[14, 22.5], [96, 22.5]]); gline([[14, 96.5], [96, 96.5]]); gline([[12, 46.5], [96, 46.5]]); PR.forEach(x => gline([[x, 46.5], [x, 47.1]]));
HOUSES.forEach(h => { const lane = h.y0 < 50 ? 22.5 : 96.5, wall = h.y0 < 50 ? (h.y0 < 20 ? h.y1 : h.y0) : (h.y0 < 90 ? h.y1 : h.y0); h.lane = lane; h.node = [h.xc, lane]; h.wall = wall; gline([[h.xc, lane], [h.xc, wall]]); gline([[h.hp[0], lane], [h.hp[0], h.y0 < 20 || (h.y0 > 50 && h.y0 < 90) ? h.hp[1] + .45 : h.hp[1] - .45]]); });
// split edges at any node lying on them, then build adjacency
(function () {
  let changed = true;
  while (changed) {
    changed = false;
    for (let e = 0; e < GE.length; e++) {
      const a = GN.get(GE[e][0]), b = GN.get(GE[e][1]);
      for (const [k, p] of GN) {
        if (k === GE[e][0] || k === GE[e][1]) continue;
        const cr = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); if (Math.abs(cr) > 1e-6) continue;
        const t = ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2);
        if (t > 1e-6 && t < 1 - 1e-6) { GE.splice(e, 1, [GE[e][0], k], [k, GE[e][1]]); changed = true; break; }
      }
      if (changed) break;
    }
  }
})();
const ADJ = new Map(); GN.forEach((_, k) => ADJ.set(k, []));
GE.forEach(([a, b]) => { ADJ.get(a).push(b); ADJ.get(b).push(a); });
function route(a, b) {
  const A = key(a), B = key(b); if (!ADJ.has(A) || !ADJ.has(B)) return [a, b];
  const prev = new Map([[A, null]]), q = [A];
  while (q.length) { const k = q.shift(); if (k === B) break; for (const n of ADJ.get(k)) if (!prev.has(n)) { prev.set(n, k); q.push(n); } }
  const out = []; let k = B; while (k) { out.unshift(GN.get(k)); k = prev.get(k); }
  // drop collinear middle points
  return out.filter((p, i) => { if (i === 0 || i === out.length - 1) return true; const a2 = out[i - 1], c = out[i + 1]; return Math.abs((p[0] - a2[0]) * (c[1] - p[1]) - (p[1] - a2[1]) * (c[0] - p[0])) > 1e-6; });
}
const HUB = [182, 100.8];
/* ---------- content ---------- */
const ORDER = ['pv', 'laden', 'opslag', 'warmtepomp', 'verdeelkast', 'besturingskast', 'ems'];
const CAT = {
  pv: {
    n: 'Zonnepanelen', role: 'Wekt duurzame stroom op', mk: [131, 20, 26.5, 'gen'],
    b: ['Panelen op elk dak, van de woningen tot het kantoor', 'Elke indeling past bij het dak, het gewicht dat het kan dragen en het verbruik eronder', 'Samen met de rest aangestuurd, zodat de stroom gaat waar hij het meest oplevert'],
    sys: 'Zonnestroom van de daken komt elk gebouw binnen via de verdeelkast. Wat niet meteen nodig is, gaat naar de batterijen of de laadpalen, zodat er zoveel mogelijk ter plekke wordt gebruikt.',
    anim: 'Zonlicht valt op de panelen; de stroom loopt langs de gevel naar de verdeelkast en het kabelnet in.',
    cap: 'Een paneel uit elkaar: frame, glas, cellen, achterlaag en montagerails.', links: ['verdeelkast', 'opslag', 'laden', 'ems']
  },
  laden: {
    n: 'Laadpalen', role: 'Laden als onderdeel van het systeem', mk: [130, 44, 2.6, 'use'],
    b: ['De laadpalen horen bij het systeem, ze zijn geen losse toevoeging', 'Het beschikbare vermogen wordt verdeeld over de auto’s en de gebouwen', 'Het laden gaat langzamer voordat de netaansluiting overbelast raakt'],
    sys: 'Laadpalen zijn grote, flexibele verbruikers. De regelaar bepaalt per moment hoeveel vermogen elke auto krijgt, zodat gebouwen en auto’s samen binnen de netaansluiting blijven.',
    anim: 'Een auto rijdt een vrij vak in. De balkjes boven de laadpalen laten zien hoe het beschikbare vermogen steeds opnieuw wordt verdeeld.',
    cap: 'Een laadpaal opengewerkt: behuizing, meter, schakelmateriaal en kabel.', links: ['verdeelkast', 'opslag', 'besturingskast', 'ems']
  },
  opslag: {
    n: 'Batterijopslag', role: 'Slaat energie op, geeft speelruimte', mk: [165, 88.2, 6.2, 'store'],
    b: ['Meer capaciteit zonder zwaardere netaansluiting', 'Bewaart overtollige zon en wind voor later op de dag', 'Modulair: uitbreiden is een rek erbij zetten'],
    sys: 'De batterijen vangen overtollige zon en wind op en geven die terug als de vraag stijgt. Zo komt er capaciteit bij zonder zwaardere aansluiting op het net.',
    anim: 'Eerst stroomt de overtollige zon- en windstroom de batterijen in, daarna voeden de batterijen de gebouwen en de laadpalen.',
    cap: 'Een batterijcontainer: de modulaire rekken schuiven naar buiten.', links: ['pv', 'laden', 'besturingskast', 'ems']
  },
  warmtepomp: {
    n: 'Warmtepompen', role: 'Verwarmen en koelen op stroom', mk: [182.5, 41.3, 3.2, 'use'],
    b: ['Verwarmen en koelen elk gebouw op stroom', 'Kleine units voor de woningen, grote voor het kantoor en de school', 'Draaien het hardst als er zon over is'],
    sys: 'Warmtepompen verwarmen en koelen op stroom. Omdat ze bij het systeem horen, kan de regelaar hun verbruik verschuiven naar momenten met veel eigen opwek of ruimte op het net.',
    anim: 'Stroom loopt naar de warmtepompen; de oranje stippellijn is de warmte die het gebouw in gaat.',
    cap: 'Buitenunit opengewerkt: ventilator, warmtewisselaar en compressor.', links: ['verdeelkast', 'besturingskast', 'ems']
  },
  verdeelkast: {
    n: 'Verdeelkast', role: 'Verdeelt en beveiligt de stroom', mk: [191, 103.2, 3.4, 'dist'],
    b: ['Hier komt de stroom binnen en wordt hij verdeeld', 'Elke groep apart beveiligd', 'Ruimte om mee te groeien als er meer elektrisch wordt'],
    sys: 'De verdeelkast is het knooppunt waar de stroom binnenkomt en per installatie wordt verdeeld en beveiligd: opwek, opslag, laden, warmte en de gebouwen.',
    anim: 'Vanuit de hoofdverdeler waaiert de stroom uit naar de batterijen, de netaansluiting, de sturing en de verdeelkasten bij elk gebouw.',
    cap: 'Een verdeelkast opengewerkt: deur, automaten op hun rails en de rails die de stroom verdelen.', links: ['pv', 'laden', 'opslag', 'warmtepomp', 'besturingskast']
  },
  besturingskast: {
    n: 'Besturingskast', role: 'Stuurt alle installaties vanaf één plek', mk: [178.5, 103.2, 5.6, 'brain'],
    b: ['Elke installatie is op deze ene kast aangesloten', 'Elektrisch, werktuigbouwkundig en digitaal in één systeem', 'Voert uit wat de regelaar besluit'],
    sys: 'De signalen van alle installaties komen samen in de besturingskast. Hier worden de elektrische, werktuigbouwkundige en digitale systemen één geheel, en hier worden de besluiten van de regelaar uitgevoerd.',
    anim: 'Stippellijnen zijn stuursignalen: de kast praat met elke installatie.',
    cap: 'Besturingskast opengewerkt: deur met display, stuurmodules en aansluitklemmen.', links: ['verdeelkast', 'opslag', 'warmtepomp', 'laden', 'ems']
  },
  ems: {
    n: 'Energiemanagementsysteem', short: 'EMS', role: 'De regelaar die alles aanstuurt', mk: [177.2, 113.2, 10.2, 'brain'],
    b: ['Leest voortdurend opwek, opslag en verbruik uit', 'Bepaalt wanneer er geladen, ontladen of verwarmd wordt, en wanneer de auto’s laden', 'Vlakt de pieken af, zodat er meer past op dezelfde aansluiting'],
    sys: 'Het EMS meet doorlopend opwek, opslag en verbruik en beslist wat er gebeurt: batterijen laden of ontladen, laadvermogen verdelen, pieken afvlakken. Dezelfde netaansluiting kan zo meer aan.',
    anim: 'Vanuit het EMS lopen datalijnen naar elk onderdeel. Open de tab Regelaar om het aan het werk te zien.',
    cap: 'De EMS-unit uit elkaar: communicatie, processor en de koppeling met de installaties.', links: ['pv', 'laden', 'opslag', 'warmtepomp', 'verdeelkast', 'besturingskast']
  }
};
const CTX = {
  gebouw: { n: 'Gebouwen', role: 'De verbruikers', sys: 'Woningen, een kantoor, een bedrijfshal en een school gebruiken de energie. De regelaar stemt hun verbruik af op opwek, opslag en de netaansluiting.' },
  wind: { n: 'Windturbines', role: 'Opwek naast de zon', sys: 'Wind vult aan als de zon het laat afweten: op bewolkte dagen en ’s nachts. Een overschot kan de batterijen in.' },
  net: { n: 'Netaansluiting', role: 'Waar het systeem ophoudt', sys: 'Stroom van het net komt binnen via de transformator. De capaciteit is beperkt, en het hele systeem is erop gericht daarbinnen meer te doen.' }
};
const MODES = { overview: 'Overzicht', components: 'Onderdelen', anatomy: 'Lagen', ems: 'De regelaar' };

const SC = {
  zon: { n: 'Zon en wind', pv: 260, wind: 140, bld: 190, hp: 35, ev: 70, evMin: 40 },
  vraag: { n: 'Piekvraag', pv: 90, wind: 50, bld: 320, hp: 95, ev: 180, evMin: 60 },
  laag: { n: 'Weinig opwek', pv: 15, wind: 20, bld: 210, hp: 80, ev: 90, evMin: 30 }
};
const CAPKW = 250, BATKW = 150;
/* the model every number, gauge and flow width is read from */
function solve(s, ems) {
  const gen = s.pv + s.wind; let ev = s.ev, bat = 0, grid;
  const load0 = s.bld + s.hp + ev;
  if (!ems) grid = load0 - gen;
  else {
    const sur = gen - load0;
    if (sur >= 0) { bat = Math.min(sur, BATKW); grid = -(sur - bat); }
    else { const def = -sur, dis = Math.min(BATKW, def); bat = -dis; grid = def - dis; if (grid > CAPKW) { const cut = Math.min(grid - CAPKW, ev - s.evMin); ev -= cut; grid -= cut; } }
  }
  return { pv: s.pv, wind: s.wind, gen, bld: s.bld, hp: s.hp, ev, evReq: s.ev, bat, grid, load: s.bld + s.hp + ev, over: grid > CAPKW + .5 };
}
const SCTXT = {
  zon: ['Zon en wind leveren meer dan de gebouwen nodig hebben. De regelaar laadt de batterijen met het overschot en de auto’s met eigen stroom. Er komt niets van het net.', 'Zonder regelaar doen de batterijen niets: het overschot stroomt ongebruikt terug het net op.'],
  vraag: ['Gebouwen, warmtepompen en laadpalen willen allemaal tegelijk veel. De regelaar zet de batterijen in en verdeelt het laadvermogen over de auto’s, zodat de netaansluiting binnen haar grens blijft.', 'Zonder regelaar staan de batterijen stil en laadt elke auto op vol vermogen. De vraag op het net schiet ver voorbij wat de aansluiting aankan.'],
  laag: ['Er is weinig zon en wind. Het systeem gebruikt de opgeslagen energie en de regelaar houdt het totaal binnen de aansluiting.', 'Zonder regelaar komt alles van het net, en dat is meer dan de aansluiting aankan.']
};

/* ---------- mini anatomy: each building block taken apart, drawn with the same solids ---------- */
const MINI = {
  pv(xp) {
    const W = 6, Dp = 3.6; let s = '';
    s += box(.7, -.5, 0, 1.2, Dp + .5, .32, C.steel) + box(W - 1.2, -.5, 0, W - .7, Dp + .5, .32, C.steel);
    for (const x of [.7, W - 1.2]) for (const y of [.4, Dp - .6]) s += box(x - .08, y, .32, x + .58, y + .2, .45, '#8f9a95');
    const zb = .5 + xp * .6, zc = zb + .1 + xp * 1.25, zg = zc + .08 + xp * 1.25, zf = zg + .06 + xp * 1.25;
    s += box(.12, .12, zb, W - .12, Dp - .12, zb + .05, '#F2F4F2');
    s += box(W / 2 - .45, Dp - .9, zb + .05, W / 2 + .45, Dp - .4, zb + .25, '#3a4542');
    for (let i = 0; i < 10; i++) for (let j = 0; j < 6; j++) {
      const x = .32 + i * .54, y = .32 + j * .5;
      s += facen([[x, y, zc], [x + .5, y, zc], [x + .5, y + .46, zc], [x, y + .46, zc]], '#2E3B38', [0, 0, 1], { sw: .02, stroke: '#4f625c' });
      s += seg([[x + .17, y + .02, zc + .005], [x + .17, y + .44, zc + .005]], '#9fb1aa', .025) + seg([[x + .34, y + .02, zc + .005], [x + .34, y + .44, zc + .005]], '#9fb1aa', .025);
    }
    s += `<path d="${dP([[.1, .1, zg], [W - .1, .1, zg], [W - .1, Dp - .1, zg], [.1, Dp - .1, zg]])}Z" fill="#E4F1EB" fill-opacity=".5" stroke="#a9c4b9" stroke-width=".04"/>`;
    s += seg([[1.2, .3, zg + .01], [2.4, Dp - .3, zg + .01]], '#ffffff', .1) + seg([[1.8, .3, zg + .01], [2.7, Dp - .3, zg + .01]], '#ffffff', .05);
    s += box(0, 0, zf, W, .16, zf + .32, '#D9DFDC') + box(0, 0, zf, .16, Dp, zf + .32, '#D9DFDC') + box(W - .16, 0, zf, W, Dp, zf + .32, '#D9DFDC') + box(0, Dp - .16, zf, W, Dp, zf + .32, '#D9DFDC');
    return { s, bb: [0, -.5, 0, W, Dp + .5, 4.6] };
  },
  laden(xp, t) {
    let s = box(-.3, -.3, 0, 1.2, .9, .08, C.mid);
    s += box(.08, .04, .08, .82, .14, 1.95, '#dfe4e1');
    s += box(.18, .14, 1.2, .72, .42, 1.62, '#F7F9F7') + facen([[.28, .42, 1.48], [.62, .42, 1.48], [.62, .42, 1.58], [.28, .42, 1.58]], '#24304f', [0, 1, 0], { sw: 0 });
    s += box(.2, .14, .62, .42, .38, 1.02, '#aeb8b3') + box(.5, .14, .7, .72, .32, .98, C.green);
    for (let k = 0; k < 4; k++) s += box(.52 + k * .05, .32, .74, .55 + k * .05, .36, .94, '#F7F9F7');
    s += seg([[.31, .3, .62], [.31, .5, .3], [.45, .9, .2], [1.0, 1.0, .5], [1.05, .75, 1.1]], C.char, .07);
    const L = xp * 2.1;
    s += box(0, 0, .08 + L, .9, .6, 1.92 + L, C.white) + box(-.03, -.03, 1.92 + L, .93, .63, 2.04 + L, C.green);
    const f = sides(0, 0, .9, .6, .08 + L);
    s += prect(f[2].pl, .2, 1.0, .7, 1.45, C.char, .03, { sw: .03 }) + prect(f[2].pl, .27, 1.3, .63, 1.38, '#9fb4ee', .05, { sw: 0 }) + pcircle(f[2].pl, .45, .75, .09, C.green, { sw: .02 }, .05, 12);
    s += prect(f[1].pl, .15, .5, .4, 1.2, C.mid, .03, { sw: .03 });
    return { s, bb: [-.3, -.3, 0, 1.2, 1.1, 4.3] };
  },
  opslag(xp) {
    const X = 8, Y = 3, H = 3; let s = '';
    for (const a of [.6, 3.6, 6.6]) s += box(a, -.2, 0, a + .6, Y + .2, .25, C.steel);
    s += box(0, 0, .25, X, Y, .4, '#dfe4e1');
    s += box(0, 0, .4, X, .1, H, C.white) + box(0, 0, .4, .1, Y, H, C.white);
    const racks = [0, 1, 2].map(k => ({ k, x0: 3.4 + k * 1.35 + xp * (2.4 + k * 1.9) }));
    const rack = r => { const x0 = r.x0, x1 = x0 + 1.15; let t = box(x0, .5, .4, x1, Y - .5, H - .3, '#EEF2EF'); const g = sides(x0, .5, x1, Y - .5, .4)[2]; for (let m = 0; m < 7; m++) { const b = .12 + m * .32; t += prect(g.pl, .08, b, 1.07, b + .26, '#F9FBFA', .03, { sw: .03 }) + pcircle(g.pl, .95, b + .13, .045, m % 3 ? '#4fd17e' : C.orange, { sw: 0 }, .05, 8); } return t + box(x0, .5, H - .3, x1, Y - .5, H - .22, C.green); };
    racks.filter(r => r.x0 + 1.15 <= X).forEach(r => s += rack(r));
    const ew = sides(0, 0, X, Y, .4)[1]; if (ew.pl.vis) { s += facen([ew.pl.at(0, 0), ew.pl.at(Y, 0), ew.pl.at(Y, H - .4), ew.pl.at(0, H - .4)], C.white, ew.pl.n, {}); s += prect(ew.pl, .25, .1, Y - .25, H - .55, '#3d4945', .02, { sw: .03 }); }
    racks.filter(r => r.x0 + 1.15 > X).forEach(r => s += rack(r));
    const op = r2(Math.max(0, 1 - xp * 1.6));
    if (op > 0) s += `<g opacity="${op}">${box(0, Y - .1, .4, X, Y, H, C.white)}</g>`;
    s += box(0, 0, H + xp * 2.2, X, Y, H + .12 + xp * 2.2, '#EEF2EF', { top: '#F4F7F5' });
    for (let a = .5; a < X; a += .5) s += seg([[a, .05, H + .13 + xp * 2.2], [a, Y - .05, H + .13 + xp * 2.2]], '#d6dcd8', .04);
    return { s, bb: [0, -.2, 0, 16.6, Y + .2, H + 2.4] };
  },
  warmtepomp(xp, t) {
    const X = 3, Y = 1.6; let s = '';
    s += box(.2, .2, 0, .5, Y - .2, .2, C.steel) + box(X - .5, .2, 0, X - .2, Y - .2, .2, C.steel);
    s += box(0, 0, .2, X, Y, .42, C.white);
    s += box(.15, .1, .42, X - .15, .34, 1.66, '#8FA79E'); const g = sides(.15, .1, X - .15, .34, .42)[2]; for (let a = .1; a < X - .4; a += .12) s += pline(g.pl, a, .05, a, 1.19, '#c2d0ca', .035, .03);
    s += vcyl(2.2, 1.0, .42, 1.25, .32, .32, '#3d4945') + vcyl(2.2, 1.0, 1.25, 1.36, .2, .2, '#56655F');
    s += seg([[2.2, 1.0, 1.36], [2.2, .7, 1.5], [1.4, .5, 1.5]], '#B56B2D', .07) + seg([[1.95, 1.2, .9], [1.0, 1.25, .9], [.6, .35, .9]], '#B56B2D', .07);
    s += vcyl(1.0, .95, .42, .9, .16, .16, '#aab4af');
    const L = xp * 1.9;
    s += box(0, 0, .42 + L, X, Y, 1.8 + L, C.white, { top: '#E9EDEA' });
    sides(0, 0, X, Y, .42 + L).forEach(f => { if (f.pl.vis) for (let k = 0; k < 4; k++) s += pline(f.pl, .2, .25 + k * .25, f.len - .2, .25 + k * .25, '#bcc5c0', .04); });
    s += hdisc(1.0, .8, 1.81 + L, .62, '#4c5a55', { stroke: '#9aa5a0' }) + fanSVG(1.0, .8, 1.83 + L, t * 6).replace(/stroke-width="0.22"/g, 'stroke-width=".18"') + hdisc(1.0, .8, 1.84 + L, .16, C.mid);
    s += hdisc(2.25, .8, 1.81 + L, .45, '#E1E6E3', { stroke: '#c3cbc6' });
    return { s, bb: [0, 0, 0, X, Y, 3.8] };
  },
  verdeelkast(xp) { return cabMini(xp, 'vk'); },
  besturingskast(xp) { return cabMini(xp, 'bk'); },
  ems(xp) {
    let s = box(0, 0, 0, 1.6, 1.2, .12, '#8E9994') + box(.05, .05, .12, 1.55, 1.15, 1.0, '#F4F7F5', { top: '#E9EEEB' });
    const f0 = sides(.05, .05, 1.55, 1.15, .12)[2]; s += prect(f0.pl, .1, .55, 1.4, .72, C.green, .03, { sw: 0 });
    const mods = [['#F7F9F7', .32, 'Link'], ['#EEF2EF', .42, 'Processor'], ['#F7F9F7', .3, 'Communication']];
    let z = 1.0;
    mods.forEach(([col, h], k) => {
      const z0 = z + xp * (.55 + k * .15); s += seg([[.8, .6, z], [.8, .6, z0]], C.dgreen, .05, ' stroke-dasharray=".05 .12"');
      s += box(.15, .15, z0, 1.45, 1.05, z0 + h, col, { top: '#E6ECE8' });
      const g = sides(.15, .15, 1.45, 1.05, z0)[2]; for (let m = 0; m < 5; m++) s += pcircle(g.pl, .2 + m * .14, h * .5, .035, m === 4 ? C.orange : '#4fd17e', { sw: 0 }, .04, 8);
      s += prect(g.pl, .9, h * .25, 1.2, h * .75, '#d5dbd7', .03, { sw: .02 });
      z = z0 + h;
    });
    s += vcyl(.4, .4, z, z + 1.4, .05, .04, '#c9d0cc') + vcyl(.4, .4, z + .9, z + 1.0, .12, .12, '#E9EDEA') + sphere(.4, .4, z + 1.46, .08, C.orange);
    return { s, bb: [0, 0, 0, 1.6, 1.2, 5.2] };
  }
};
function cabMini(xp, kind) {
  const W = 2.4, Dd = .8, H = 2.6, dy = xp * 1.0, dd = xp * 2.0; let s = '';
  s += box(-.05, -.05, 0, W + .05, Dd + .05, .2, '#8E9994');
  s += box(0, 0, .2, W, .07, H, '#F2F4F2') + box(0, 0, .2, .06, Dd, H, '#F2F4F2');
  s += box(.12, .07, .3, W - .12, .1, H - .12, '#E3E8E5');
  if (kind === 'vk') {
    for (const z of [.65, 1.2, 1.75]) {
      s += box(.22, .1 + dy, z, W - .22, .17 + dy, z + .07, C.steel);
      for (let k = 0; k < 11; k++) { const x = .3 + k * .17; s += box(x, .17 + dy, z - .16, x + .15, .42 + dy, z + .24, k % 5 === 4 ? '#E6EAF4' : '#F8FAF8'); s += dotAt(x + .075, .43 + dy, z + .1, .025, k % 5 === 4 ? C.green : C.char); }
    }
    for (let k = 0; k < 3; k++) s += box(.3, .1 + dy * .6, 2.18 + k * .1, W - .3, .16 + dy * .6, 2.24 + k * .1, C.dgreen);
  } else {
    for (let k = 0; k < 7; k++) { const x = .3 + k * .26; s += box(x, .1 + dy, 1.35, x + .22, .4 + dy, 2.0, k === 0 ? '#3d4945' : '#F3F6F4'); for (let m = 0; m < 3; m++) s += dotAt(x + .06 + m * .05, .41 + dy, 1.9, .02, m === 2 && k % 3 === 1 ? C.orange : '#4fd17e'); }
    for (const z of [.6, .95]) { s += box(.22, .1 + dy, z, W - .22, .16 + dy, z + .06, C.steel); for (let k = 0; k < 18; k++) { const x = .28 + k * .105; s += box(x, .16 + dy, z - .12, x + .08, .34 + dy, z + .16, k % 4 === 3 ? '#2446a6' : '#C9D0CC'); } }
  }
  s += box(W - .06, 0, .2, W, Dd, H, '#F2F4F2') + box(-.05, -.05, H, W + .05, Dd + .05, H + .1, '#d6dcd8');
  s += box(0, Dd + dd, .2, W, Dd + .05 + dd, H, kind === 'bk' ? '#EEF1EF' : C.white);
  const fr = sides(0, Dd + dd, W, Dd + .05 + dd, .2)[2].pl, HH = H - .2;
  if (fr.vis) {
    s += prect(fr, W - .3, HH * .45, W - .18, HH * .58, C.steel, .03, { sw: 0 });
    for (let v = 0; v < 3; v++) s += prect(fr, .3, .25 + v * .12, W - .6, .31 + v * .12, '#aab4af', .03, { sw: 0 });
    if (kind === 'bk') s += prect(fr, .4, HH * .55, 1.5, HH * .82, C.char, .03, { sw: .02 }) + prect(fr, .5, HH * .6, 1.4, HH * .77, '#24304f', .04, { sw: 0 });
    else s += prect(fr, .35, HH - .5, 1.0, HH - .2, '#f1f4f2', .03, { sw: .02 });
  }
  return { s, bb: [-.05, -.05, 0, W + .05, Dd + 2.1, H + .1] };
}
function miniSVG(cat, xp, t) {
  if (!MINI[cat]) return '';
  const keep = { az: V.az, el: V.el, cx: V.cx, cy: V.cy }, gr = GR, sp = SPH;
  GR = new Map(); SPH = new Set(); GP = 'm';
  const probe = MINI[cat](1, 0), bb = probe.bb;
  GR = new Map(); SPH = new Set();
  setView(38 * D, 26 * D, (bb[0] + bb[3]) / 2, (bb[1] + bb[4]) / 2);
  const out = MINI[cat](xp, t); let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (const x of [bb[0], bb[3]]) for (const y of [bb[1], bb[4]]) for (const z of [bb[2], bb[5]]) { const p = P(x, y, z); a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]); }
  const pw = (c - a) * .12, ph = (d - b) * .12;
  const res = `<svg viewBox="${r2(a - pw)} ${r2(b - ph)} ${r2(c - a + 2 * pw)} ${r2(d - b + 2 * ph)}" preserveAspectRatio="xMidYMid meet"><defs>${defsNow()}</defs>${out.s}</svg>`;
  GR = gr; SPH = sp; GP = ''; setView(keep.az, keep.el, keep.cx, keep.cy);
  return res;
}
/* ---------- app: camera, modes, flows, panels ---------- */
const $ = s => root.querySelector(s);
const svg = $('#em-scene'), stage = $('#em-stage'), panel = $('#em-panel'), tip = $('#em-tip'), dock = $('#em-dock'), crumb = $('#em-crumb'), readout = $('#em-readout');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
LAYERS.forEach(l => l.num = { brain: 1, gen: 2, store: 3, dist: 4, use: 5 }[l.k]);
Object.assign(S, { mode: 'overview', sel: null, xp: 0, xpT: 0, layered: false, lay: { use: 1, dist: 1, store: 1, gen: 1, brain: 1 }, layF: null, az: 45 * D, azT: 45 * D, el: 30 * D, elT: 30 * D, scen: 'zon', ems: true, soc: 62, sv: null, merge: 1, mergeT: 1, step: 0, drop: null, miniXp: 0, miniT: 1, miniAuto: true, miniClock: 0, links: [], t: 0, arrive: 1, clock: 0, opt: 0 });
S.sv = solve(SC.zon, true);
const cam = { x: 114, y: 70, z: 0, zoom: 1 }, camT = { ...cam };
let fitW = 300, VB = [0, 0, 300, 200];
const R = {};
const off = k => S.xp * (LI[k] || 0) * LGAP;
const LGAP_ = LGAP;

/* ---------- static ground ---------- */
function flat(x0, y0, x1, y1, z, col, o) { return facen([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], col, [0, 0, 1], o || { sw: 0 }); }
function drawBase() {
  let s = box(-6, -6, -5, 234, 146, 0, '#E3E7E4', { top: '#F5F8F5', sw: .15 });
  sides(-6, -6, 234, 146, -5).forEach((f, i) => {
    if (!f.pl.vis) return;
    s += pline(f.pl, 0, 1.5, f.len, 1.5, '#cdd4cf', .12, .03) + pline(f.pl, 0, 3.8, f.len, 3.8, '#f9fbf9', .1, .03);
    if (i === 2) { s += prect(f.pl, 206, 1.9, 228, 3.4, '#F8FAF8', .05, { sw: .06 }); for (let k = 0; k < 3; k++) s += pline(f.pl, 207.5, 2.35 + k * .4, 226.5 - k * 5, 2.35 + k * .4, '#aab4af', .1, .08); }
  });
  s += flat(0, 0, 228, 140, .01, C.mint, { sw: .1, stroke: '#d9ddd6' });
  s += flat(2, 2, 94, 62, .015, C.lawn) + flat(2, 76, 94, 138, .015, C.lawn) + flat(204, 2, 226, 62, .015, C.lawn) + flat(108, 126, 154, 138, .015, C.lawn) + flat(206, 76, 226, 138, .015, C.lawn);
  s += flat(8, 46, 40, 55.5, .02, '#E0E4E1', { sw: .06, stroke: '#cfd5d1' }) + flat(112, 39.5, 150, 49.5, .02, '#E0E4E1', { sw: .06, stroke: '#cfd5d1' }) + flat(112, 109.5, 146, 119.5, .02, '#E0E4E1', { sw: .06, stroke: '#cfd5d1' });
  for (const x of [16, 24, 32]) s += seg([[x, 47.9, .03], [x, 55.5, .03]], '#fff', .12);
  for (const x of [119.5, 126.5, 133.5, 140.5]) s += seg([[x, 41.9, .03], [x, 49.5, .03]], '#fff', .12);
  for (const x of [120, 128, 136]) s += seg([[x, 111.9, .03], [x, 119.5, .03]], '#fff', .12);
  s += flat(156, 78, 204, 128, .02, '#E5E9E6', { sw: .08, stroke: '#cdd4cf' });
  s += flat(0, 64, 228, 72, .03, C.road) + flat(98, 0, 106, 140, .03, C.road);
  for (let x = 2; x < 226; x += 6) if (x + 3 < 96 || x > 108) s += flat(x, 67.85, x + 3, 68.15, .04, '#fff');
  for (let y = 2; y < 138; y += 6) if (y + 3 < 62 || y > 74) s += flat(101.85, y, 102.15, y + 3, .04, '#fff');
  for (const y of [64, 72]) s += seg([[0, y, .04], [98, y, .04]], '#c9d0cc', .1) + seg([[106, y, .04], [228, y, .04]], '#c9d0cc', .1);
  for (const x of [98, 106]) s += seg([[x, 0, .04], [x, 64, .04]], '#c9d0cc', .1) + seg([[x, 72, .04], [x, 140, .04]], '#c9d0cc', .1);
  // ruler strips on the plinth border, ticks hanging from the inner edge
  const tk = '#a9b3ae';
  s += seg([[0, 140.7, .02], [228, 140.7, .02]], tk, .08) + seg([[228.7, 0, .02], [228.7, 140, .02]], tk, .08) + seg([[0, -.7, .02], [228, -.7, .02]], tk, .08) + seg([[-.7, 0, .02], [-.7, 140, .02]], tk, .08);
  for (let x = 0; x <= 228; x += 4) { const m = x % 20 === 0 ? 1.9 : 1.0; s += seg([[x, 140.7, .02], [x, 140.7 + m, .02]], tk, x % 20 === 0 ? .1 : .06) + seg([[x, -.7, .02], [x, -.7 - m, .02]], tk, .06); }
  for (let y = 0; y <= 140; y += 4) { const m = y % 20 === 0 ? 1.9 : 1.0; s += seg([[228.7, y, .02], [228.7 + m, y, .02]], tk, y % 20 === 0 ? .1 : .06) + seg([[-.7, y, .02], [-.7 - m, y, .02]], tk, .06); }
  for (const [x, y] of [[-3, -3], [231, -3], [231, 143], [-3, 143]]) s += hdisc(x, y, .02, .9, '#e9eeea', { stroke: '#b3bcb7', sw: .08 }) + hdisc(x, y, .03, .35, '#9aa5a0');
  s += box(6, 142.6, 0, 34, 145.4, .18, '#FAFBFA', { sw: .06 });
  for (let k = 0; k < 3; k++) s += seg([[8, 143.3 + k * .7, .2], [32 - k * 6, 143.3 + k * .7, .2]], '#aab4af', .12);
  return s;
}
function drawCables() {
  let d = '', dots = '';
  GE.forEach(([a, b]) => { const p = GN.get(a), q = GN.get(b); d += dP([[p[0], p[1], .06], [q[0], q[1], .06]]); });
  ADJ.forEach((n, k) => { if (n.length !== 2) { const p = GN.get(k); dots += dotAt(p[0], p[1], .06, n.length > 2 ? .32 : .22, '#7f93cf'); } });
  return `<path class="cab" d="${d}"/>${dots}`;
}
function sheet(L) {
  const z = 0; let s = `<g opacity=".92">${box(-3, -3, z - .8, 231, 143, z, '#FFFFFF', { top: '#FFFFFF', sw: .14 })}</g>`;
  s = s.replace(/fill="#ffffff"/g, 'fill="#ffffff" fill-opacity=".3"');
  s += seg([[-3, 143, z + .01], [231, 143, z + .01], [231, -3, z + .01]], FLOW, .2);
  const p = P(-3, 143, z), lab = `${L.num} · ${L.n}`;
  s += `<g transform="translate(${r2(p[0] - 2)} ${r2(p[1] + 3)})"><rect x="${-lab.length * 1.92 - 3}" y="-3.6" width="${lab.length * 1.92 + 3}" height="7.2" rx="3.6" fill="#fff" stroke="${FLOW}" stroke-width=".25"/><text x="-1.6" y="1.2" text-anchor="end" font-size="3.8" font-weight="600" fill="${FLOW_D}" >${lab}</text></g>`;
  return s;
}

/* ---------- render ---------- */
function ig(it) { return `<g class="it c-${it.cat}" data-i="${it.i}" data-l="${it.layer}">${it.draw()}</g>`; }
function render() {
  GR = new Map(); SPH = new Set(); GP = '';
  let h = `<g id="em-gBase">${drawBase()}</g>`;
  if (!S.layered) {
    h += `<g id="em-gCab" data-l="dist">${drawCables()}</g><g id="em-gFlow"></g>`;
    for (const it of sortItems(ITEMS.filter(i => !i.parent))) { h += ig(it); for (const k of it.kids) h += ig(k); }
  } else {
    for (const L of LAYERS) {
      if (L.k !== 'use') h += `<g class="sheet" data-l="${L.k}">${sheet(L)}</g>`;
      if (L.k === 'dist') h += `<g id="em-gCab" data-l="dist">${drawCables()}</g>`;
      h += sortItems(ITEMS.filter(i => i.layer === L.k)).map(ig).join('');
    }
    h += '<g id="em-gFlow"></g>';
  }
  h += '<g id="em-gFx"></g><g id="em-gDyn"></g><g id="em-gMk"></g>';
  svg.innerHTML = `<defs>${defsNow()}<linearGradient id="scan" x1="0" x2="1"><stop offset="0" stop-color="${FLOW}" stop-opacity="0"/><stop offset=".8" stop-color="${FLOW}" stop-opacity=".22"/><stop offset="1" stop-color="${FLOW}" stop-opacity=".5"/></linearGradient></defs>` + h;
  R.els = [...svg.querySelectorAll('[data-l]')].map(el => ({ el, it: el.dataset.i != null ? ITEMS[+el.dataset.i] : null, l: el.dataset.l }));
  R.rotors = [...svg.querySelectorAll('.rotor')]; R.fans = [...svg.querySelectorAll('.fan')];
  R.flow = $('#em-gFlow'); R.fx = $('#em-gFx'); R.dyn = $('#em-gDyn'); R.mk = $('#em-gMk'); R.cab = $('#em-gCab');
  const ac = CARS.find(c => c.arrive); R.arr = R.els.find(r => r.it === ac);
  classes(); tf(); drawLinks(); drawMarkers();
}
function focusCats() {
  if ((S.mode === 'components' || S.mode === 'anatomy') && S.sel) return new Set([S.sel]);
  return null;
}
function classes() {
  const f = focusCats(), lf = S.mode === 'anatomy' && !S.sel ? S.layF : null;
  svg.classList.toggle('focus', !!(f || lf));
  for (const r of R.els) {
    const on = r.it ? (f ? f.has(r.it.cat) : lf ? r.l === lf : true) : (lf ? r.l === lf : true);
    if (r.it) r.el.classList.toggle('on', on);
    r.el.classList.toggle('hidL', !S.lay[r.l]);
  }
  if (R.cab) R.cab.classList.toggle('on', !f || f.has('verdeelkast') || f.has('net'));
}
const SCAT = { pv: [0, 0, 11], wind: [6, -6, 8], opslag: [-9, -4, 7], laden: [-5, 8, 5], warmtepomp: [7, 7, 6], verdeelkast: [8, -2, 7], besturingskast: [-6, -9, 9], ems: [0, 11, 12], net: [9, 4, 6] };
function dropZ(it) {
  const g = { ctx: .1, net: .2, verdeelkast: .35, opslag: .8, gebouw: 1.2, warmtepomp: 1.7, laden: 1.9, pv: 2.3, wind: 2.5, besturingskast: 2.9, ems: 3.2 }[it.cat] || 0;
  const t = (S.t - S.drop - g - (it.i % 7) * .04) / .7; if (t >= 1) return 0; if (t <= 0) return 34;
  const e = 1 - Math.pow(1 - t, 3); return 34 * (1 - e);
}
function itemShift(it) {
  let dx = 0, dy = 0, dz = 0;
  if (S.drop != null) dz += dropZ(it);
  const sc = 1 - S.merge; if (sc > .001 && SCAT[it.cat]) { const v = SCAT[it.cat]; dx += v[0] * sc; dy += v[1] * sc; dz += v[2] * sc; }
  return [dx, dy, dz];
}
function tf() {
  for (const r of R.els) {
    let dx = 0, dy = 0, dz = off(r.l);
    if (r.it) { const v = itemShift(r.it); dx = v[0]; dy = v[1]; dz += v[2]; }
    const sx = dx * CA - dy * SA, sy = (dx * SA + dy * CA) * SE - dz * CE;
    r.el.setAttribute('transform', `translate(${r2(sx)} ${r2(sy)})`);
    if (r.el.classList.contains('sheet')) r.el.style.opacity = S.xp.toFixed(3);
  }
  if (R.cab) R.cab.style.opacity = S.drop != null ? Math.min(1, Math.max(0, (S.t - S.drop) / .6)).toFixed(2) : S.merge.toFixed(2);
}

/* ---------- links: power, data, heat, light ---------- */
const SUN = [92, -26, 64, 'gen'];
const VKN = [191, 101.8], VKF = [191, 102.2, 1.4, 'dist'];
const rt = (a, b) => route(a, b).map(p => [p[0], p[1], .3, 'dist']);
const toVK = a => rt(a, VKN).concat([VKF]);
const W = kw => Math.max(.16, Math.min(1.15, .16 + kw / 240)), SP = kw => Math.max(.6, Math.min(2.6, 2.6 - kw / 110));
const pw = (pts, kw, rev) => ({ k: 'p', pts, w: W(kw), sp: SP(kw), rev: !!rev });
const BLD = [
  { roof: [131, 20, 25.2], edge: [150, 26.7], h: 24, face: [150.8, 26.7, 1.2], node: [153.2, 26.7], wall: [150, 22, 2] },
  { roof: [180, 22, 16.2], edge: [170, 38], h: 15, face: [170, 38.7, 1.2], node: [171.7, 39.4], wall: [176, 38, 2] },
  { roof: [131, 92, 14.2], edge: [146, 92.7], h: 13, face: [146.8, 92.7, 1.2], node: [149.5, 92.7], wall: [146, 98, 2] }];
const RCAB = [{ node: [94.1, 53], face: [94, 53, 1.1, 'dist'] }, { node: [94.1, 98.5], face: [94, 98.5, 1.1, 'dist'] }];
const houseCab = h => RCAB[h.y0 < 50 ? 0 : 1];
function pvRiser(b) { return [[...b.roof, 'gen'], [b.edge[0], b.edge[1], b.h + .3, 'gen'], [b.edge[0], b.edge[1], 1.3, 'dist'], [...b.face, 'dist']]; }
function houseRiser(h) { const yr = (h.ym + h.wall) / 2; return [[h.xc, yr, (h.h + h.zr) / 2 + .35, 'gen'], [h.xc, h.wall, h.h - .1, 'gen'], [h.xc, h.wall, .3, 'dist']].concat(rt([h.xc, h.wall], houseCab(h).node)).concat([houseCab(h).face]); }
const windL = t => [[t.x, t.y, 43.5, 'gen'], [t.x, t.y, 1.5, 'gen'], [215.8, t.y, .3, 'dist']].concat(toVK([215.8, t.y]));
const batL = b => rt(VKN, [172.8, b.y0 + 2.25]).concat([[172.5, b.y0 + 2.25, 2.2, 'store']]);
const gridL = () => [[216, 112, 24.5, 'dist'], [216, 112, 1, 'dist'], [213.6, 112, .3, 'dist']].concat(rt([213.6, 112], [200.2, 86])).concat([[200, 86, 2, 'dist'], [195, 90, 2, 'dist']]).concat(toVK([195, 90.2]));
const chL = c => rt(VKN, [c.xc, c.yc - .4]).concat([[c.xc, c.yc, 1.0, 'use']]);
const occupied = c => CARS.some(k => Math.abs(k.xc - c.xc) < .1 && Math.abs(k.y0 - c.yc) < 3 && (!k.arrive || S.arrive > .99));
const hpEnd = h => [h.hp[0], h.y0 < 20 || (h.y0 > 50 && h.y0 < 90) ? h.hp[1] + .45 : h.hp[1] - .45];
const hpL = h => rt(houseCab(h).node, hpEnd(h)).concat([[h.hp[0], h.hp[1], .9, 'use']]);
const HPB = [{ from: BLD[1].node, end: [183, 42.7], at: [183, 41.6, 1.6, 'use'], heat: [[183, 40.2, 1.2, 'use'], [183, 38, 2.2, 'use']] }, { from: BLD[2].node, end: [121, 108.2], at: [121, 107.4, 1.6, 'use'], heat: [[121, 105.6, 1.2, 'use'], [121, 104, 2.2, 'use']] }];
const EMSA = [177.2, 113.2, 10.2, 'brain'], BKA = [178.5, 103.2, 2.9, 'brain'];
const TGT = [[131, 20, 25.2, 'gen'], [180, 22, 16.2, 'gen'], [131, 92, 14.2, 'gen'], [56, 11, 8.5, 'gen'], [35, 108, 8.5, 'gen'], [218, 30, 44, 'gen'], [165, 84.2, 5, 'store'], [165, 90.4, 5, 'store'], [165, 96.6, 5, 'store'], [130, 41.3, 2, 'use'], [24, 47.5, 2, 'use'], [128, 111.3, 2, 'use'], [182.5, 41.3, 2.5, 'use'], [120.5, 106.7, 2.4, 'use'], [191, 103.2, 2.9, 'dist'], [178.5, 103.2, 2.9, 'brain'], [195, 86, 4.9, 'dist']];
function arc(a, b, lift) { const d = Math.hypot(a[0] - b[0], a[1] - b[1]); return { k: 'd', q: [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.max(a[2], b[2]) + lift + d * .16, a[3]], b], fx: 1 }; }
const emsArcs = () => TGT.map(t => arc(EMSA, t, 6));
const bkArcs = () => [[191, 103.2, 2.9, 'dist'], [165, 84.2, 5, 'store'], [165, 90.4, 5, 'store'], [165, 96.6, 5, 'store'], [182.5, 41.3, 2.5, 'use'], [120.5, 106.7, 2.4, 'use'], [130, 41.3, 2, 'use'], [24, 47.5, 2, 'use'], [128, 111.3, 2, 'use'], [195, 86, 4.9, 'dist'], [177.2, 113.2, 3.3, 'brain'], [151.9, 26.7, 2, 'dist'], [169.8, 39.4, 2, 'dist'], [148.1, 92.7, 2, 'dist'], [92.8, 53, 2, 'dist'], [92.8, 98.5, 2, 'dist']].map(t => arc(BKA, t, 2.5));

function simLinks(r, scale = 1, arcs = true) {
  const L = [], k = scale;
  const pvS = [.3, .3, .15], bS = [.32, .3, .18];
  BLD.forEach((b, i) => {
    const pv = r.pv * pvS[i], use = r.bld * bS[i], net = pv - use;
    if (pv > 4) L.push({ ...pw(pvRiser(b), pv * k), fx: 1 });
    L.push(pw([...pvRiser(b).slice(3)].concat(toVK(b.node)), Math.abs(net) * k, net < 0));
  });
  RCAB.forEach((c, i) => { const pv = r.pv * .125, use = r.bld * .1, net = pv - use; L.push(pw([c.face].concat(toVK(c.node)), Math.abs(net) * k, net < 0)); });
  HOUSES.forEach((h, i) => { if (i % 2 === 0 && r.pv > 30) L.push({ ...pw(houseRiser(h), r.pv * .02 * k), fx: 1 }); });
  if (r.wind > 2) TURBINES.forEach(t => L.push(pw(windL(t), r.wind / 3 * k)));
  if (Math.abs(r.bat) > 2) BAT.forEach(b => L.push(pw(batL(b), Math.abs(r.bat) / 3 * k, r.bat < 0)));
  if (Math.abs(r.grid) > 2) { const g = pw(gridL(), Math.abs(r.grid) * k, r.grid < 0); g.warn = r.over; L.push(g); }
  const occ = CHARGERS.filter(occupied);
  if (r.ev > 2) occ.forEach(c => L.push(pw(chL(c), r.ev / occ.length * k * 2)));
  HPB.forEach(h => L.push(pw(rt(VKN, h.from).concat(rt(h.from, h.end)).concat([h.at]), r.hp * .3 * k)));
  if (arcs && S.ems) L.push(...emsArcs());
  return L;
}
function focusLinks(c) {
  const L = [];
  if (c === 'pv') {
    BLD.forEach(b => { L.push({ ...pw(pvRiser(b), 70), fx: 1 }); L.push(pw([...pvRiser(b).slice(3)].concat(toVK(b.node)), 70)); });
    HOUSES.forEach(h => L.push({ ...pw(houseRiser(h), 14), fx: 1 }));
    RCAB.forEach(c2 => L.push(pw([c2.face].concat(toVK(c2.node)), 40)));
    const sun = SUN;
    BLD.forEach(b => L.push({ k: 'r', pts: [sun, [...b.roof, 'gen']], fx: 1 }));
    HOUSES.forEach((h, i) => { if (i % 2) L.push({ k: 'r', pts: [sun, [h.xc, (h.ym + h.wall) / 2, h.zr - 1, 'gen']], fx: 1 }); });
  } else if (c === 'laden') {
    CHARGERS.forEach(ch => L.push(pw(chL(ch), occupied(ch) ? 45 : 6)));
  } else if (c === 'opslag') {
    const ch = (S.clock % 9) < 4.5;
    if (ch) { BLD.forEach(b => { L.push({ ...pw(pvRiser(b), 60), fx: 1 }); L.push(pw([...pvRiser(b).slice(3)].concat(toVK(b.node)), 60)); }); TURBINES.forEach(t => L.push(pw(windL(t), 50))); BAT.forEach(b => L.push(pw(batL(b), 60))); }
    else { BAT.forEach(b => L.push(pw(batL(b), 60, true))); BLD.forEach(b => L.push(pw([...pvRiser(b).slice(3)].concat(toVK(b.node)), 50, true))); CHARGERS.filter(occupied).forEach(ch2 => L.push(pw(chL(ch2), 30))); }
  } else if (c === 'warmtepomp') {
    HOUSES.forEach(h => { L.push(pw(hpL(h), 10)); L.push({ k: 'h', pts: [[h.hp[0] - .9, h.hp[1], .9, 'use'], [h.x1 + .02, h.hp[1], 1.6, 'use']], fx: 1 }); });
    HPB.forEach(h => { L.push(pw(rt(VKN, h.from).concat(rt(h.from, h.end)).concat([h.at]), 50)); L.push({ k: 'h', pts: h.heat, fx: 1 }); });
    RCAB.forEach(c2 => L.push(pw(toVK(c2.node).reverse(), 25)));
  } else if (c === 'verdeelkast') {
    BAT.forEach(b => L.push(pw(batL(b), 40))); L.push(pw(gridL(), 60, true));
    BLD.forEach(b => { L.push(pw(toVK(b.node).reverse(), 50)); L.push(pw([[...b.face, 'dist'], [b.wall[0], b.wall[1], 2, 'use']], 30)); });
    RCAB.forEach(c2 => L.push(pw(toVK(c2.node).reverse(), 40)));
    L.push(pw(rt(VKN, [178.5, 101.8]).concat([[178.5, 102.2, 1.4, 'brain']]), 10));
  } else if (c === 'besturingskast') { L.push(...bkArcs()); }
  else if (c === 'ems') { L.push(...emsArcs(), ...simLinks(solve(SC.zon, true), .7, false)); }
  else if (c === 'gebouw') { L.push(...simLinks(solve(SC.zon, true), .8, false).filter(l => !l.fx)); }
  else if (c === 'wind') { TURBINES.forEach(t => L.push(pw(windL(t), 60))); }
  else if (c === 'net') { L.push(pw(gridL(), 90)); }
  return L;
}
function computeLinks() {
  let L = [];
  const m = S.mode;
  if ((m === 'components' || m === 'anatomy') && S.sel) L = focusLinks(S.sel);
  else if (m === 'ems') L = simLinks(solve(SC[S.scen], S.ems), 1, true);
  else L = simLinks(solve(SC.zon, true), .75, false);
  S.links = L.filter(l => { const ps = l.pts || l.q; return ps.every(p => S.lay[p[3]]); });
  drawLinks();
}
function pp(p) { const z = p[2] + off(p[3]); return P(p[0], p[1], z); }
function linkD(l) {
  if (l.q) { const a = pp(l.q[0]), c = pp(l.q[1]), b = pp(l.q[2]); return `M${r2(a[0])} ${r2(a[1])}Q${r2(c[0])} ${r2(c[1])} ${r2(b[0])} ${r2(b[1])}`; }
  return l.pts.map((p, i) => { const q = pp(p); return (i ? 'L' : 'M') + r2(q[0]) + ' ' + r2(q[1]); }).join('');
}
function drawLinks() {
  if (!R.flow) return;
  let f = '', x = '';
  for (const l of S.links) {
    const d = linkD(l); let s = '';
    if (l.k === 'p') {
      const e0 = pp(l.pts[0]), e1 = pp(l.pts[l.pts.length - 1]);
      s = `<path class="fu${l.warn ? ' fx-warn' : ''}" d="${d}" stroke-width="${r2(l.w * 2.4)}"${l.warn ? ' style="stroke:${WARN};opacity:1"' : ''}/><path class="fl${l.rev ? ' rev' : ''}" d="${d}" stroke-width="${r2(l.w)}" style="--sp:${r2(l.sp)}s"/><circle cx="${r2(e0[0])}" cy="${r2(e0[1])}" r="${r2(l.w * .9)}" fill="${FLOW_D}"/><circle cx="${r2(e1[0])}" cy="${r2(e1[1])}" r="${r2(l.w * .9)}" fill="${FLOW_D}"/>`;
    } else if (l.k === 'd') { const b = pp(l.q[2]); s = `<path class="fd" d="${d}"/><circle cx="${r2(b[0])}" cy="${r2(b[1])}" r=".55" fill="#fff" stroke="${FLOW_D}" stroke-width=".25"/>`; }
    else if (l.k === 'h') s = `<path class="fh" d="${d}"/>`;
    else if (l.k === 'r') s = `<path class="fr" d="${d}"/>`;
    else if (l.k === 'b') { const e = pp(l.pts[l.pts.length - 1]); s = `<path class="brk" d="${d}"/><circle cx="${r2(e[0])}" cy="${r2(e[1])}" r=".7" fill="#fff" stroke="#9AA5A0" stroke-width=".22"/>`; }
    (l.fx || S.layered ? (x += s) : (f += s));
  }
  if ((S.mode === 'components' || S.mode === 'anatomy') && S.sel === 'pv') { const p = pp(SUN); x += `<circle cx="${r2(p[0])}" cy="${r2(p[1])}" r="9" fill="#F8E5C8" opacity=".8"/><circle cx="${r2(p[0])}" cy="${r2(p[1])}" r="5" fill="#E8A13F"/>`; }
  R.flow.innerHTML = f; R.fx.innerHTML = x;
}

/* ---------- markers ---------- */
function mkPos(c) { const a = CAT[c].mk; let dx = 0, dy = 0, dz = 0; const sc = 1 - S.merge; if (sc > .001 && SCAT[c]) { dx = SCAT[c][0] * sc; dy = SCAT[c][1] * sc; dz = SCAT[c][2] * sc; } return P(a[0] + dx, a[1] + dy, a[2] + dz + off(a[3]) + 2.2); }
function drawMarkers() {
  if (!R.mk) return;
  R.mk.innerHTML = ORDER.map(c => `<g class="mk${S.sel === c ? ' sel' : ''}${S.lay[CAT[c].mk[3]] ? '' : ' hidL'}" data-c="${c}" tabindex="0" role="button" aria-label="${CAT[c].n}"><circle class="pulse" r="10" fill="${MK}" opacity=".45"/><circle r="10" fill="${MKW}"/><circle r="10" fill="none" stroke="${MK}" stroke-opacity=".35" stroke-width="1"/><circle class="core" r="5.6" fill="${MK}"/><circle r="2" fill="#fff"/>${S.sel === c ? `<circle r="13.5" fill="none" stroke="${INK}" stroke-width="1.5"/>` : ''}</g>`).join('');
  R.mks = [...R.mk.querySelectorAll('.mk')];
  placeMarkers();
}
function placeMarkers() {
  if (!R.mks) return; const k = VB[2] / Math.max(1, svg.clientWidth);
  R.mks.forEach(m => { const p = mkPos(m.dataset.c); m.setAttribute('transform', `translate(${r2(p[0])} ${r2(p[1])}) scale(${(k).toFixed(4)})`); });
}

/* ---------- camera ---------- */
function bounds(xp) {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  const pts = [];
  for (const x of [-6, 234]) for (const y of [-6, 146]) { pts.push([x, y, -5], [x, y, 0]); }
  pts.push([218, 10, 60 + xp * LI.gen * LGAP], [218, 50, 60 + xp * LI.gen * LGAP], [216, 112, 34 + xp * LI.dist * LGAP], [131, 20, 26 + xp * LI.gen * LGAP]);
  if (xp > 0) for (const x of [-3, 231]) for (const y of [-3, 143]) pts.push([x, y, xp * 4 * LGAP + 12]);
  pts.forEach(p => { const q = P(p[0], p[1], p[2]); a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); });
  return [a, b, c, d];
}
function fit() {
  const bb = bounds(S.xpT), Wp = svg.clientWidth || 800, Hp = svg.clientHeight || 600, asp = Wp / Hp;
  const bw = bb[2] - bb[0], bh = (bb[3] - bb[1]) * 1.12;
  fitW = Math.max(bw * 1.1, bh * asp);
  const cx = (bb[0] + bb[2]) / 2, cy = (bb[1] + bb[3]) / 2 + (bb[3] - bb[1]) * .03;
  return [V.cx + cx * CA + (cy / SE) * SA, V.cy - cx * SA + (cy / SE) * CA, 0];
}
const homeZ = () => (svg.clientWidth || 800) < 600 ? 1.32 : 1;
function camHome(z = homeZ()) { S.userCam = false; const c = fit(); Object.assign(camT, { x: c[0], y: c[1], z: 0, zoom: z }); }
function camTo(a, zoom) { Object.assign(camT, { x: a[0], y: a[1], z: a[2] + (S.xpT ? (LI[a[3]] || 0) * LGAP : 0), zoom }); }
function applyVB() {
  const Wp = svg.clientWidth || 800, Hp = svg.clientHeight || 600, w = fitW / cam.zoom, h = w * Hp / Wp, c = P(cam.x, cam.y, cam.z);
  VB = [c[0] - w / 2, c[1] - h / 2, w, h];
  svg.setAttribute('viewBox', VB.map(r2).join(' '));
  placeMarkers();
}
function panBy(dxPx, dyPx) {
  const k = VB[2] / (svg.clientWidth || 800), du = -dxPx * k, dv = -dyPx * k;
  const wx = du * CA + (dv / SE) * SA, wy = -du * SA + (dv / SE) * CA;
  cam.x += wx; cam.y += wy; camT.x = cam.x; camT.y = cam.y; S.userCam = true;
}
function zoomAt(f, px, py) {
  const nz = Math.max(.6, Math.min(7, camT.zoom * f)); f = nz / camT.zoom;
  if (px != null) { const Wp = svg.clientWidth, Hp = svg.clientHeight, dx = px - Wp / 2, dy = py - Hp / 2; const k = VB[2] / Wp; const du = dx * k * (1 - 1 / f), dv = dy * k * (1 - 1 / f); camT.x += du * CA + (dv / SE) * SA; camT.y += -du * SA + (dv / SE) * CA; }
  camT.zoom = nz; S.userCam = true;
}

/* ---------- interaction ---------- */
let ptrs = new Map(), drag = null, hovC = null;
function catOf(t) {
  const m = t.closest && t.closest('.mk'); if (m) return m.dataset.c;
  const it = t.closest && t.closest('.it'); if (it) { const c = ITEMS[+it.dataset.i].cat; return c === 'ctx' ? null : c; }
  return null;
}
function setHover(c, e) {
  if (c !== hovC) {
    svg.querySelectorAll('.it.hov').forEach(el => el.classList.remove('hov'));
    if (c) svg.querySelectorAll('.it.c-' + c).forEach(el => el.classList.add('hov'));
    hovC = c;
  }
  if (c && e) {
    const d = CAT[c] || CTX[c], r = stage.getBoundingClientRect();
    tip.innerHTML = `${d.short ? d.short + ' · ' : ''}${d.n}<small>${d.role}</small>`; tip.style.left = (e.clientX - r.left) + 'px'; tip.style.top = (e.clientY - r.top) + 'px'; tip.classList.add('on');
  } else tip.classList.remove('on');
}
svg.addEventListener('pointerdown', e => {
  svg.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  drag = { x: e.clientX, y: e.clientY, moved: false, orbit: e.button === 2 || e.shiftKey || e.altKey, t: e.target, pinch: ptrs.size === 2 ? pinchState() : null };
});
function pinchState() { const [a, b] = [...ptrs.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), z: camT.zoom }; }
svg.addEventListener('pointermove', e => {
  if (!drag) { setHover(catOf(e.target), e); return; }
  const prev = ptrs.get(e.pointerId); if (!prev) return;
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 2) { if (!drag.pinch) drag.pinch = pinchState(); const st = pinchState(); camT.zoom = Math.max(.6, Math.min(7, drag.pinch.z * st.d / drag.pinch.d)); drag.moved = true; panBy((e.clientX - prev.x) / 2, (e.clientY - prev.y) / 2); return; }
  const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
  if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5) return;
  if (!drag.moved) { drag.moved = true; svg.classList.add('drag'); setHover(null); }
  if (drag.orbit) { S.azT -= dx * .006; S.elT = Math.max(16 * D, Math.min(56 * D, S.elT + dy * .004)); }
  else panBy(dx, dy);
});
function endPtr(e) {
  ptrs.delete(e.pointerId);
  if (!drag) return;
  if (!drag.moved && ptrs.size === 0) { const c = catOf(drag.t); if (c) pick(c); }
  if (ptrs.size === 0) { drag = null; svg.classList.remove('drag'); }
}
svg.addEventListener('pointerup', endPtr); svg.addEventListener('pointercancel', endPtr);
svg.addEventListener('pointerleave', () => { if (!drag) setHover(null); });
svg.addEventListener('contextmenu', e => e.preventDefault());
svg.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); const r = svg.getBoundingClientRect(); zoomAt(Math.exp(-e.deltaY * .0016), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
svg.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.mk')) { e.preventDefault(); pick(e.target.closest('.mk').dataset.c); } });
root.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input,textarea')) return;
  const k = e.key;
  if (k === 'Escape') { if (S.sel) back(); else setMode('overview'); }
  else if (k === '+' || k === '=') zoomAt(1.25); else if (k === '-') zoomAt(.8);
  else if (k === 'q' || k === '[') S.azT -= Math.PI / 4; else if (k === 'e' || k === ']') S.azT += Math.PI / 4;
  else if (k.startsWith('Arrow') && e.target === svg) { e.preventDefault(); panBy(k === 'ArrowLeft' ? 60 : k === 'ArrowRight' ? -60 : 0, k === 'ArrowUp' ? 60 : k === 'ArrowDown' ? -60 : 0); }
});
$('#em-zin').onclick = () => zoomAt(1.35); $('#em-zout').onclick = () => zoomAt(1 / 1.35);
$('#em-rl').onclick = () => S.azT -= Math.PI / 4; $('#em-rr').onclick = () => S.azT += Math.PI / 4;
$('#em-home').onclick = () => { S.azT = 45 * D + Math.round((S.azT - 45 * D) / (2 * Math.PI)) * 2 * Math.PI; S.elT = (S.mode === 'anatomy' ? 24 : 30) * D; homeAfterTurn = true; };
let homeAfterTurn = false;
const dial = $('#em-dial');
function drawDial() { const a = S.az; let s = '<circle cx="22" cy="22" r="17" fill="none" stroke="#E2E7E3" stroke-width="1"/>'; for (let i = 0; i < 24; i++) { const t = i / 24 * Math.PI * 2, r0 = i % 6 ? 18 : 16; s += `<line x1="${22 + Math.cos(t) * r0}" y1="${22 + Math.sin(t) * r0}" x2="${22 + Math.cos(t) * 20}" y2="${22 + Math.sin(t) * 20}" stroke="#aab3ae" stroke-width="${i % 6 ? .7 : 1.2}"/>`; } s += `<g transform="rotate(${r2(a / D - 45)} 22 22)"><path d="M22 7l3.2 6h-6.4z" fill="${MK}"/><circle cx="22" cy="22" r="7.5" fill="#fff" stroke="#121a3a" stroke-width="1.2"/><path d="M22 17.5l3.9 2.25v4.5L22 26.5l-3.9-2.25v-4.5z" fill="none" stroke="#121a3a" stroke-width="1"/></g>`; $('#em-dialsvg').innerHTML = s; dial.setAttribute('aria-valuenow', Math.round(((a / D) % 360 + 360) % 360)); }
let dialDrag = null;
dial.addEventListener('pointerdown', e => { dial.setPointerCapture(e.pointerId); const r = dial.getBoundingClientRect(); dialDrag = { a0: Math.atan2(e.clientY - r.top - 22, e.clientX - r.left - 22), az0: S.azT }; });
dial.addEventListener('pointermove', e => { if (!dialDrag) return; const r = dial.getBoundingClientRect(), a = Math.atan2(e.clientY - r.top - 22, e.clientX - r.left - 22); let d = a - dialDrag.a0; S.azT = dialDrag.az0 + d; });
dial.addEventListener('pointerup', () => dialDrag = null);
dial.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { S.azT -= 15 * D; e.preventDefault(); } if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { S.azT += 15 * D; e.preventDefault(); } });

/* ---------- state changes ---------- */
function pick(c) {
  if (S.mode === 'ems' || S.mode === 'overview') setMode('components', true);
  S.sel = c; S.userCam = true; S.miniT = 1; S.miniXp = 0; S.miniAuto = true; S.miniClock = 0; S.clock = 0;
  if (c === 'laden') S.arrive = 0;
  const a = (CAT[c] || {}).mk || { gebouw: [131, 60, 8, 'use'], wind: [218, 30, 30, 'gen'], net: [205, 98, 8, 'dist'] }[c];
  camTo(c === 'pv' ? [118, 30, 14, 'gen'] : c === 'warmtepomp' ? [128, 62, 2, 'use'] : c === 'ems' || c === 'besturingskast' ? [160, 85, 4, 'brain'] : a, c === 'wind' ? 1.6 : c === 'pv' ? 1.45 : c === 'warmtepomp' ? 1.35 : c === 'ems' || c === 'besturingskast' ? 1.4 : 2.1);
  if (S.mode === 'anatomy') camT.zoom = 1.5;
  refresh();
}
function back() { S.sel = null; S.arrive = 1; camHome(); refresh(); }
function setMode(m, keepCam) {
  const was = S.mode; S.mode = m; S.sel = null; S.layF = null; S.arrive = 1;
  S.xpT = m === 'anatomy' ? 1 : 0; S.elT = (m === 'anatomy' ? 24 : 30) * D;
  if (m === 'anatomy' && !S.layered) { S.layered = true; render(); }
  if (m !== 'anatomy') LAYERS.forEach(l => S.lay[l.k] = 1);
  if (!keepCam) camHome();
  refresh(); if (was !== m) panel.scrollTop = 0;
}
function refresh() {
  root.querySelectorAll('.em-tab').forEach(t => t.setAttribute('aria-selected', String(t.dataset.mode === S.mode)));
  classes(); tf(); computeLinks(); drawMarkers(); renderPanel(); renderDock(); renderCrumb(); updateReadout();
}
function renderDock() {
  const show = ['overview', 'components', 'anatomy'].includes(S.mode);
  dock.style.display = show ? '' : 'none';
  if (show) dock.innerHTML = ORDER.map(c => `<button class="em-chip" data-c="${c}" aria-pressed="${S.sel === c}"><i></i>${CAT[c].short || CAT[c].n}</button>`).join('');
}
dock.addEventListener('click', e => { const b = e.target.closest('.em-chip'); if (b) (S.sel === b.dataset.c ? back() : pick(b.dataset.c)); });
function renderCrumb() {
  let s = `<button data-act="go" data-v="overview">De wijk</button>`;
  if (S.mode !== 'overview') s += `<i>›</i>` + (S.sel ? `<button data-act="go" data-v="${S.mode}">${MODES[S.mode]}</button>` : `<b>${MODES[S.mode]}</b>`);
  if (S.sel) s += `<i>›</i><b>${(CAT[S.sel] || CTX[S.sel]).short || (CAT[S.sel] || CTX[S.sel]).n}</b>`;
  crumb.innerHTML = s;
}
crumb.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) setMode(b.dataset.v); });
root.querySelectorAll('.em-tab').forEach(t => t.onclick = () => setMode(t.dataset.mode));
$('#em-reset').onclick = () => { S.azT = 45 * D; S.scen = 'zon'; S.ems = true; S.soc = 62; LAYERS.forEach(l => S.lay[l.k] = 1); setMode('overview'); };
const fmt = n => (Math.round(n) || 0).toLocaleString('nl-NL');
function updateReadout() {
  const m = S.mode; let a = '', b = '';
  if (m === 'ems') { const r = solve(SC[S.scen], S.ems); a = r.grid >= 0 ? `Net ${fmt(r.grid)} / ${CAPKW} kW` : `Teruglevering ${fmt(-r.grid)} kW`; b = 'gesimuleerd · indicatief'; }
  else if (m === 'anatomy') { a = `${LAYERS.filter(l => S.lay[l.k]).length} van 5 lagen zichtbaar`; b = `${Math.round(S.xp * 100)}% uit elkaar`; }
  else { a = '7 onderdelen · 1 systeem'; b = `aanzicht ${Math.round(((S.az / D) % 360 + 360) % 360)}° · zoom ${cam.zoom.toFixed(1).replace('.', ',')}×`; }
  readout.innerHTML = `${a}<small>${b}</small>`;
}
/* ---------- panels ---------- */
const legend = `<div class="legend">
<div><svg viewBox="0 0 44 14"><path d="M2 7H42" stroke="${FLOW_U}" stroke-width="7" stroke-linecap="round"/><path d="M2 7H42" stroke="${FLOW}" stroke-width="3" stroke-dasharray="6 8" stroke-linecap="round"/></svg><span>Stroom: hoe dikker, hoe meer</span></div>
<div><svg viewBox="0 0 44 14"><path d="M2 10Q22 -2 42 10" fill="none" stroke="${FLOW_D}" stroke-width="2.4" stroke-dasharray=".1 6" stroke-linecap="round"/></svg><span>Data: stuursignalen</span></div>
<div><svg viewBox="0 0 44 14"><path d="M2 7H42" stroke="${CABLE}" stroke-width="2" stroke-dasharray=".1 4" stroke-linecap="round"/></svg><span>Kabels in de grond</span></div>
<div><svg viewBox="0 0 44 14"><circle cx="22" cy="7" r="6.5" fill="${MKW}"/><circle cx="22" cy="7" r="3.6" fill="${MK}"/><circle cx="22" cy="7" r="1.3" fill="#fff"/></svg><span>Een onderdeel: klik erop om het open te maken</span></div></div>`;
const bul = a => `<ul class="b">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
function renderPanel() {
  const m = S.mode; let h = '';
  if (m === 'overview') h = `<h2>Eén systeem, veel radertjes.</h2>
<p class="lead">Zonnedaken, windturbines, batterijen, laadpalen en warmtepompen werken hier niet elk voor zich. Ze delen één kabelnet en één regelaar, en halen samen meer uit één netaansluiting.</p>
<div class="qs">
<button data-act="go" data-v="components"><em>1</em><div><b>Waar bestaat het uit?</b><span>Zes onderdelen en een regelaar</span></div></button>
<button data-act="go" data-v="anatomy"><em>2</em><div><b>Hoe zit het in elkaar?</b><span>Haal het uit elkaar in vijf lagen</span></div></button>
<button data-act="go" data-v="ems"><em>3</em><div><b>Wat doet de regelaar?</b><span>Drie situaties, met en zonder</span></div></button></div>
<h3>Zo lees je het model</h3>${legend}
<p class="note">Een illustratief model van een verzonnen wijk. De vermogens zijn voorbeelden, geen metingen.</p>`;
  else if (m === 'components' && !S.sel) h = `<h2>De onderdelen</h2><p class="lead">Zes onderdelen en een regelaar. Kies er een hier, in het model of in de balk onderaan.</p><div class="clist">${ORDER.map(c => `<button data-act="sel" data-v="${c}"><i></i><div><b>${CAT[c].n}</b><span>${CAT[c].role}</span></div><em>›</em></button>`).join('')}</div><h3>Ook in het model</h3><div class="links">${Object.keys(CTX).map(c => `<button data-act="sel" data-v="${c}">${CTX[c].n}</button>`).join('')}</div>`;
  else if ((m === 'components' || m === 'anatomy') && S.sel) h = m === 'anatomy' ? anatomyPanel() : detailPanel(S.sel);
  else if (m === 'anatomy') h = anatomyPanel();
  else if (m === 'ems') h = emsPanel();
  panel.innerHTML = h;
  if (m === 'ems') { gaugeUpdate(true); barsUpdate(); }
}
function detailPanel(c) {
  const d = CAT[c];
  if (!d) { const x = CTX[c]; return `<h2>${x.n}</h2><div class="role">${x.role}</div><p class="lead">${x.sys}</p>${c === 'net' ? '<p>Meer doen binnen dezelfde netaansluiting is waar het om draait: de regelaar en de batterijen houden de vraag op het net onder de grens.</p><div class="row"><button class="btn pri" data-act="go" data-v="ems">Bekijk het in de simulatie</button></div>' : ''}<div class="row"><button class="btn" data-act="back">← Whole system</button></div>`; }
  const i = ORDER.indexOf(c), nx = ORDER[(i + 1) % ORDER.length];
  return `<h2>${d.n}</h2><div class="role">${d.role}</div><p class="lead">${d.sys}</p>
<div class="mini"><div class="mt"><button data-act="mx" data-v="0" aria-pressed="${!S.miniAuto && S.miniT === 0}">Samen</button><button data-act="mx" data-v="1" aria-pressed="${!S.miniAuto && S.miniT === 1}">Uit elkaar</button></div><div id="em-miniv">${miniSVG(c, S.miniXp, S.t)}</div></div>
<p class="cap">${d.cap}</p>
<h3>Wat het doet</h3>${bul(d.b)}
<h3>In het model</h3><p>${d.anim}</p>
<h3>Verbonden met</h3><div class="links">${d.links.map(l => `<button data-act="sel" data-v="${l}"><i></i>${CAT[l].short || CAT[l].n}</button>`).join('')}</div>
<div class="row">${c === 'ems' ? '<button class="btn pri" data-act="go" data-v="ems">Start de simulatie</button>' : ''}<button class="btn" data-act="back">← Whole system</button><button class="btn${c === 'ems' ? '' : ' pri'}" data-act="sel" data-v="${nx}">Volgende: ${CAT[nx].short || CAT[nx].n} →</button></div>`;
}
function anatomyPanel() {
  const rows = [...LAYERS].sort((a, b) => a.num - b.num).map(l => `<div class="lay${S.layF === l.k ? ' act' : ''}" data-act="layf" data-v="${l.k}"><em>${l.num}</em><div><b>${l.n}</b><span>${l.d}</span></div><input type="checkbox" class="sw" data-lay="${l.k}" ${S.lay[l.k] ? 'checked' : ''} aria-label="Laag ${l.n.toLowerCase()} tonen"></div>`).join('');
  let sel = '';
  if (S.sel) { const d = CAT[S.sel] || CTX[S.sel]; sel = `<h3>${d.n}</h3><div class="role">${d.role}</div><p>${d.sys}</p>${CAT[S.sel] ? `<p class="cap">Verbonden met: ${CAT[S.sel].links.map(l => CAT[l].short || CAT[l].n).join(', ')}. De lijnen tussen de lagen laten zien hoe.</p><div class="row"><button class="btn" data-act="detail" data-v="${S.sel}">Meer over dit onderdeel</button><button class="btn" data-act="desel">Selectie wissen</button></div>` : ''}`; }
  return `<h2>Uit elkaar</h2><p class="lead">Vijf lagen, één systeem. Til ze van elkaar en zie hoe stroom en data ertussen lopen.</p>
<div class="row" style="margin-top:4px"><button class="btn pri" data-act="explode">${S.xpT ? 'Weer in elkaar zetten' : 'Uit elkaar halen'}</button></div>
<div class="em-layers">${rows}</div><p class="cap">Klik op een laag om hem uit te lichten, of zet lagen aan en uit. Klik op een onderdeel in het model om zijn verbindingen te volgen.</p>${sel}`;
}
function emsPanel() {
  const r = solve(SC[S.scen], S.ems);
  return `<h2>De regelaar</h2><p class="lead">Het energiemanagementsysteem (EMS) overziet opwek, opslag en verbruik tegelijk, en beslist steeds opnieuw waar de stroom heen gaat.</p>
<div class="seg" role="group" aria-label="Situatie">${Object.keys(SC).map(k => `<button data-act="scen" data-v="${k}" aria-pressed="${S.scen === k}">${SC[k].n}</button>`).join('')}</div>
<div class="tog"><div>Regelaar<span>Zet hem uit en kijk wat er gebeurt</span></div><input type="checkbox" class="sw" id="em-emsT" ${S.ems ? 'checked' : ''} aria-label="Regelaar aan of uit"></div>
<div class="gauge">${gaugeSVG()}</div>
<div class="alert${r.over ? ' w' : ''}">${r.over ? 'Overbelast: de vraag op het net is groter dan de aansluiting aankan.' : r.grid < 0 ? 'Het overschot stroomt terug het net op.' : 'Binnen de netcapaciteit.' + (r.evReq - r.ev > 1 ? ` De regelaar verdeelt ${fmt(r.ev)} kW over de laadpalen in plaats van de gevraagde ${fmt(r.evReq)} kW.` : '')}</div>
<p>${SCTXT[S.scen][S.ems ? 0 : 1]}</p>
<div class="bars" id="em-bars"></div>
<p class="sim">Gesimuleerd · indicatieve waarden</p>
<h3>Wat de regelaar doet</h3>${bul(CAT.ems.b)}`;
}
function gaugeSVG() {
  const cx = 160, cy = 128, R0 = 100; let s = '';
  const ang = p => (-120 + p / 200 * 240) * D, pt = (p, r) => [cx + Math.sin(ang(p)) * r, cy - Math.cos(ang(p)) * r];
  const arcP = (p0, p1, r) => { const a = pt(p0, r), b = pt(p1, r); return `M${r2(a[0])} ${r2(a[1])}A${r} ${r} 0 ${p1 - p0 > 150 ? 1 : 0} 1 ${r2(b[0])} ${r2(b[1])}`; };
  s += `<path d="${arcP(0, 200, R0)}" fill="none" stroke="#E7E9EE" stroke-width="14" stroke-linecap="butt"/><path d="${arcP(100, 200, R0)}" fill="none" stroke="${WARN_W}" stroke-width="14"/><path d="${arcP(0, 100, R0)}" fill="none" stroke="${FLOW_U}" stroke-width="14"/>`;
  for (let p = 0; p <= 200; p += 10) { const M = p % 50 === 0, a = pt(p, R0 - 10), b = pt(p, R0 - (M ? 20 : 15)); s += `<line x1="${r2(a[0])}" y1="${r2(a[1])}" x2="${r2(b[0])}" y2="${r2(b[1])}" stroke="${p === 100 ? INK : M ? INK2 : '#aab0c2'}" stroke-width="${p === 100 ? 2.4 : M ? 1.6 : 1}"/>`; if (M) { const t = pt(p, R0 - 31); s += `<text x="${r2(t[0])}" y="${r2(t[1] + 4)}" text-anchor="middle" font-size="11" fill="${INK2}">${p}%</text>`; } }
  const l = pt(100, R0 + 13); s += `<text x="${r2(l[0])}" y="${r2(l[1])}" text-anchor="middle" font-size="11" font-weight="600" fill="${INK}">netcapaciteit</text>`;
  s += `<g id="em-ndl" transform="rotate(-120 ${cx} ${cy})"><path d="M${cx - 3.5} ${cy}L${cx} ${cy - R0 + 6}L${cx + 3.5} ${cy}Z" fill="${INK}"/></g><circle cx="${cx}" cy="${cy}" r="9" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="2.5" fill="${MK}"/>`;
  s += `<text id="em-gv" x="${cx}" y="${cy + 84}" text-anchor="middle" font-size="24" font-weight="600" fill="${INK}">0 kW</text><text id="em-gs" x="${cx}" y="${cy + 102}" text-anchor="middle" font-size="12" fill="${INK2}">van een netaansluiting van ${CAPKW} kW</text>`;
  return `<svg viewBox="0 0 320 240" role="img" aria-label="Belasting van de netaansluiting">${s}</svg>`;
}
let gNeedle = -120;
function gaugeUpdate(snap) {
  const n = root.querySelector('#em-ndl'); if (!n) return;
  const g = S.sv.grid, pct = Math.max(0, Math.min(200, g / CAPKW * 100)), tgt = -120 + pct / 200 * 240;
  gNeedle = snap ? tgt : gNeedle + (tgt - gNeedle) * .15;
  n.setAttribute('transform', `rotate(${r2(gNeedle)} 160 128)`);
  const v = root.querySelector('#em-gv'), s2 = root.querySelector('#em-gs');
  v.textContent = g >= 0 ? `${fmt(g)} kW` : `${fmt(-g)} kW terug`; v.setAttribute('fill', g > CAPKW + .5 ? WARN_T : INK);
  s2.textContent = g >= 0 ? `van een netaansluiting van ${CAPKW} kW` : 'teruggeleverd aan het net';
}
function barsUpdate() {
  const el = root.querySelector('#em-bars'); if (!el) return; const r = S.sv, mx = 460;
  const row = (n, v, cls = '', lab) => `<div class="bar"><span>${n}</span><div class="t"><i class="${cls}" style="width:${Math.min(100, Math.abs(v) / mx * 100).toFixed(1)}%"></i></div><b>${lab || fmt(v) + ' kW'}</b></div>`;
  el.innerHTML = row('Zon', r.pv) + row('Wind', r.wind) + row('Gebouwen', r.bld, 'd') + row('Warmtepompen', r.hp, 'd') + row('Laden', r.ev, 'd', `${fmt(r.ev)} kW`) + row(r.bat >= 0 ? 'Batterij in' : 'Batterij uit', r.bat, '', `${fmt(Math.abs(r.bat))} kW`) + row('Batterijlading', S.soc, '', `${Math.round(S.soc)}%`).replace(/width:[\d.]+%/, `width:${S.soc.toFixed(1)}%`) + row(r.grid >= 0 ? 'Van het net' : 'Naar het net', r.grid, r.grid > CAPKW + .5 ? 'o' : '', `${fmt(Math.abs(r.grid))} kW`);
}

panel.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || e.target.matches('input')) return;
  const a = b.dataset.act, v = b.dataset.v;
  if (a === 'go') setMode(v);
  else if (a === 'sel') { if (S.mode !== 'components') setMode('components', true); pick(v); panel.scrollTop = 0; }
  else if (a === 'detail') { setMode('components', true); pick(v); }
  else if (a === 'desel') { S.sel = null; camHome(1); refresh(); }
  else if (a === 'back') back();
  else if (a === 'mx') { S.miniAuto = false; S.miniT = +v; panel.querySelectorAll('[data-act=mx]').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === v)); }
  else if (a === 'explode') { S.xpT = S.xpT ? 0 : 1; if (S.xpT && !S.layered) { S.layered = true; render(); } camHome(); renderPanel(); }
  else if (a === 'layf') { S.layF = S.layF === v ? null : v; S.sel = null; classes(); computeLinks(); renderPanel(); }
  else if (a === 'scen') { S.scen = v; refresh(); }
});
panel.addEventListener('change', e => {
  if (e.target.id === 'em-emsT') { S.ems = e.target.checked; refresh(); }
  const l = e.target.dataset.lay; if (l) { S.lay[l] = e.target.checked ? 1 : 0; classes(); computeLinks(); drawMarkers(); updateReadout(); }
});

/* ---------- loop ---------- */
let last = performance.now(), live = true, active = true, lastPanel = 0, raf = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (live && active && !document.hidden) step(dt);
  raf = requestAnimationFrame(frame);
}
function step(dt) {
  S.t += dt; S.clock += dt;
  const k = 1 - Math.exp(-dt * 6);
  // orbit: reproject everything
  if (Math.abs(S.az - S.azT) > 1e-4 || Math.abs(S.el - S.elT) > 1e-4) {
    S.az += (S.azT - S.az) * (RM ? 1 : Math.min(1, k * 1.3)); S.el += (S.elT - S.el) * (RM ? 1 : Math.min(1, k * 1.3));
    if (Math.abs(S.az - S.azT) < 2e-3) S.az = S.azT; if (Math.abs(S.el - S.elT) < 2e-3) S.el = S.elT;
    setView(S.az, S.el, 114, 70); const c = fit(); render(); drawDial(); updateReadout();
    if (homeAfterTurn || (!S.sel && !S.userCam)) { camT.x = c[0]; camT.y = c[1]; camT.z = 0; if (homeAfterTurn) camT.zoom = homeZ(); if (S.az === S.azT && S.el === S.elT) homeAfterTurn = false; }
  }
  // explode
  if (Math.abs(S.xp - S.xpT) > 1e-4) {
    S.xp += (S.xpT - S.xp) * (RM ? 1 : k * .8); if (Math.abs(S.xp - S.xpT) < 2e-3) S.xp = S.xpT;
    tf(); drawLinks(); placeMarkers(); updateReadout();
    if (S.xp === 0 && S.xpT === 0 && S.layered) { S.layered = false; render(); }
  }
  // camera
  for (const key of ['x', 'y', 'z', 'zoom']) cam[key] += (camT[key] - cam[key]) * (RM ? 1 : k);
  applyVB();
  // rotors and fans
  if (!RM) {
    S.rot += dt * .8;
    R.rotors && R.rotors.forEach(g => { const t = TURBINES[+g.dataset.k]; g.innerHTML = rotorSVG(t, S.rot + t.k); });
    R.fans && R.fans.forEach(g => g.innerHTML = fanSVG(+g.dataset.x, +g.dataset.y, +g.dataset.z, S.rot * 3));
  }
  // car arriving at a free charger
  if (S.arrive < 1 && R.arr) { S.arrive = Math.min(1, S.arrive + dt / 2.6); const it = R.arr.it, e = 1 - Math.pow(1 - S.arrive, 3); it.dy = (1 - e) * 16; R.arr.el.innerHTML = it.draw(); if (S.arrive >= 1) computeLinks(); }
  // simulation values
  const tgt = S.mode === 'ems' ? solve(SC[S.scen], S.ems) : solve(SC.zon, true);
  for (const key of ['pv', 'wind', 'gen', 'bld', 'hp', 'ev', 'bat', 'grid', 'load']) S.sv[key] += (tgt[key] - S.sv[key]) * k * .8;
  S.sv.evReq = tgt.evReq; S.sv.over = tgt.over;
  if (S.mode === 'ems') { S.soc = Math.max(8, Math.min(97, S.soc + tgt.bat / BATKW * dt * 1.6)); gaugeUpdate(); if (S.t - lastPanel > .12) { barsUpdate(); lastPanel = S.t; } }
  // mini anatomy
  const mv = root.querySelector('#em-miniv');
  if (mv && S.sel) {
    if (S.miniAuto) { S.miniClock += dt; if (S.miniClock > 3.4) { S.miniClock = 0; S.miniT = S.miniT ? 0 : 1; } }
    const before = S.miniXp; S.miniXp += (S.miniT - S.miniXp) * (RM ? 1 : k * .55); if (Math.abs(S.miniXp - S.miniT) < 1e-3) S.miniXp = S.miniT;
    if (Math.abs(before - S.miniXp) > 1e-4 || ((S.sel === 'warmtepomp') && !RM)) mv.innerHTML = miniSVG(S.sel, S.miniXp, S.t);
  }
  // timed scene states
  if (S.mode === 'components' && S.sel === 'opslag') { const ph = (S.clock % 9) < 4.5; if (ph !== S.phOld) { S.phOld = ph; computeLinks(); } }
  if (S.t - (S.roT || 0) > .3) { S.roT = S.t; if (S.mode === 'overview' || S.mode === 'components') updateReadout(); }
  dyn();
}
function dyn() {
  if (!R.dyn) return; let s = '';
  const m = S.mode;
  const showSoc = (m === 'ems') || ((m === 'components' || m === 'anatomy') && S.sel === 'opslag');
  if (showSoc) {
    if (m !== 'ems') { const ch = (S.clock % 9) < 4.5; S.soc = Math.max(10, Math.min(95, S.soc + (ch ? 1 : -1) * .05 * 3)); }
    const q = P(165, 90.4, 9 + off('store')), h = 11, w = 3.2, f = S.soc / 100;
    s += `<g><rect x="${r2(q[0] - w / 2)}" y="${r2(q[1] - h)}" width="${w}" height="${h}" rx=".6" fill="#fff" stroke="${INK}" stroke-width=".25"/><rect x="${r2(q[0] - w / 2 + .45)}" y="${r2(q[1] - .45 - (h - .9) * f)}" width="${r2(w - .9)}" height="${r2((h - .9) * f)}" rx=".3" fill="${FLOW}"/><rect x="${r2(q[0] - .7)}" y="${r2(q[1] - h - .8)}" width="1.4" height=".8" fill="${INK}"/>${[.25, .5, .75].map(t => `<line x1="${r2(q[0] - w / 2)}" x2="${r2(q[0] - w / 2 + .9)}" y1="${r2(q[1] - h * t)}" y2="${r2(q[1] - h * t)}" stroke="${INK}" stroke-width=".15"/>`).join('')}<text x="${r2(q[0] + w / 2 + 1)}" y="${r2(q[1] - h / 2 + 1.2)}" font-size="3.2" font-weight="600" fill="${INK}">${Math.round(S.soc)}%</text></g>`;
  }
  if ((m === 'components' || m === 'anatomy') && S.sel === 'laden') {
    const occ = CHARGERS.filter(c => c.yc < 42 && occupied(c)), tot = 8.5;
    const wts = occ.map((c, i) => 1 + .55 * Math.sin(S.t * 1.3 + i * 2.1)), sum = wts.reduce((a, b) => a + b, 0) || 1;
    occ.forEach((c, i) => { const q = P(c.xc, c.yc, 3.2 + off('use')), hh = tot * wts[i] / sum * occ.length / 1.6; s += `<rect x="${r2(q[0] - .9)}" y="${r2(q[1] - 7)}" width="1.8" height="7" rx=".4" fill="#fff" stroke="#C5CAD4" stroke-width=".15"/><rect x="${r2(q[0] - .55)}" y="${r2(q[1] - .35 - Math.min(6.3, hh))}" width="1.1" height="${r2(Math.min(6.3, hh))}" rx=".25" fill="${FLOW}"/>`; });
  }
  if (m === 'ems') {
    const q = P(195, 86, .4), r = S.sv.grid / CAPKW, col = r > 1.002 ? WARN : FLOW;
    s += `<ellipse cx="${r2(q[0])}" cy="${r2(q[1])}" rx="11" ry="${r2(11 * SE)}" fill="none" stroke="#E7E9EE" stroke-width=".9"/><ellipse cx="${r2(q[0])}" cy="${r2(q[1])}" rx="11" ry="${r2(11 * SE)}" fill="none" stroke="${col}" stroke-width=".9" pathLength="100" stroke-dasharray="${r2(Math.max(0, Math.min(100, Math.abs(r) * 50)))} 100"/>`;
  }
  R.dyn.innerHTML = s;
}

/* ---------- boot ---------- */
const ro = new ResizeObserver(() => { fit(); if (!S.sel && !S.userCam) { camHome(); Object.assign(cam, camT); } applyVB(); });
ro.observe(svg);
const io = new IntersectionObserver(es => { live = es[0].isIntersecting; });
io.observe(stage);
render(); drawDial();
setMode('overview');
Object.assign(cam, camT);
applyVB();
raf = requestAnimationFrame(frame);
return {
  setActive(on) { active = on; last = performance.now(); },
  dispose() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); },
};
}
