// Bốn mùa: màu nền (style.css), đồ trên bàn (.do trong index.html), hoa lá bay và món chú Claude làm (ở đây).
// Xem trước một mùa: thêm ?mua=xuan, ha, thu hoặc dong vào địa chỉ.
const CANH = 'M12 2C18 7 19 15 12 22C5 15 6 7 12 2Z', LA = 'M3 21C2 10 9 3 21 3C22 14 15 21 6 18M3 21C8 15 12 11 16 8';
const TUYET = 'M12 2V22M3.3 7L20.7 17M20.7 7L3.3 17M9 4L12 7L15 4M9 20L12 17L15 20', BONG = 'M12 6A6 6 0 1 0 12 18A6 6 0 1 0 12 6Z';
const NANG = 'M12 7A5 5 0 1 0 12 17A5 5 0 1 0 12 7ZM12 1V3.5M12 20.5V23M1 12H3.5M20.5 12H23M4.2 4.2L6 6M18 18L19.8 19.8M19.8 4.2L18 6M6 18L4.2 19.8';
const hinh = (d, nen) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="${nen}"/></svg>`;
// bay: [hình, màu nền, màu nét]; roi: tốc độ [ngang, dọc] px/giây; noi: lời mời, rồi lời ở bước 2, 3, 4
const MUA = {
  xuan: { ten: 'Xuân', le: 'tet', bieu: '<svg viewBox="-20 -20 40 40" aria-hidden="true"><use href="#hoa" style="color:#f39aa8"/></svg>', roi: [14, 48], bay: [[CANH, '#f2b03d', '#c98412'], [CANH, '#f39aa8', '#d2596d']], noi: ['Gói bánh chưng không?', 'Rải nếp trước nè.', 'Thêm đậu với thịt.', 'Buộc lạt lại. Năm mới vui nha!'] },
  ha: { ten: 'Hạ', bieu: hinh(NANG, '#f2b03d'), roi: [170, 34], bay: [[LA, '#f2b03d', '#a86d12'], [LA, '#dcc04a', '#8d7a1c']], noi: ['Gió đẹp quá, làm diều không?', 'Dán giấy vào khung.', 'Gắn thêm cái đuôi.', 'Bay rồi, bay rồi!'] },
  thu: { ten: 'Thu', bieu: hinh(LA, '#d9773f'), roi: [22, 58], bay: [[LA, '#d9773f', '#8c4218'], [LA, '#c9952f', '#7d5a14']], noi: ['Làm đèn ông sao không?', 'Dán giấy kính đỏ.', 'Thêm viền vàng với tua.', 'Thắp đèn lên, đi rước thôi!'] },
  dong: { ten: 'Đông', le: 'noel', bieu: hinh(TUYET, 'none'), roi: [-8, 52], bay: [[TUYET, '', '#fff'], [BONG, '#fff', '']], noi: ['Đắp người tuyết không?', 'Thêm một cục nữa!', 'Có đầu rồi nè, xinh ghê.', 'Đội mũ, quàng khăn. Xong!'] }
};
const VONG = Object.keys(MUA), LOP = [...VONG, 'tet', 'noel'], lich = $('#lich');
let muaNay, buoc = 1;

/* ── Hoa lá bay, né chuột và ngón tay ── */
const troi = $('#roi'), but = troi.getContext('2d'), ngau = (a, b) => a + Math.random() * (b - a), tro = { x: -999, y: -999 };
const gio = [0, 0]; // gió do kéo diều, px/giây
let hat = [], rong = 0, cao = 0, truoc = 0, cuonTruoc = 0;
function taoHat(h = {}) {
  const [d, nen, net] = muaNay.bay[Math.random() * 2 | 0], [vx, vy] = muaNay.roi, k = ngau(.7, 1.3);
  return { x: ngau(0, rong), y: ngau(0, cao), vx: 0, vy: 0, dx: vx * k, dy: vy * k, co: ngau(.6, 1.25), goc: ngau(0, 6), quay: ngau(-1.2, 1.2), pha: ngau(0, 6), d: new Path2D(d), nen, net, ...h };
}
function doTroi() {
  const m = Math.min(devicePixelRatio, 2);
  rong = innerWidth; cao = innerHeight; troi.width = rong * m; troi.height = cao * m;
}
function veTroi(t) {
  requestAnimationFrame(veTroi);
  const s = Math.min(.05, (t - truoc) / 1000), m = troi.width / rong, cuonNay = scrollY, troiLen = (cuonNay - cuonTruoc) * .3;
  truoc = t; cuonTruoc = cuonNay;
  but.setTransform(1, 0, 0, 1, 0, 0); but.clearRect(0, 0, troi.width, troi.height);
  but.lineCap = but.lineJoin = 'round'; but.lineWidth = 1.7;
  hat = hat.filter(h => {
    const x = h.x - tro.x, y = h.y - tro.y, xa = Math.hypot(x, y) || 1;
    if (xa < 130) { const day = (130 - xa) * 14 * s; h.vx += x / xa * day; h.vy += y / xa * day; }
    h.vx *= 1 - 1.8 * s; h.vy *= 1 - 1.8 * s;
    h.x += (h.dx + h.vx + Math.sin(t / 900 + h.pha) * 22 + gio[0]) * s; h.y += (h.dy + h.vy + gio[1]) * s - troiLen; h.goc += (h.quay + h.vx * .01) * s;
    if (h.x < -40 || h.x > rong + 40 || h.y < -40 || h.y > cao + 40) {
      if (h.tam) return false; // hạt tung ra lúc làm xong món thì bay mất luôn
      h.x = (h.x + 40 + rong + 80) % (rong + 80) - 40; h.y = (h.y + 40 + cao + 80) % (cao + 80) - 40;
    }
    const c = Math.cos(h.goc) * h.co * m, n = Math.sin(h.goc) * h.co * m;
    but.setTransform(c, n, -n, c, h.x * m, h.y * m); but.translate(-12, -12);
    if (h.nen) { but.fillStyle = h.nen; but.fill(h.d); }
    if (h.net) { but.strokeStyle = h.net; but.stroke(h.d); }
    return true;
  });
}
if (!IT_DONG) {
  addEventListener('resize', doTroi); doTroi(); requestAnimationFrame(veTroi);
  for (const s of ['pointermove', 'pointerdown']) addEventListener(s, e => { tro.x = e.clientX; tro.y = e.clientY; }, { passive: true });
  for (const s of ['pointerup', 'pointercancel']) addEventListener(s, e => { if (e.pointerType !== 'mouse') tro.x = tro.y = -999; });
  goc.addEventListener('pointerleave', () => tro.x = tro.y = -999);
}

/* ── Chú Claude làm đồ, mỗi lần bấm một bước ── */
const xay = () => $(`.xay[data-mua="${muaNay.ma}"]`), dangDi = () => new DOMMatrix(getComputedStyle($('#clawd')).transform).e;
function hienBuoc() {
  [...xay().querySelectorAll('.nac')].forEach((n, i) => n.style.display = i < buoc ? '' : 'none');
  goc.dispatchEvent(new Event('doibuoc')); // ban.js cho cầm khi đã làm xong
}
function claudeNoi(chu) {
  noi(chu, 636 + 6 * (dangDi() + 12), 290, () => canh.classList.remove('goi-clawd'));
  void canh.getBoundingClientRect(); canh.classList.add('goi-clawd');
}
$('#nut-clawd').onclick = lamBuoc;
function lamBuoc() {
  buoc = buoc % 4 + 1; hienBuoc();
  claudeNoi(buoc === 1 ? 'Làm cái nữa nhé!' : muaNay.noi[buoc - 1]);
  if (IT_DONG) return;
  const x = dangDi() - 35; // từ tay chú Claude bay sang chỗ đang làm
  xay().querySelectorAll('.nac')[buoc - 1].animate([{ transform: `translate(${x}px,-1px) scale(.4)`, easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: `translate(${x / 2}px,-15px) scale(.9)`, offset: .5, easing: 'cubic-bezier(.6,0,.8,.4)' }, { transform: 'scale(1.08,.86)', offset: .84 }, { transform: 'none' }], 760);
  if (buoc === 4) setTimeout(() => {
    const o = xay().getBoundingClientRect();
    hat.push(...Array.from({ length: 26 }, () => taoHat({ x: o.x + o.width / 2, y: o.y + 20, vx: ngau(-420, 420), vy: ngau(-620, -160), tam: true })));
  }, 620);
}

/* ── Đổi mùa ── */
// ds: mùa, rồi dịp lễ nếu có, ví dụ ['dong', 'noel']
function datMua(ds) {
  goc.classList.remove(...LOP); goc.classList.add(...ds);
  muaNay = { ma: ds[0], ...MUA[ds[0]] }; buoc = 1;
  $$('.do').forEach(n => n.style.display = ds.includes(n.dataset.mua) ? '' : 'none');
  hienBuoc();
  lich.innerHTML = `<b>${muaNay.ten}</b>${muaNay.bieu}<i>lật lịch</i>`;
  lich.setAttribute('aria-label', `Đang là mùa ${muaNay.ten.toLowerCase()}. Lật lịch sang mùa sau`);
  $('meta[name=theme-color]').content = getComputedStyle(goc).getPropertyValue('--nen').trim();
  if (!IT_DONG) hat = Array.from({ length: HEP.matches ? 18 : 34 }, () => taoHat());
  goc.dispatchEvent(new Event('doimua')); // ban.js dọn bàn
}
const kemLe = m => [m, MUA[m].le].filter(Boolean);
lich.onclick = () => {
  const doi = () => datMua(kemLe(VONG[(VONG.indexOf(muaNay.ma) + 1) % 4])), moi = () => claudeNoi(muaNay.noi[0]);
  if (IT_DONG) { doi(); moi(); return; }
  const to = lich.cloneNode(true), o = lich.getBoundingClientRect();
  to.removeAttribute('id'); to.inert = true; to.style.setProperty('--mua', getComputedStyle(goc).getPropertyValue('--mua')); // tờ cũ giữ màu mùa cũ
  lich.after(to);
  to.animate([{ transform: 'none' }, { transform: 'translate(-14px,30px) rotate(-9deg)', offset: .3 }, { transform: 'translate(-90px,70vh) rotate(38deg)', opacity: 0 }], { duration: 1300, easing: 'cubic-bezier(.5,0,.8,.6)' }).onfinish = () => to.remove();
  goc.style.setProperty('--lx', o.x + o.width / 2 + 'px'); goc.style.setProperty('--ly', o.y + o.height / 2 + 'px');
  if (!document.startViewTransition) { doi(); moi(); return; }
  const v = document.startViewTransition(doi);
  v.ready.catch(() => {}); v.finished.then(moi); // bấm dồn thì lượt trước bị bỏ, không phải lỗi
};

const chon = new URLSearchParams(location.search).get('mua');
datMua(Object.hasOwn(MUA, chon) ? kemLe(chon) : muaNao(new Date()));
// mời một lần, khi người xem còn ở đầu trang và chưa bấm gì
setTimeout(() => { if (scrollY < innerHeight / 2 && buoc === 1 && $('#bong').hidden) claudeNoi(muaNay.noi[0]); }, 4400);
