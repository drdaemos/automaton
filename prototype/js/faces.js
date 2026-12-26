// Portraits. Every face is drawn from a handful of shapes; the expression is
// read from the person's chemistry at that moment.
export const CC = { D: '#ff7a3d', E: '#ffcf3a', N: '#8fe8f2', G: '#45c48c', S: '#6d95ff', O: '#ff86ad' };
export const ORDER = [2, 3, 0, 1, 5, 4];
export const COLS = [CC.D, CC.E, CC.N, CC.G, CC.S, CC.O];
const cl = (x, a, b) => Math.max(a, Math.min(b, x)), f1 = x => Math.round(x * 10) / 10;
let uid = 0;

// skin, skin shade, hair, hair light, cloth, cloth shade
const LOOK = {
  nadia: { s: ['#e9b591', '#c98a68'], h: ['#2c1d22', '#4a2f33'], c: ['#1f5c63', '#164349'], w: 34, jaw: 25, chin: 9, lip: '#b04a4a', eye: '#4a2f22', brow: 3.4 },
  tom:   { s: ['#f0c3a0', '#cf9672'], h: ['#9a5a2c', '#bf7a41'], c: ['#5e7350', '#465a3c'], w: 37, jaw: 32, chin: 13, lip: '#b86a58', eye: '#4d6d58', brow: 4.6 },
  iris:  { s: ['#f3cdb4', '#d59f86'], h: ['#8f1f33', '#c0364a'], c: ['#22222b', '#15151c'], w: 34, jaw: 23, chin: 7, lip: '#8f1f33', eye: '#2f6a63', brow: 3 },
  elias: { s: ['#8c5a3c', '#683e28'], h: ['#1d1614', '#33271f'], c: ['#262b33', '#191d24'], w: 35, jaw: 30, chin: 12, lip: '#743c34', eye: '#2a1a12', brow: 4.6 },
  june:  { s: ['#6e4429', '#4f2e1a'], h: ['#17110f', '#2f2320'], c: ['#f07f4f', '#cc5f34'], w: 34, jaw: 26, chin: 9, lip: '#7c352f', eye: '#1f120b', brow: 3.4 },
  marcus:{ s: ['#ecb898', '#c58868'], h: ['#7b7a78', '#a3a19c'], c: ['#2c3a5c', '#1f2a45'], w: 38, jaw: 35, chin: 16, lip: '#a55f52', eye: '#4d6a86', brow: 5 },
  sofia: { s: ['#f7d6bf', '#dda98e'], h: ['#e8c06a', '#f6da95'], c: ['#d9a5a0', '#b87f7c'], w: 34, jaw: 25, chin: 8, lip: '#c2605a', eye: '#4a7fa0', brow: 2.8 },
  ben:   { s: ['#d9a077', '#b37851'], h: ['#241a18', '#43312c'], c: ['#a9c3d9', '#7f9db8'], w: 34, jaw: 27, chin: 10, lip: '#a5584a', eye: '#3a251a', brow: 4 },
  ruth:  { s: ['#f1cbb2', '#d29d83'], h: ['#d8d5cf', '#f3f1ec'], c: ['#7a4a66', '#5c354c'], w: 35, jaw: 27, chin: 10, lip: '#b05a5c', eye: '#5b6f7f', brow: 2.6 },
  dev:   { s: ['#a96f47', '#82502f'], h: ['#17131a', '#332a35'], c: ['#e2b13c', '#bd8d23'], w: 36, jaw: 30, chin: 12, lip: '#8a4438', eye: '#23140c', brow: 5 },
  kit:   { s: ['#f1c7a6', '#cf9a78'], h: ['#2f7f86', '#4fb0b3'], c: ['#d8553f', '#ae3d2c'], w: 33, jaw: 24, chin: 8, lip: '#b0605a', eye: '#5a4a2f', brow: 3.4 },
  vera:  { s: ['#e2b08e', '#bb8463'], h: ['#2a2126', '#8d8790'], c: ['#4a2a4f', '#351c39'], w: 34, jaw: 26, chin: 9, lip: '#7d2a3a', eye: '#3b4a3a', brow: 3.2 },
  jonas: { s: ['#f4d2ba', '#d3a083'], h: ['#e9dfc2', '#fbf5df'], c: ['#1c1f2b', '#12141d'], w: 33, jaw: 26, chin: 9, lip: '#b06058', eye: '#5a7f8a', brow: 3.6 },
  priya: { s: ['#9c6440', '#754628'], h: ['#15110f', '#302826'], c: ['#22375c', '#172744'], w: 34, jaw: 27, chin: 9, lip: '#843f3a', eye: '#20130c', brow: 4 },
  oskar: { s: ['#e3a884', '#b97a59'], h: ['#7d5a34', '#a37c4c'], c: ['#a8642c', '#844a1d'], w: 38, jaw: 34, chin: 15, lip: '#9c5648', eye: '#56707a', brow: 5.2 },
  lena:  { s: ['#e6ab86', '#c08260'], h: ['#c9a468', '#e2c48c'], c: ['#3a3f45', '#282c31'], w: 36, jaw: 31, chin: 12, lip: '#a85a50', eye: '#5b7a6a', brow: 3.6 },
};

const HAIR = {
  nadia: { back: 'M61 92C54 52 78 36 101 37C128 38 146 56 139 96C140 116 137 128 133 134L68 134C62 124 60 110 61 92Z', front: 'M63 96C60 62 78 46 104 47C128 48 139 66 137 96C133 82 126 72 112 66C98 76 76 78 68 84C65 88 64 92 63 96Z', shine: 'M76 62C84 54 96 51 106 53C96 57 85 62 78 70Z', extra: h => `<path d="M88 40C84 22 116 20 114 40C112 50 92 50 88 40Z" fill="${h[0]}"/><path d="M94 32C96 26 106 26 108 31C104 29 98 30 94 32Z" fill="${h[1]}"/>` },
  tom:   { back: 'M62 90C58 58 76 42 102 42C128 42 142 60 138 90L134 100L66 100Z', front: 'M62 94C56 66 66 46 86 44C96 34 126 38 136 54C142 66 140 82 138 94C134 86 134 76 128 70C118 74 104 66 96 70C84 74 74 70 69 78C66 84 65 90 62 94Z', shine: 'M80 52C90 45 104 46 112 50C102 51 92 54 84 60Z', beard: 1 },
  iris:  { back: 'M58 96C50 56 74 38 102 38C132 38 150 58 142 98C143 124 140 138 144 146C132 150 124 146 120 140L80 140C76 147 66 150 56 146C61 136 59 118 58 96Z', front: 'M62 92C60 64 78 48 100 48C124 48 140 64 138 92C137 88 136 86 135 84C118 88 84 88 65 84C64 86 63 88 62 92Z', shine: 'M72 70C82 60 112 58 126 68C112 66 86 67 74 76Z', ring: '#e8c06a' },
  elias: { back: '', front: 'M64 88C60 58 80 46 101 46C124 46 140 60 136 88C134 78 131 72 125 68C110 63 90 63 76 68C69 72 66 78 64 88Z', shine: 'M82 56C92 51 108 51 116 55C106 55 92 56 84 60Z', beard: 2, collar: 1 },
  june:  { back: 'M60 82C44 60 62 28 100 28C138 28 158 60 140 84C140 96 136 100 134 102L66 102C62 98 61 92 60 82Z', front: 'M65 88C62 70 72 58 100 57C128 58 138 70 135 88C130 76 122 70 100 69C78 70 70 76 65 88Z', shine: 'M68 52C78 38 104 34 118 40C102 42 84 46 74 58Z', band: '#ffcf3a' },
  marcus:{ back: 'M62 88C59 62 76 48 101 48C126 48 142 62 138 88L136 98L64 98Z', front: 'M63 90C60 64 76 45 102 45C126 45 142 62 137 90C134 80 132 74 127 70C120 60 104 58 88 62C76 64 68 74 63 90Z', shine: 'M84 54C96 48 114 50 122 56C110 54 96 55 86 60Z', collar: 2, stubble: 1 },
  sofia: { back: 'M60 92C52 52 74 36 102 36C132 36 150 54 142 94C146 130 150 160 140 184C130 178 128 160 128 140L74 140C74 158 70 178 60 184C50 160 56 130 60 92Z', front: 'M62 100C56 64 76 46 98 47C94 60 84 76 62 100ZM98 47C126 44 144 62 138 100C124 82 108 66 98 47Z', shine: 'M72 74C74 62 84 54 92 52C88 60 80 68 72 74Z', paint: 1 },
  ben:   { back: 'M62 88C56 58 74 44 100 44C128 44 144 58 138 88L134 98L66 98Z', front: 'M63 92C54 76 60 54 74 54C76 42 94 40 100 46C110 38 128 44 130 54C144 58 144 78 137 92C136 82 132 78 126 78C120 70 112 78 106 72C98 80 90 70 84 77C76 74 70 80 63 92Z', shine: 'M78 58C84 50 94 50 98 54C90 54 84 57 80 63Z', glasses: '#2a2f38', collar: 2 },
  ruth:  { back: 'M58 92C52 56 74 40 101 40C130 40 148 56 142 92C144 112 138 124 132 128L68 128C62 124 56 112 58 92Z', front: 'M62 94C58 62 76 47 104 48C128 49 142 64 138 94C134 82 130 72 118 66C104 72 86 66 76 74C68 80 65 86 62 94Z', shine: 'M76 64C86 55 104 54 112 58C98 59 86 63 79 72Z', glasses: '#8f3f4f', ring: '#e8d8b8', scarf: '#e2b13c', lines: 1 },
  dev:   { back: 'M62 88C58 56 76 42 102 42C130 42 144 58 138 88L135 98L65 98Z', front: 'M62 92C56 62 72 40 100 40C130 36 146 58 138 92C136 82 134 76 130 72C114 74 96 68 86 60C82 70 70 74 66 80C64 84 63 88 62 92Z', shine: 'M92 48C104 43 120 46 126 54C114 50 102 50 94 53Z', beard: 3, apron: 1 },
  kit:   { back: 'M63 88C60 60 76 46 100 46C126 46 140 60 137 88L134 100L66 100Z', front: 'M64 88C62 72 66 62 74 58C82 40 122 34 140 56C148 74 138 88 130 98C130 86 124 74 112 72C96 78 78 72 70 74C66 78 65 84 64 88Z', shine: 'M92 50C106 42 124 46 132 58C118 52 104 52 94 57Z', ring: '#c9d2d6', hood: 1 },
  lena:  { back: 'M62 90C58 60 76 44 102 44C130 44 144 60 138 90L136 104L64 104Z', front: 'M63 92C58 60 80 42 108 44C134 46 144 66 138 92C136 82 134 76 128 70C112 62 92 66 80 66C70 72 66 82 63 92Z', shine: 'M80 58C92 49 112 49 124 56C108 54 94 56 84 63Z', scar: 1, tank: 1 },
};
// the four who came later are cut from the same patterns, combined differently
const from = (b, f, x) => ({ back: HAIR[b].back, front: HAIR[f].front, shine: HAIR[f].shine, ...x });
HAIR.vera = from('sofia', 'iris', { ring: '#d9c28a', lines: 1, extra: h => `<path d="M64 74C70 58 84 50 98 49C88 56 76 68 71 86L64 92Z" fill="${h[1]}"/>` });
HAIR.jonas = from('ben', 'kit', { ring: '#c9d2d6', hood: 1, stubble: 1 });
HAIR.priya = { back: HAIR.nadia.back, front: HAIR.sofia.front, shine: HAIR.sofia.shine, collar: 3, extra: h => `<path d="M60 96C58 112 62 126 68 132L72 104Z" fill="${h[0]}"/><path d="M140 96C142 112 138 126 132 132L128 104Z" fill="${h[0]}"/>` };
HAIR.oskar = from('marcus', 'tom', { beard: 3, knit: 1 });

// state -> expression, all 0..1 or -1..1
export function mood(felt, need, x = {}) {
  const [D, E, N, G, S, O] = felt;
  return {
    smile: cl(E * .95 + O * .45 + S * .35 + D * .3 - Math.max(0, N - .3) * .6 - .12, -1, 1),
    open: cl(.62 + N * .5 - Math.max(0, (need?.sleep || 0) - .4) * .9 - Math.max(0, G - .3) * .35, .12, 1.1),
    worry: cl(-G * 1.1 + N * .5 - S * .3 - .05, 0, 1), anger: cl(x.anger || 0, 0, 1),
    pupil: cl(.5 + D * .55 + (x.heat || 0) * .4, .25, 1.1), blush: cl(Math.max(0, O) * .35 + (x.heat || 0) * .8 + (x.drunk || 0) * .7, 0, 1),
    bags: cl((need?.sleep || 0) * 1.2 - .35, 0, 1), gx: x.gx || 0, gy: x.gy || 0, tilt: x.tilt || 0, closed: x.closed || 0, talk: x.talk || 0,
  };
}

const PJ = [['#d9d3c4', '#b9b1a0'], ['#9fb3bd', '#7e939e'], ['#c99a8f', '#a87a70'], ['#5f6f78', '#47555d'], ['#e6dcc0', '#c4b998']]; // what they sleep in
export function head(id, m = mood([.1, .1, .1, .1, .1, .1], {}), opt = {}) {
  const L = LOOK[id], H = HAIR[id], u = 'f' + (++uid), [sk, sh] = L.s, y0 = 92, h = 50, x = 100, w = L.w;
  const face = `M${x - w} ${y0}C${x - w} ${y0 - h * .94} ${x + w} ${y0 - h * .94} ${x + w} ${y0}C${x + w} ${y0 + h * .46} ${x + L.jaw} ${y0 + h * .8} ${x + L.chin} ${y0 + h * .97}Q${x} ${y0 + h * 1.06} ${x - L.chin} ${y0 + h * .97}C${x - L.jaw} ${y0 + h * .8} ${x - w} ${y0 + h * .46} ${x - w} ${y0}Z`;
  const o = m.closed ? 0 : m.open, eh = 9.2 * o, gx = m.gx * 3.1, gy = m.gy * 1.6;
  const eye = s => {
    const cx = x + s * 15.8, cy = 99.5, W = 9.8, inn = cx - s * W, out = cx + s * W;
    if (eh < 1.2) return `<path d="M${inn} ${cy + 1}Q${cx} ${cy + 5} ${out} ${cy}" fill="none" stroke="${L.h[0]}" stroke-width="2.2" stroke-linecap="round"/>`;
    const c = `${u}e${s}`; const sm = Math.max(0, m.smile) * 2.4;
    const shape = `M${inn} ${cy + 1.2}Q${cx} ${f1(cy - eh * 1.25)} ${out} ${cy - 1}Q${cx} ${f1(cy + 7.4 - sm)} ${inn} ${cy + 1.2}Z`;
    return `<clipPath id="${c}"><path d="${shape}"/></clipPath><path d="${shape}" fill="#fdf8f0"/><g clip-path="url(#${c})"><circle cx="${f1(cx + gx)}" cy="${f1(cy + gy)}" r="5.7" fill="${L.eye}"/><circle cx="${f1(cx + gx)}" cy="${f1(cy + gy)}" r="${f1(1.6 + m.pupil * 2)}" fill="#120c0a"/><circle cx="${f1(cx + gx - 1.6)}" cy="${f1(cy + gy - 1.9)}" r="1.2" fill="#fff"/><path d="M${cx - 12} ${cy - 12}h24v${f1(13.5 - eh)}h-24z" fill="${sh}" opacity=".35"/></g><path d="M${inn} ${cy + 1.2}Q${cx} ${f1(cy - eh * 1.25)} ${out} ${cy - 1}" fill="none" stroke="#1d1412" stroke-width="${id === 'iris' ? 3 : 2.1}" stroke-linecap="round"/>`;
  };
  const brow = s => {
    const inX = x + s * 7.5, outX = x + s * 25, up = (o - .6) * 5, iy = 86.5 - up - m.worry * 5 + m.anger * 5, oy = 87 - up * .6 + m.worry * 2.6 - m.anger * 2;
    return `<path d="M${inX} ${f1(iy)}Q${x + s * 16} ${f1(Math.min(iy, oy) - 4.5)} ${outX} ${f1(oy)}" fill="none" stroke="${id === 'ruth' ? '#a9a49c' : id === 'kit' ? '#5a3d2c' : id === 'sofia' ? '#b98c42' : id === 'jonas' ? '#6e5a3c' : L.h[0]}" stroke-width="${L.brow}" stroke-linecap="round"/>`;
  };
  const my = 126, mw = 11 + Math.max(0, m.smile) * 5, c = m.smile * 6.5, op = Math.max(m.talk * 5, m.smile > .5 ? (m.smile - .5) * 11 : 0);
  const mouth = op > 1
    ? `<path d="M${x - mw} ${f1(my - c * .35)}Q${x} ${f1(my + c * .5)} ${x + mw} ${f1(my - c * .35)}Q${x} ${f1(my + c * .8 + op * 2.1)} ${x - mw} ${f1(my - c * .35)}Z" fill="#5b1d22"/><path d="M${x - mw * .8} ${f1(my - c * .16)}Q${x} ${f1(my + c * .5)} ${x + mw * .8} ${f1(my - c * .16)}Q${x} ${f1(my + c * .55 + op * .8)} ${x - mw * .8} ${f1(my - c * .16)}Z" fill="#fbf4ea"/><path d="M${x - mw * .55} ${f1(my + c * .45 + op * 1.15)}Q${x} ${f1(my + c * .75 + op * 1.35)} ${x + mw * .55} ${f1(my + c * .45 + op * 1.15)}" stroke="${L.lip}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
    : `<path d="M${x - mw} ${f1(my - c * .5)}Q${x - 4} ${f1(my + c * .55 - 2.6)} ${x} ${f1(my + c * .55 - 1.2)}Q${x + 4} ${f1(my + c * .55 - 2.6)} ${x + mw} ${f1(my - c * .5)}Q${x} ${f1(my + c * .9 + 5)} ${x - mw} ${f1(my - c * .5)}Z" fill="${L.lip}" opacity=".85"/><path d="M${x - mw} ${f1(my - c * .5)}Q${x} ${f1(my + c * .85)} ${x + mw} ${f1(my - c * .5)}" fill="none" stroke="#3a1518" stroke-width="1.7" stroke-linecap="round"/>`;
  const beard = H.beard === 1 ? `<path clip-path="url(#${u}h)" d="M60 100C66 116 76 118 84 117Q100 111 116 117C124 118 134 116 140 100L142 150L58 150Z" fill="${L.h[0]}" opacity=".93"/>`
    : H.beard === 2 ? `<path clip-path="url(#${u}h)" d="M60 104C66 122 78 119 86 117.5Q100 113 114 117.5C122 119 134 122 140 104L142 150L58 150Z" fill="${L.h[0]}" opacity=".78"/>`
    : H.beard === 3 ? `<path clip-path="url(#${u}h)" d="M60 96C64 116 74 117 84 116Q100 110 116 116C126 117 136 116 140 96L142 150L58 150Z" fill="${L.h[0]}"/>`
    : H.stubble ? `<path clip-path="url(#${u}h)" d="M60 108C68 120 80 120 86 118Q100 114 114 118C120 120 132 120 140 108L142 150L58 150Z" fill="#5d5550" opacity=".22"/>` : '';
  const gl = H.glasses ? `<g fill="none" stroke="${H.glasses}" stroke-width="2.6"><rect x="${x - 27}" y="90" width="22" height="18" rx="${id === 'ruth' ? 9 : 6}" fill="#fff" fill-opacity=".12"/><rect x="${x + 5}" y="90" width="22" height="18" rx="${id === 'ruth' ? 9 : 6}" fill="#fff" fill-opacity=".12"/><path d="M${x - 5} 97Q${x} 94 ${x + 5} 97M${x - 27} 96L${x - 35} 94M${x + 27} 96L${x + 35} 94"/></g>` : '';
  const [c1, c2] = opt.pj ? PJ[id.charCodeAt(1) % PJ.length] : L.c;
  const body = `<path d="M22 276C22 206 42 182 78 172L122 172C158 182 178 206 178 276Z" fill="${c1}"/><path clip-path="url(#${u}b)" d="M118 168C132 200 128 240 122 290L190 290L186 160Z" fill="${c2}"/>`
    + (opt.pj ? `<path d="M78 170Q100 190 122 170L124 176Q100 200 76 176Z" fill="${c2}"/>` : H.collar === 1 ? `<path d="M80 164h40v13q-20 9-40 0z" fill="${c2}"/><rect x="91" y="169" width="18" height="10" rx="1.5" fill="#f6f2ea"/>`
      : H.collar === 2 ? `<path d="M78 168L100 198L86 204L70 176Z" fill="#f7f4ee"/><path d="M122 168L100 198L114 204L130 176Z" fill="#dcd9d3"/>${id === 'marcus' ? '<path d="M100 196l-7 9 4 57h6l4-57z" fill="#a5303a"/>' : ''}`
      : H.collar === 3 ? `<path d="M78 168L100 190L86 202L66 178Z" fill="#cfd8e6"/><path d="M122 168L100 190L114 202L134 178Z" fill="#aebbd0"/><path d="M98 190h5l3 60h-11z" fill="#0f1a2e"/><rect x="132" y="214" width="18" height="12" rx="2" fill="#e2b13c"/><path d="M30 196l26-14M170 196l-26-14" stroke="#e2b13c" stroke-width="4"/>`
      : H.knit ? `<path d="M74 166Q100 184 126 166L130 184Q100 204 70 184Z" fill="${c2}"/><path d="M64 206l-6 60M82 208l-4 60M100 210v60M118 208l4 60M136 206l6 60" stroke="${c2}" stroke-width="4" opacity=".6"/>`
      : H.apron ? `<path d="M64 200q36 14 72 0l8 78H56z" fill="#33505a"/><path d="M64 200L76 172M136 200L124 172" stroke="#33505a" stroke-width="6"/>`
      : H.tank ? `<path d="M22 276C22 206 42 182 78 172L82 176C64 192 60 220 60 276ZM178 262C178 206 158 182 122 172L118 176C136 192 140 220 140 276Z" fill="${sk}"/><path d="M122 172L118 176C136 192 140 220 140 276L178 262C178 206 158 182 122 172Z" fill="${sh}" opacity=".6"/>`
      : H.hood ? `<path d="M62 178C70 160 130 160 138 178C128 200 72 200 62 178Z" fill="${c2}"/><path d="M88 196v26M112 196v26" stroke="#f3e6d8" stroke-width="2.4" stroke-linecap="round"/>`
      : id === 'iris' ? `<path d="M78 172Q100 206 122 172Z" fill="${sk}"/>` : id === 'nadia' ? `<path d="M76 172L100 214L124 172L112 168L88 168Z" fill="${sk}"/><path d="M70 174L100 220L92 230L62 186ZM130 174L100 220L108 230L138 186Z" fill="${c2}"/>`
      : id === 'sofia' ? `<path d="M74 173Q100 200 126 173Z" fill="${sk}"/><path d="M60 214l10 4M140 226l8-6M84 236l4 8" stroke="#6d95ff" stroke-width="5" stroke-linecap="round"/>`
      : id === 'june' ? `<path d="M78 172Q100 194 122 172Z" fill="${sk}"/><path d="M42 198Q36 226 38 262M158 198Q164 226 162 262" stroke="#fbf4ea" stroke-width="5" fill="none"/>` : `<path d="M78 170Q100 190 122 170L124 176Q100 200 76 176Z" fill="${c2}"/>`)
    + (H.scarf && !opt.pj ? `<path d="M72 164Q100 186 128 164L134 182Q100 206 66 182Z" fill="${H.scarf}"/><path d="M96 190l-6 40 14 4 6-42z" fill="${H.scarf}"/><path d="M104 192l6 0-4 41-6-1z" fill="#bd8d23"/>` : '');
  return `<g transform="rotate(${f1(m.tilt)} 100 170)"><defs><clipPath id="${u}h"><path d="${face}"/></clipPath><clipPath id="${u}b"><path d="M22 276C22 206 42 182 78 172L122 172C158 182 178 206 178 276Z"/></clipPath></defs>`
    + (H.back ? `<path d="${H.back}" fill="${L.h[0]}"/>` : '')
    + (opt.bust === false ? '' : `<path d="M84 128h32v44q-16 14-32 0z" fill="${sh}"/><path d="M84 150q16 14 32-6v28q-16 14-32 0z" fill="${sk}" opacity=".55"/>` + `<g transform="translate(0 -13)">${body}<path d="M10 258h180v20H10z" fill="none"/></g>`)
    + `<ellipse cx="${x - w}" cy="102" rx="5.5" ry="9" fill="${sk}"/><ellipse cx="${x + w}" cy="102" rx="5.5" ry="9" fill="${sh}"/>`
    + `<path d="${face}" fill="${sk}"/><path clip-path="url(#${u}h)" d="M121 40C124 70 117 88 121 104C124 118 116 134 100 150L150 150L150 40Z" fill="${sh}" opacity=".5"/>`
    + beard
    + `<g fill="#e8575a" opacity="${f1(m.blush * .5)}"><ellipse cx="${x - 20}" cy="113" rx="8.5" ry="5"/><ellipse cx="${x + 20}" cy="113" rx="8.5" ry="5"/></g>`
    + (m.bags > .05 ? `<g fill="none" stroke="${sh}" stroke-width="2.2" stroke-linecap="round" opacity="${f1(m.bags)}"><path d="M${x - 23} 107q8 5 14 1M${x + 23} 107q-8 5 -14 1"/></g>` : '')
    + `<path d="M${x + 1} 96C${x + 3} 104 ${x + 8} 110 ${x + 6} 113.5C${x + 3} 116.5 ${x - 3} 116 ${x - 5} 114" fill="none" stroke="${sh}" stroke-width="2.8" stroke-linecap="round"/>`
    + eye(-1) + eye(1) + brow(-1) + brow(1) + mouth
    + (H.lines ? `<path d="M80 119q-3 5-2 9M120 119q3 5 2 9" stroke="${sh}" stroke-width="1.8" fill="none" stroke-linecap="round"/>` : '')
    + (H.scar ? `<path d="M119 78l7 13" stroke="#f6d3bd" stroke-width="2.2" stroke-linecap="round"/>` : '')
    + (id === 'sofia' || id === 'kit' ? `<g fill="${sh}" opacity=".7"><circle cx="82" cy="110" r="1.1"/><circle cx="87" cy="113" r="1.1"/><circle cx="79" cy="114" r="1"/><circle cx="113" cy="111" r="1.1"/><circle cx="118" cy="114" r="1.1"/></g>` : '')
    + `<path d="${H.front}" fill="${L.h[0]}"/><path d="${H.shine}" fill="${L.h[1]}"/>` + (H.extra ? H.extra(L.h) : '')
    + (H.band ? `<path d="M65 84C70 66 130 66 135 84C130 76 122 69 100 68C78 69 70 76 65 84Z" fill="${H.band}"/>` : '')
    + (H.ring ? `<circle cx="${x - w - 1}" cy="114" r="3.6" fill="none" stroke="${H.ring}" stroke-width="2"/>` : '')
    + (H.paint ? `<circle cx="121" cy="107" r="2.4" fill="#6d95ff"/>` : '') + gl + `</g>`;
}

// the six chemicals as petals behind the head. The thin ring is where each one feels right.
export function halo(felt, r = 96, o = {}) {
  const P = [], ideal = [.32, .34, .08, .3, .34, .3];
  ORDER.forEach((c, i) => {
    const a = -90 + (i - 2.5) * 47, v = cl((felt[c] + .7) / 1.5, .04, 1.12), len = r * (.42 + .82 * v), w = r * .33;
    P.push(`<g transform="rotate(${a + 90})"><path class="petal" data-c="${c}" d="M0 0C${f1(-w * 1.15)} ${f1(-len * .45)} ${f1(-w * .85)} ${f1(-len)} 0 ${f1(-len)}C${f1(w * .85)} ${f1(-len)} ${f1(w * 1.15)} ${f1(-len * .45)} 0 0Z" fill="${COLS[c]}" opacity="${o.op || (felt[c] < ideal[c] - .35 ? .5 : .94)}"/></g>`);
  });
  return P.join('') + (o.ring === false ? '' : `<circle r="${f1(r * .95)}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.2" stroke-dasharray="2 5"/>`);
}
export const portrait = (id, m, cls = '') => `<svg class="face ${cls}" viewBox="36 22 128 150" aria-hidden="true">${head(id, m)}</svg>`;

// two heads on two pillows, seen from above. near 0..1 moves them together.
export function bedView(a, b, ma, mb, near, o = {}) {
  const gap = 118 - near * 62, tilt = 5 + near * 11, sheet = o.sheet || '#cfd6d2', bl = o.blanket || '#7a2f3d', up = o.up ?? 1;
  const one = (id, m, x, r) => `<g transform="translate(${f1(x)} 8) rotate(${f1(r)} 100 120)"><g class="breathe">${head(id, m, { pj: true })}</g></g>`;
  if (!b) return bedOne(one(a, ma, 100, 4), sheet, bl);
  return `<svg class="bedv" viewBox="0 0 400 330" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="M-300 40H700V400H-300Z" fill="${sheet}"/><path d="M-300 -60H700V44Q200 62 -300 44Z" fill="#33262b"/><path d="M-300 30H700V44Q200 62 -300 44Z" fill="#22181c"/>`
    + `<path d="M${f1(18 - near * -14)} 66Q100 40 ${f1(186 + near * 8)} 70Q204 130 188 196Q100 216 14 190Q0 120 ${f1(18 + near * 14)} 66Z" fill="#f4efe4"/><path d="M${f1(214 - near * 8)} 70Q300 40 382 66Q400 124 386 192Q300 216 212 196Q198 130 ${f1(214 - near * 8)} 70Z" fill="#e9e2d3"/>`
    + one(a, { ...ma, gx: ma.closed ? 0 : near > .3 ? 1 : ma.gx }, 100 - gap, near > .15 ? tilt : -tilt * .8) + one(b, { ...mb, gx: mb.closed ? 0 : near > .3 ? -1 : mb.gx }, 100 + gap, near > .15 ? -tilt : tilt * .8)
    + `<path d="M-300 ${232 - up * 20}Q-60 ${206 - up * 20} 90 ${226 - up * 26}T330 ${222 - up * 24}T700 ${214 - up * 20}V420H-300Z" fill="${bl}"/><path d="M-300 ${232 - up * 20}Q-60 ${206 - up * 20} 90 ${226 - up * 26}T330 ${222 - up * 24}T700 ${214 - up * 20}V${236 - up * 20}Q520 236 330 ${244 - up * 24}T90 ${248 - up * 26}T-300 ${254 - up * 20}Z" fill="#f4efe4"/><path d="M60 270Q120 262 170 292M300 262Q260 282 270 330M150 300Q200 290 240 320" stroke="#000" stroke-opacity=".16" stroke-width="7" fill="none" stroke-linecap="round"/></svg>`;
}
const bedOne = (who, sheet, bl) => `<svg class="bedv" viewBox="0 0 400 330" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="M-300 40H700V400H-300Z" fill="${sheet}"/><path d="M-300 -60H700V44Q200 62 -300 44Z" fill="#33262b"/><path d="M-300 30H700V44Q200 62 -300 44Z" fill="#22181c"/><path d="M96 68Q200 36 306 70Q326 132 306 198Q200 220 94 196Q76 130 96 68Z" fill="#f4efe4"/>${who}<path d="M-300 212Q-60 186 90 200T330 198T700 194V420H-300Z" fill="${bl}"/><path d="M-300 212Q-60 186 90 200T330 198T700 194V216Q520 216 330 220T90 222T-300 234Z" fill="#f4efe4"/><path d="M60 250Q120 242 170 272M300 242Q260 262 270 310" stroke="#000" stroke-opacity=".16" stroke-width="7" fill="none" stroke-linecap="round"/></svg>`;
