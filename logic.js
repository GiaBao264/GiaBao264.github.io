// Luật của các hình chơi được trên trang. Không đụng tới giao diện, chạy test bằng: node logic.test.js

/* ── RacoTeX: LaTeX thu nhỏ thành MathML ── */
const KY_HIEU = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', theta: 'θ', lambda: 'λ', mu: 'μ', pi: 'π', sigma: 'σ', phi: 'φ', omega: 'ω', Delta: 'Δ', Sigma: 'Σ', Omega: 'Ω', infty: '∞' };
const TOAN_TU = { int: '∫', sum: '∑', prod: '∏', times: '×', cdot: '·', pm: '±', leq: '≤', geq: '≥', neq: '≠', approx: '≈', to: '→', in: '∈' };
const thoat = s => s.replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[c]);

// shortcut: chỉ hiểu phân số, căn, mũ, chỉ số, chữ Hy Lạp; cần hơn thì dùng KaTeX
function texRaMathML(tex) {
  const t = tex.match(/\\[a-zA-Z]+|\\.|\d+(?:[.,]\d+)?|\S/g) || [];
  let i = 0;
  const mot = () => {
    const k = t[i++];
    if (k === undefined || k === '}') { if (k) i--; return '<mi></mi>'; } // gõ dở: để ngoặc cho nhóm ngoài đóng
    if (k === '{') return day('}');
    if (k === '\\frac') { const a = mot(); return `<mfrac>${a}${mot()}</mfrac>`; }
    if (k === '\\sqrt') return `<msqrt>${mot()}</msqrt>`;
    if (/^\d/.test(k)) return `<mn>${k}</mn>`;
    if (/^[a-zA-Z]$/.test(k)) return `<mi>${k}</mi>`;
    const ten = k.slice(1);
    if (k[0] === '\\' && Object.hasOwn(KY_HIEU, ten)) return `<mi>${KY_HIEU[ten]}</mi>`;
    if (k[0] === '\\' && Object.hasOwn(TOAN_TU, ten)) return `<mo>${TOAN_TU[ten]}</mo>`;
    return k.length > 1 ? `<mtext>${thoat(k)}</mtext>` : `<mo>${thoat(k)}</mo>`;
  };
  const day = het => {
    let r = '';
    while (i < t.length && t[i] !== het) {
      if (t[i] === '}') { i++; continue; }
      const lon = t[i] === '\\sum' || t[i] === '\\prod', goc = mot();
      let duoi, tren;
      while (t[i] === '^' || t[i] === '_') t[i++] === '^' ? tren = mot() : duoi = mot();
      const the = duoi && tren ? (lon ? 'munderover' : 'msubsup') : tren ? (lon ? 'mover' : 'msup') : duoi ? (lon ? 'munder' : 'msub') : '';
      r += the ? `<${the}>${goc}${duoi || ''}${tren || ''}</${the}>` : goc;
    }
    i++;
    return `<mrow>${r}</mrow>`;
  };
  return `<math display="block">${day()}</math>`;
}

/* ── Bloxorz: khối 1x1x2. the: 0 đứng, 1 nằm ngang theo cột, 2 nằm dọc theo hàng ── */
const BAN_DO = [
  'xxx..xxx',
  'xSxxxxxx',
  'xxx..x.x',
  '.xx..xxx',
  '.xxxxxGx',
  '..xx.xxx'];
const LAN = {
  T: [[0, -2, 1], [0, -1, 0], [0, -1, 2]],
  P: [[0, 1, 1], [0, 2, 0], [0, 1, 2]],
  L: [[-2, 0, 2], [-1, 0, 1], [-1, 0, 0]],
  X: [[1, 0, 2], [1, 0, 1], [2, 0, 0]]
};
const lan = (s, huong) => { const [h, c, the] = LAN[huong][s.the]; return { h: s.h + h, c: s.c + c, the }; };
const oDung = s => [[s.h, s.c], ...(s.the ? [[s.h + (s.the === 2), s.c + (s.the === 1)]] : [])];
const tim = (ban, k) => { const h = ban.findIndex(d => d.includes(k)); return { h, c: ban[h].indexOf(k), the: 0 }; };
const conNen = (ban, s) => oDung(s).every(([h, c]) => (ban[h]?.[c] ?? '.') !== '.');
const toiDich = (ban, s) => s.the === 0 && ban[s.h][s.c] === 'G';

function giaiKhoi(ban, dau) {
  const ma = s => `${s.h},${s.c},${s.the}`, hang = [[dau, '']], thay = new Set([ma(dau)]);
  for (const [s, duong] of hang) {
    if (toiDich(ban, s)) return duong;
    for (const d of 'TPLX') {
      const n = lan(s, d);
      if (conNen(ban, n) && !thay.has(ma(n))) { thay.add(ma(n)); hang.push([n, duong + d]); }
    }
  }
  return null;
}

/* ── Griductive: bốn người ngồi 2x2 (0 1 / 2 3), true là tội phạm ── */
const canhNhau = (a, b) => (a ^ b) === 1 || (a ^ b) === 2;
const VU_AN = [
  { ten: 'Mít', toi: false, noi: 'Có đúng hai tội phạm, và họ ngồi cạnh nhau.', dung: w => { const p = [0, 1, 2, 3].filter(i => w[i]); return p.length === 2 && canhNhau(...p); } },
  { ten: 'Cam', toi: true, noi: 'Hết đường chối rồi.', dung: () => true },
  { ten: 'Táo', toi: false, noi: 'Thấy chưa, mình có làm gì đâu.', dung: () => true },
  { ten: 'Chanh', toi: true, noi: 'Đồng bọn ngồi cùng cột với tôi.', dung: w => w[1] }
];
// Trả về true/false nếu chỉ còn một khả năng, null nếu chưa đủ manh mối
function suyRa(vu, daMo, k) {
  let co = new Set();
  for (let m = 0; m < 1 << vu.length; m++) {
    const w = vu.map((_, i) => !!(m >> i & 1));
    if (daMo.every(i => w[i] === vu[i].toi && vu[i].dung(w))) co.add(w[k]);
  }
  return co.size === 1 ? [...co][0] : null;
}

/* ── Caro ── */
const HUONG = [[0, 1], [1, 0], [1, 1], [1, -1]];
function coNam(b, n, k) {
  const h = Math.floor(k / n), c = k % n;
  for (const [y, x] of HUONG) {
    const o = [k];
    for (const d of [1, -1]) for (let i = 1; ; i++) {
      const p = h + y * i * d, q = c + x * i * d;
      if (p < 0 || q < 0 || p >= n || q >= n || b[p * n + q] !== b[k]) break;
      d > 0 ? o.push(p * n + q) : o.unshift(p * n + q);
    }
    if (o.length >= 5) return o;
  }
  return null;
}
function mayDanh(b, n) {
  const diem = Array(n * n).fill(0), O = [1, 12, 120, 1500, 1e6], X = [1, 10, 100, 1200, 1e5];
  for (let h = 0; h < n; h++) for (let c = 0; c < n; c++) for (const [y, x] of HUONG) {
    if (h + y * 4 >= n || c + x * 4 >= n || c + x * 4 < 0) continue;
    const o = [0, 1, 2, 3, 4].map(i => (h + y * i) * n + c + x * i);
    const x5 = o.filter(i => b[i] === 'x').length, o5 = o.filter(i => b[i] === 'o').length;
    if (x5 && o5) continue;
    for (const i of o) if (!b[i]) diem[i] += o5 ? O[o5] : X[x5];
  }
  let nhat = -1;
  for (let i = 0; i < n * n; i++) if (!b[i] && (nhat < 0 || diem[i] > diem[nhat])) nhat = i;
  return nhat;
}

/* ── Đồ trên bàn: rơi, nảy, ném. y tăng xuống dưới, đơn vị/giây ── */
const HUT = 2100;
// đi một bước s giây; true khi đã nằm yên trên mặt san
function roiXuong(v, s, san) {
  v.vy += HUT * s; v.x += v.vx * s; v.y += v.vy * s;
  if (v.y < san) return false;
  v.y = san;
  if (v.vy < 150) { v.vx = v.vy = 0; return true; }
  v.vy *= -(v.nay ?? .4); v.vx *= .6;
  return false;
}
// vận tốc để từ (x, y) tới (tx, ty) sau t giây
const nemToi = (x, y, tx, ty, t) => [(tx - x) / t, (ty - y) / t - HUT * t / 2];
// mau: [mili giây, x, y] của ngón tay. Chỉ tính 90ms cuối: dừng tay rồi mới thả thì không văng
function tocDoTay(mau, luc) {
  const m = mau.filter(p => luc - p[0] < 90), a = m[0], b = m.at(-1), t = m.length > 1 ? Math.max(8, b[0] - a[0]) / 1000 : 0;
  if (!t) return [0, 0];
  const vx = (b[1] - a[1]) / t, vy = (b[2] - a[2]) / t, k = Math.min(1, 2600 / (Math.hypot(vx, vy) || 1));
  return [vx * k, vy * k];
}
const vungNao = (ds, x, y) => ds.find(v => x >= v.x && x <= v.x + v.w && y >= v.y && y <= v.y + v.h);

/* ── Mùa: tính theo giờ Việt Nam. Trả về [mùa] hoặc [mùa, dịp lễ] ── */
// shortcut: dùng âm lịch Trung Quốc có sẵn trong trình duyệt, vài năm lệch lịch Việt một ngày; chỉ xê dịch ngày bắt đầu dịp Tết
function muaNao(luc) {
  const ngay = lich => Object.fromEntries(new Intl.DateTimeFormat('en-u-ca-' + lich, { timeZone: 'Asia/Ho_Chi_Minh', month: 'numeric', day: 'numeric' }).formatToParts(luc).map(p => [p.type, parseInt(p.value)]));
  const { month: t, day: n } = ngay('gregory'), am = ngay('chinese');
  if (am.month === 1 || (am.month === 12 && am.day >= 23)) return ['xuan', 'tet']; // 23 tháng Chạp tới hết tháng Giêng
  if (t === 12 || (t === 1 && n === 1)) return ['dong', 'noel'];
  return [t >= 2 && t <= 4 ? 'xuan' : t >= 5 && t <= 7 ? 'ha' : t >= 8 && t <= 10 ? 'thu' : 'dong'];
}

if (typeof module !== 'undefined') module.exports = { texRaMathML, BAN_DO, lan, conNen, toiDich, tim, giaiKhoi, VU_AN, suyRa, coNam, mayDanh, muaNao, HUT, roiXuong, nemToi, tocDoTay, vungNao };
