// Khung trang: bàn làm việc, nét bút chạy suốt trang, chữ sáng dần.
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const IT_DONG = matchMedia('(prefers-reduced-motion:reduce)').matches, HEP = matchMedia('(max-width:760px)'), DOC = matchMedia('(max-width:760px),(max-aspect-ratio:4/5)');
const kep = v => Math.max(0, Math.min(1, v));
const khiThay = (el, viec, muc = .5) => new IntersectionObserver((m, q) => { if (m.some(e => e.isIntersecting)) { q.disconnect(); viec(); } }, { threshold: muc }).observe(el);
const goc = document.documentElement, chinh = $('main'), canh = $('#canh');
goc.classList.add('ve');
setTimeout(() => goc.classList.remove('ve'), 3800); // vẽ xong thì bỏ nét đứt, để lại nét liền

/* ── Bàn làm việc ── */
const GOI = matchMedia('(hover:none)').matches ? 'chạm vào đèn thử xem' : 'kéo dây đèn thử xem';
$('#goi').textContent = GOI;
$('#nut-den').onclick = e => {
  const t = goc.classList.toggle('toi');
  e.currentTarget.setAttribute('aria-pressed', t);
  $('#goi').textContent = t ? 'sáng lại nào' : GOI;
  $('meta[name=theme-color]').content = t ? '#22233d' : '#f4ecd9';
};
let hetNoi, dong;
// xong: việc dọn lại khi bong bóng tắt hoặc bị câu khác chen ngang
function noi(chu, x, y, xong) {
  clearTimeout(hetNoi); dong?.(); dong = xong;
  const b = $('#bong'), [px, py] = diem(x, y), g = b.parentNode.getBoundingClientRect(), m = chinh.getBoundingClientRect();
  b.hidden = true; b.textContent = chu; void b.offsetWidth; b.hidden = false;
  b.style.top = py + m.y - g.y + 'px';
  b.style.left = Math.max(12, Math.min(px, m.width - b.offsetWidth - 12)) + 'px';
  hetNoi = setTimeout(() => { b.hidden = true; dong?.(); dong = null; }, 3200);
}
const CHUYEN = ['Claude ơi, sao nó lại lỗi?', 'À, thiếu dấu chấm phẩy.', 'Trên máy mình thì chạy mà.', 'Con mèo hơi nặng nhưng mình quen rồi.'];
let luot = 0;
$('#nut-may').onclick = () => { noi(CHUYEN[luot++ % CHUYEN.length], 880, 210); };
$('#nut-meo').onclick = () => { noi('Meo?', 866, 96, () => $('#meo').classList.remove('meo-day')); $('#meo').classList.add('meo-day'); };
const DAP = ['Để mình xem thử nhé.', 'Tìm ra lỗi rồi!', 'Nghỉ tay uống cà phê đi Bảo.'];
let luotDap = 0;
$('#nut-clawd').onclick = () => {
  const x = new DOMMatrix(getComputedStyle($('#clawd')).transform).e; // đang đi tới đâu
  noi(DAP[luotDap++ % DAP.length], 636 + 6 * (x + 12), 316, () => canh.classList.remove('goi-clawd'));
  void canh.getBoundingClientRect(); canh.classList.add('goi-clawd');
};
if (!IT_DONG) addEventListener('pointermove', e => {
  const m = $('#mat'), r = m.getBoundingClientRect(), x = e.clientX - r.x - r.width / 2, y = e.clientY - r.y - r.height / 2, d = Math.hypot(x, y) || 1, k = Math.min(14, d / 20);
  m.setAttribute('transform', `translate(${x / d * k} ${y / d * k})`);
}, { passive: true });

// Nhóm nhiều nút (bàn caro, đàn): Tab vào một lần, mũi tên đi bên trong
function phimMuiTen(hop, cot) {
  hop.addEventListener('keydown', e => {
    const buoc = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cot, ArrowDown: cot }[e.key];
    if (!buoc) return;
    e.preventDefault();
    const ds = [...hop.querySelectorAll('button')], i = ds.indexOf(document.activeElement), n = ds[i + buoc];
    if (n) { ds[i].tabIndex = -1; n.tabIndex = 0; n.focus(); }
  });
}

/* ── Chữ sáng dần, bút gạch chân ── */
const NET = { gach: ['0 0 200 14', 'M3 9C50 3 90 12 130 6S180 8 197 5'], song: ['0 0 100 16', 'M3 9C12 1 18 15 28 8S44 2 52 9S68 14 76 7S90 4 97 9'], khoanh: ['0 0 120 60', 'M70 5C24 0 2 18 5 34C8 54 58 60 92 52C122 44 122 14 88 6C70 2 44 4 30 10'] };
for (const m of $$('#chu mark')) {
  const [vb, d] = NET[m.className];
  m.insertAdjacentHTML('beforeend', `<svg viewBox="${vb}" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="${d}"/></svg>`);
}
const chu = [];
for (const n of [...$('#chu').childNodes]) {
  if (n.nodeType !== 3) { chu.push(n); n.classList.add('tu'); continue; }
  n.replaceWith(...n.data.split(/(\s+)/).filter(Boolean).map(t => { if (!t.trim()) return t; const s = document.createElement('span'); s.className = 'tu'; s.textContent = t; chu.push(s); return s; }));
}

/* ── Nét bút: từ bàn làm việc, vòng quanh từng thẻ, tới lời cảm ơn ── */
const VIEN = $$('.vien'), duong = $('#duong');
let doan = [];
const diem = (x, y) => { const p = new DOMPoint(x, y).matrixTransform(canh.getScreenCTM()), g = chinh.getBoundingClientRect(); return [p.x - g.x, p.y - g.y]; };
const oTrong = el => { const g = chinh.getBoundingClientRect(), t = el.getBoundingClientRect(); return { x: t.x - g.x, y: t.y - g.y, w: t.width, h: t.height }; };

function doLai() {
  canh.setAttribute('viewBox', DOC.matches ? '640 50 710 400' : '0 50 1440 400');
  const g = chinh.getBoundingClientRect(), b = canh.parentNode.getBoundingClientRect(), le = canh.getScreenCTM().a;
  const dat = (el, x, y, w, h) => { const p = diem(x, y); el.style.left = p[0] + g.x - b.x + 'px'; el.style.top = p[1] + g.y - b.y + 'px'; if (w) { el.style.width = w * le + 'px'; el.style.height = h * le + 'px'; } };
  dat($('#nut-den'), 1056, 92, 140, 200); dat($('#nut-may'), 646, 180, 246, 206); dat($('#nut-meo'), 690, 92, 184, 84); dat($('#nut-clawd'), 632, 314, 304, 90);
  dat($('#goi'), ...(innerWidth > 1000 ? [1206, 104] : [1150, 78]));

  const H = innerHeight, cuoiTrang = goc.scrollHeight - H, day = goc.scrollTop + g.y, d = [];
  const o = VIEN.map(oTrong), r = HEP.matches ? 32 : 44;
  const vao = i => day + o[i].y - H * .8, ra = i => day + o[i].y - H * .14;

  // từ bàn xuống lề phải, thắt một vòng rồi vào thẻ đầu
  const [x, y] = diem(1344, 440), m0 = o[0].x + o[0].w / 2, y0 = o[0].y, s = Math.min(90, g.width * .12), c = y0 - Math.max(150, H * .22), xp = Math.min(x, g.width - 12);
  d.push([`M${x} ${y}C${x + s * .15} ${y + 60} ${xp} ${y + 60} ${xp} ${y + 160}V${c - s * 1.4}C${xp} ${c} ${xp - s * .4} ${c + s * .5} ${xp - s * 1.2} ${c + s * .5}S${xp - s * 2.1} ${c - s * .8} ${xp - s * 1.35} ${c - s * .8}S${xp - s * .9} ${c + s * .6} ${xp - s * 2} ${c + s * .6}S${m0 + s * 1.6} ${y0} ${m0} ${y0}`, Math.max(0, day + y - H), vao(0) + H * .12]);

  o.forEach((t, i) => {
    const k = i % 2 ? -1 : 1, m = t.x + t.w / 2, w = t.w / 2, y = t.y, b = y + t.h, X = v => m + k * v, A = `A${r} ${r} 0 0 ${k > 0 ? 0 : 1} `;
    // viền thẻ, vẽ xong thì màu loang kín
    d.push([`M${m} ${y}H${X(-w + r)}${A}${X(-w)} ${y + r}V${b - r}${A}${X(-w + r)} ${b}H${X(w - r)}${A}${X(w)} ${b - r}V${y + r}${A}${X(w - r)} ${y}H${m}`, vao(i) + H * .12, ra(i), VIEN[i]]);
    const n = o[i + 1];
    if (n) {
      const q = -k, Y = v => m + q * v, e = n.y - b, a = Math.min(120, g.width * .2);
      d.push([`M${m} ${b}C${m} ${b + e * .5} ${Y(a * .5)} ${b + e * .78} ${Y(a * 1.2)} ${b + e * .62}S${Y(a * 1.1)} ${b + e * .14} ${Y(a * .7)} ${b + e * .34}S${Y(a * 1.3)} ${n.y} ${m} ${n.y}`, Math.max(ra(i), day + b - H * .9), vao(i + 1) + H * .12]);
    }
  });

  // từ đàn xuống, gạch chân lời cảm ơn
  const p = o.at(-1), u = oTrong($('#cuoi-net')), pb = p.y + p.h, pm = p.x + p.w / 2, uy = u.y + 14, chuCuoi = oTrong($('#cam-on')), ph = Math.min(chuCuoi.x + chuCuoi.w + 36, g.width - 10);
  d.push([`M${pm} ${pb}C${pm} ${pb + 90} ${ph} ${pb + 40} ${ph} ${pb + 150}V${uy - 60}C${ph} ${uy} ${u.x + u.w * .8} ${uy + 4} ${u.x + u.w * .6} ${uy}S${u.x + u.w * .1} ${uy - 8} ${u.x} ${uy + 6}C${u.x - 10} ${uy + 20} ${u.x + u.w * .5} ${uy + 10} ${u.x + u.w * .72} ${uy + 26}`, Math.max(ra(o.length - 1), day + pb - H * .9), cuoiTrang - 140]); // xong sớm một chút: thanh địa chỉ điện thoại thu lại thì không cuộn tới đáy cũ được

  const day2 = (HEP.matches ? 6 : 4) * le;
  duong.innerHTML = d.map(([p]) => `<path d="${p}" stroke-width="${day2}"/>`).join('');
  doan = d.map(([, tu, den, vien], i) => { const net = duong.children[i], dai = net.getTotalLength() + 1; net.style.strokeDasharray = dai + ' ' + dai; return { net, dai, tu, den: Math.max(tu + 1, Math.min(den, cuoiTrang)), vien }; });
  cuon();
}
function cuon() {
  const y = goc.scrollTop;
  for (const { net, dai, tu, den, vien } of doan) {
    const p = IT_DONG ? 1 : kep((y - tu) / (den - tu));
    net.style.strokeDashoffset = dai * (1 - p); net.style.visibility = p > 0 ? 'visible' : 'hidden';
    vien?.style.setProperty('--loang', kep((p - .2) / .75) * 150 + '%');
  }
  if (IT_DONG) return;
  // đo hết rồi mới ghi, để cuộn không giật
  chu.map(t => kep((innerHeight * .88 - t.getBoundingClientRect().y) / (innerHeight * .24))).forEach((p, i) => {
    chu[i].style.opacity = .22 + .78 * p; chu[i].style.setProperty('--v', p > .9 ? 0 : 1.03);
  });
}
let cho;
addEventListener('scroll', () => { cho ??= requestAnimationFrame(() => { cho = null; cuon(); }); }, { passive: true });
new ResizeObserver(doLai).observe(chinh);
document.fonts.ready.then(doLai);

/* ── Lời cảm ơn tự viết ── */
const camOn = $('#cam-on');
if (!IT_DONG) {
  Object.assign(camOn.style, { fill: 'transparent', strokeDasharray: '700 700', strokeDashoffset: 700 });
  khiThay(camOn, () => { camOn.style.transition = 'stroke-dashoffset 2.6s ease-in-out, fill .9s 1.9s'; camOn.style.strokeDashoffset = 0; camOn.style.fill = 'var(--muc)'; }, .4);
}
