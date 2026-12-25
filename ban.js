// Cái bàn sống: cầm, kéo, ném, bấm mọi món trên bàn. Tọa độ theo hình #canh; vật ghi [x giữa, y đáy], mặt bàn ở y = SAN.
const SAN = 400, NHAY = 6, tren = $('#tren'), khungBan = canh.parentNode, tuyetDangCo = () => muaNay.ma === 'dong';
const toaDo = (cx, cy) => { const p = new DOMPoint(cx, cy).matrixTransform(canh.getScreenCTM().inverse()); return [p.x, p.y]; };
function them(ten, tt) {
  const n = document.createElementNS(canh.namespaceURI, ten);
  for (const k in tt) n.setAttribute(k, tt[k]);
  tren.append(n); return n;
}
// chạy một hoạt ảnh rồi thôi; máy giảm chuyển động thì bỏ qua
const lam = (n, khung, ms, them) => IT_DONG ? null : n.animate(khung, { duration: ms, easing: 'ease-out', ...them });
// đặt vùng bấm lên hình, ít nhất 44px; phần nới thêm mọc lên trên, hoặc xuống dưới nếu xuong
function datNut(nut, x, y, w, h, xuong) {
  const m = canh.getScreenCTM(), g = khungBan.getBoundingClientRect(), W = Math.max(44, w * m.a), H = Math.max(44, h * m.a);
  nut.style.width = W + 'px'; nut.style.height = H + 'px';
  nut.style.left = Math.max(0, Math.min(g.width - W, m.e + (x + w / 2) * m.a - W / 2 - g.x)) + 'px';
  nut.style.top = m.f + (xuong ? y * m.a : (y + h) * m.a - H) - g.y + 'px';
}

/* ── Vật cầm được ── */
const vat = new Set(); // đang rơi hoặc đang bay
let tay = null, lanCuoi = performance.now(), mep = [0, 1440];

const claude = {
  x: 681, y: SAN, vx: 0, vy: 0, nua: 45, huong: 1, nay: .3,
  ve() {
    $('#clawd').style.transform = `translate(${(this.x - 681) / 6}px,${(this.y - SAN) / 6}px) rotate(${Math.max(-28, Math.min(28, this.vx * .03))}deg)`;
    if (tai.deo === this) tai.theo();
    // vùng bấm nhích từng nấc cho nhẹ máy
    if (Math.abs(this.x - this.nx) > 12 || this.y !== this.ny || !this.nx) { this.nx = this.x; this.ny = this.y; datNut($('#nut-clawd'), this.x - 52, this.y - 82, 104, 84); }
  },
  cam() { $('#bong').hidden = true; canh.classList.remove('goi-clawd'); canh.classList.add('clawd-cam'); $$('#clawd-hinh .canh-hoa').forEach(n => n.remove()); },
  nam() {
    canh.classList.remove('clawd-cam');
    const x = this.x;
    if (IT_DONG) { this.x = 681; this.ve(); } // không đi bộ được thì về chỗ luôn
    lam($('#clawd-hinh'), [{ transform: 'scale(1.18,.72)' }, { transform: 'scale(.95,1.08)' }, { transform: 'none' }], 320);
    if (muaNay.ma === 'thu' && laDong.length > 4 && Math.abs(x - DONG_LA) < 66) { tungLa(); claudeNoi('Ùm! Thả nữa đi!'); return; }
    if (this.im) { this.im = false; return; } // vừa bị ném trúng, đã la rồi
    claudeNoi(['Phù, hạ cánh rồi.', 'Lần nữa đi!', 'Hơi chóng mặt nha.'][this.dap++ % 3]);
  },
  dap: 0
};

const tai = {
  hinh: $('.tai-nghe'), vx: 0, vy: 0, nay: .35, deo: null,
  get co() { return DOC.matches ? .5 : 1; },
  get nua() { return 58 * this.co; },
  dat(x, y, a, b) { this.hinh.style.transform = `translate(${x}px,${y}px) rotate(${Math.max(-25, Math.min(25, this.vx * .03))}deg) scale(${a},${b}) translate(-529px,-400px)`; datNut($('#nut-tai'), x - 60 * a, y - 128 * b, 120 * a, 128 * b); },
  ve() { this.dat(this.x, this.y, this.co, this.co); },
  veNha() { this.vx = this.vy = 0; [this.x, this.y] = DOC.matches ? [652, 224] : [529, SAN]; this.ve(); },
  theo() { if (this.deo === claude) this.dat(claude.x, claude.y - 24, .72, .45); else this.dat(836, 158, .56, .56); },
  cam() { this.deoVao(null); },
  tha() { // thả gần đầu ai thì đội cho bạn đó
    const x = this.x, y = this.y - 64 * this.co, gan = (a, b, r) => Math.hypot(x - a, y - b) < r;
    if (gan(836, 128, 85)) this.deoVao(meo); else if (gan(claude.x, claude.y - 45, 80)) this.deoVao(claude); else return false;
    return true;
  },
  deoVao(ai) {
    this.deo = ai;
    $('#meo').classList.toggle('gat', ai === meo); $('#clawd-hinh').classList.toggle('gat', ai === claude); this.hinh.classList.toggle('gat', !!ai);
    if (!ai) return;
    this.vx = 0; this.theo();
    if (ai === meo) noi('Rừ rừ, nghe êm ghê.', 866, 96); else claudeNoi('Bài này hay nè!');
  }
};
const meo = {};

const mu = { // mũ người tuyết, chỉ bay khi bị ném trúng
  x: 891, y: 328, vx: 0, vy: 0, nua: 27, nay: .4, roi: false,
  ve() { $('.mu').style.transform = `translate(${(this.x - 891) / 6}px,${(this.y - 328) / 6}px) rotate(${(this.x - 891) * 1.1}deg)`; },
  doi() { vat.delete(this); this.x = 891; this.y = 328; this.vx = this.vy = 0; this.roi = false; $('.mu').style.transform = ''; }
};

/* ── Tuyết ── */
const TAN = 'M0 -14C8 -17 12 -9 17 -7C22 0 14 5 17 12C8 10 4 18 -4 13C-12 17 -12 8 -19 4C-14 -2 -17 -11 -8 -9C-6 -14 -4 -15 0 -14Z';
function dinhTuyet(x, y, co = 1, ms = 4200) {
  if (tren.childElementCount > 40 || !tuyetDangCo()) return;
  const n = them('path', { d: TAN, class: 'tuyet' }), o = `translate(${x}px,${y}px) rotate(${ngau(0, 360)}deg) `;
  n.style.transform = o + `scale(${co})`;
  lam(n, [{ transform: o + `scale(${co * .3})` }, { transform: o + `scale(${co * 1.15})`, offset: .04 }, { transform: o + `scale(${co})`, offset: .09 }, { transform: o + `scale(${co})`, opacity: 1, offset: .7 }, { transform: o + `scale(${co * .6})`, opacity: 0 }], ms);
  setTimeout(() => n.remove(), ms - 30);
}
function quaTuyet(x, y) {
  const v = {
    x, y, vx: 0, vy: 0, nua: 0, tuyet: true, hinh: them('circle', { r: 15, class: 'tuyet' }),
    ve() { this.hinh.style.transform = `translate(${this.x}px,${this.y}px)`; },
    cham() {
      const t = this.y > 60 && vungNao(vungBan(), this.x, this.y);
      if (t) { this.hinh.remove(); trung(t.ten, this); }
      return t;
    },
    nam() { this.hinh.remove(); if (this.x < 1325) dinhTuyet(this.x, SAN - 5, .8, 2600); },
    bo() { this.hinh.remove(); }
  };
  v.ve(); return v;
}
// vùng bị ném trúng, món đứng trước xếp trước
function vungBan() {
  const c = DOC.matches, dinh = [376, 352, 328, 304][buoc - 1];
  return [
    { ten: 'claude', x: claude.x - 40, y: claude.y - 62, w: 80, h: 62 }, { ten: 'nguoi', x: 858, y: dinh, w: 66, h: SAN - dinh },
    { ten: 'meo', x: 712, y: 104, w: 154, h: 66 }, { ten: 'den', x: 1084, y: 114, w: 96, h: 96 }, { ten: 'tach', x: 994, y: 330, w: 78, h: 70 },
    c ? { ten: 'cay', x: 1270, y: 262, w: 70, h: 138 } : { ten: 'cay', x: 280, y: 80, w: 166, h: 320 }, { ten: 'may', x: 662, y: 184, w: 216, h: 200 }
  ];
}
let luotTrung = 0;
function trung(ten, v) {
  const huong = Math.sign(v.vx) || -1;
  dinhTuyet(v.x, v.y, 1, { meo: 900, claude: 900, nguoi: 1500 }[ten] ?? 4200);
  if (ten === 'meo') {
    meoDay('Meo! Lạnh!');
    lam($('#meo'), [0, -5, 5, -5, 5, -3, 0].map(x => ({ transform: `translateX(${x}px)` })), 520, { delay: 260 });
    setTimeout(() => { for (let i = 0; i < 3; i++) dinhTuyet(ngau(720, 870), ngau(90, 150), .35, 600); }, 420);
  } else if (ten === 'may') {
    $('#mat').classList.add('nheo'); setTimeout(() => $('#mat').classList.remove('nheo'), 1100);
    noi(['Ui, lạnh màn hình!', 'Mình không chống nước đâu nha.', 'Ném trúng mắt rồi!'][luotTrung++ % 3], 880, 210);
  } else if (ten === 'den') lacDen();
  else if (ten === 'cay') rungCay();
  else if (ten === 'tach') khoiTim();
  else if (ten === 'nguoi') {
    if (buoc < 3) lamBuoc(); // chưa đắp xong thì quả tuyết thành cục tiếp theo
    else if (buoc === 4 && !mu.roi) { mu.roi = true; mu.vx = huong * ngau(60, 140); mu.vy = -430; if (IT_DONG) { mu.x += huong * 60; mu.y = SAN; mu.ve(); } else vat.add(mu); }
    else lam(xay(), [0, -5, 5, -3, 0].map(r => ({ transform: `rotate(${r}deg)` })), 420);
  } else {
    claudeNoi('Á! Chơi vậy hả?');
    if (!IT_DONG && tay?.v !== claude) { claude.vx = huong * 170; claude.vy = -330; claude.im = true; vat.add(claude); }
    setTimeout(nemTra, 1300);
  }
}
// chú Claude ném trả về phía người xem, quả tuyết to dần rồi vỡ
function nemTra() {
  if (!tuyetDangCo() || tay?.v === claude || !hien) return;
  const [a, b] = tro.x < 0 ? [1150, 260] : toaDo(tro.x, tro.y), tx = Math.max(mep[0] + 60, Math.min(mep[1] - 60, a)), ty = Math.max(70, Math.min(420, b)), x = claude.x + 30, y = claude.y - 60;
  claudeNoi('Trả nè!');
  if (IT_DONG) { dinhTuyet(tx, ty, 2.4, 1500); return; }
  const n = them('circle', { r: 15, class: 'tuyet' }), o = (k, c) => `translate(${x + (tx - x) * k}px,${y + (ty - y) * k - 170 * 4 * k * (1 - k)}px) scale(${c})`;
  lam(n, [0, .2, .4, .6, .8, 1].map(k => ({ transform: o(k, .8 + k * 1.6) })), 760, { easing: 'linear' }).onfinish = () => { n.remove(); dinhTuyet(tx, ty, 2.6, 1500); };
}
// bấm vào ụ tuyết: tự ném lần lượt vào từng món
let luotNem = 0;
function tuNem() {
  const ten = ['meo', 'may', 'nguoi', 'claude'][luotNem++ % 4], o = vungBan().find(v => v.ten === ten), v = quaTuyet(1150, 350), tx = o.x + o.w / 2, ty = o.y + Math.min(26, o.h / 2);
  tatGoi();
  if (IT_DONG) { v.x = tx; v.y = ty; v.cham(); return; }
  [v.vx, v.vy] = nemToi(v.x, v.y, tx, ty, ten === 'meo' ? .75 : .62); v.nham = ten; vat.add(v);
}

/* ── Phản ứng của từng món ── */
function lacDen() { lam($('.day-keo'), [0, 24, -20, 14, -9, 4, 0].map(r => ({ transform: `rotate(${r}deg)` })), 1300, { easing: 'ease-in-out' }); }
const lac = (n, ds, ms) => { const g = n.style.transform; lam(n, ds.map(r => ({ transform: `${g} rotate(${r}deg)` })), ms); };
let voi = 0;
function chamTach() {
  if (muaNay.ma === 'xuan') { lac($('.dao'), [0, -6, 6, -4, 3, 0], 620); roiCanh([[1040, 216], [1080, 232], [996, 218], [1026, 258]], 8, '#f39aa8', '#d2596d'); return; }
  if (muaNay.ma === 'ha') {
    voi = (voi + 1) % 4; $('.nuoc').style.transform = `scaleY(${1 - voi / 3})`; lac($('.tach'), [0, -3, 3, 0], 300);
    noi(['Đầy lại rồi nè.', 'Ực.', 'Ực ực.', 'Rột rột… hết rồi!'][voi], 1060, 300); return;
  }
  khoiTim();
}
function khoiTim() {
  const n = them('path', { d: 'M0 14C-22 -2 -18 -20 -6 -18C-2 -17 0 -13 0 -10C0 -13 2 -17 6 -18C18 -20 22 -2 0 14Z', class: 'net' });
  n.style.transform = 'translate(1030px,250px)';
  lam(n, [{ transform: 'translate(1030px,304px) scale(.2)', opacity: 0 }, { transform: 'translate(1024px,262px) scale(1)', opacity: 1, offset: .3 }, { transform: 'translate(1036px,214px) scale(1.35)', opacity: 1, offset: .7 }, { transform: 'translate(1026px,170px) scale(1.7)', opacity: 0 }], 2200);
  setTimeout(() => n.remove(), 2170);
}
const chau = $$('#cay circle').map(n => ({ hinh: n, x: +n.getAttribute('cx'), y: +n.getAttribute('cy') + 11, x0: +n.getAttribute('cx'), y0: +n.getAttribute('cy') + 11, vx: 0, vy: 0, nay: .55, tuDo: true, ve() { this.hinh.style.transform = `translate(${this.x - this.x0}px,${this.y - this.y0}px)`; } }));
let treoLai;
function rungCay() {
  lac($('#cay .rung'), [0, -5, 5, -4, 3, -1, 0], 700);
  if (muaNay.ma === 'xuan') roiCanh([[350, 78], [284, 206], [442, 168], [438, 254], [364, 152], [356, 238], [400, 214]].map(([x, y]) => trenCay(x, y)), 12, '#f7c52f', '#c98412');
  else if (muaNay.ma === 'ha') chuonBay();
  else if (muaNay.ma === 'thu') themLa(10, true);
  if (IT_DONG) return;
  const o = $('#cay .la-cay').getBoundingClientRect();
  if (hat.length < 90) hat.push(...Array.from({ length: 16 }, () => taoHat({ x: ngau(o.left, o.right), y: ngau(o.top, o.bottom), vx: ngau(-90, 90), vy: ngau(-60, 80), tam: true })));
  if (!goc.classList.contains('noel')) return;
  for (const c of chau) if (c.y === c.y0) { c.vx = ngau(-150, 150); c.vy = ngau(-120, 0); vat.add(c); }
  clearTimeout(treoLai); treoLai = setTimeout(treoChau, 3400);
}
function treoChau() {
  clearTimeout(treoLai);
  for (const c of chau) { if (c.y === c.y0 && c.x === c.x0) continue; vat.delete(c); const cu = c.hinh.style.transform; c.x = c.x0; c.y = c.y0; c.vx = c.vy = 0; c.hinh.style.transform = ''; lam(c.hinh, [{ transform: cu }, { transform: 'none' }], 700, { easing: 'cubic-bezier(.3,1.3,.5,1)' }); }
}

/* ── Gợi ý cạnh ụ tuyết, lì xì, đống lá: thử rồi thì thôi nhắc ── */
const daThu = new Set(), tatGoi = () => { daThu.add(muaNay.ma); $('#goi-tuyet').hidden = true; };

/* ── Cánh hoa, lá rụng từ từ rồi đậu lại ── */
const trenCay = (x, y) => DOC.matches ? [1303 + (x - 369) * .42, SAN + (y - SAN) * .42] : [x, y];
const nho = (x, y, r, k = 1) => `translate(${x}px,${y}px) rotate(${r}deg) scale(${k}) translate(-12px,-12px)`;
// dich(): nơi đậu [x, y]; dau(hinh, góc): việc làm khi đậu xong
function thaTroi([x0, y0], d, nen, net, dich, dau) {
  const hinh = them('path', { d, fill: nen, stroke: net, 'stroke-width': 1.7, class: 'canh-hoa' }), T = ngau(1.7, 3), pha = ngau(0, 6), goc0 = ngau(-300, 300), gocCuoi = ngau(-60, 60);
  const v = {
    x: x0, y: y0, k: 0,
    troi(s) {
      const k = this.k = IT_DONG ? 1 : Math.min(1, this.k + s / T), [a, b] = dich();
      this.x = x0 + (a - x0) * k + Math.sin(k * 11 + pha) * 26 * (1 - k); this.y = y0 + (b - y0) * k ** 1.5 - Math.sin(k * Math.PI) * 24;
      hinh.style.transform = nho(this.x, this.y, goc0 * (1 - k) + gocCuoi);
      if (k === 1) dau(hinh, gocCuoi);
      return k === 1;
    }
  };
  if (IT_DONG) v.troi(0); else { hinh.style.transform = nho(x0, y0, goc0); vat.add(v); }
}
const tanDi = (n, ms) => setTimeout(() => { const a = lam(n, [{ opacity: 1 }, { opacity: 0 }], 600); if (a) a.onfinish = () => n.remove(); else n.remove(); }, ms);
function roiCanh(tu, so, nen, net) {
  if (vat.size > 30) return;
  for (let i = 0; i < so; i++) {
    const noi = i % 3, lech = ngau(-26, 26), x = ngau(660, 1240), cao = ngau(-3, 5);
    const dich = noi === 0 ? () => [822 + lech, 100 + cao] : noi === 1 ? () => [claude.x + lech, claude.y - 66 + cao] : () => [x, SAN - 5];
    thaTroi(tu[i % tu.length], CANH, nen, net, dich, (n, r) => {
      if (noi === 1) { $('#clawd-hinh').append(n); n.style.transform = `translate(${7.5 + lech / 6}px,${-.7 + cao / 6}px) scale(.1667) rotate(${r}deg) translate(-12px,-12px)`; } // đi theo chú Claude
      tanDi(n, noi < 2 ? 9000 : 4000);
    });
  }
}

/* ── Xuân: lì xì, bánh chưng ── */
const liXi = {
  x: 1146, y: SAN, vx: 0, vy: 0, nua: 24, nay: .25,
  ve() { $('#li-xi').style.transform = `translate(${this.x - 1146}px,${this.y - SAN}px)`; datNut($('#nut-li-xi'), this.x - 30, this.y - 62, 60, 62); },
  veNha() { vat.delete(this); this.x = 1146; this.y = SAN; this.vx = this.vy = 0; this.ve(); },
  tha() {
    if (Math.hypot(this.x - claude.x, this.y - 28 - (claude.y - 30)) > 85) return false;
    const cu = $('#li-xi').style.transform; this.veNha();
    lam($('#li-xi'), [{ transform: cu, opacity: 1 }, { transform: cu + ' scale(.9)', opacity: 0, offset: .3 }, { transform: 'none', opacity: 0, offset: .8 }, { transform: 'none', opacity: 1 }], 2600);
    claudeNoi('Cảm ơn nha! Phát tài phát lộc!');
    setTimeout(() => { canh.classList.remove('goi-clawd'); lam($('#clawd-hinh'), [{ transform: 'none' }, { transform: 'scale(1.06,.68)', offset: .3 }, { transform: 'scale(1.06,.68)', offset: .6 }, { transform: 'none' }], 900); }, 1500);
    return true;
  }
};
const CHUC = ['Năm mới code chạy ngay lần đầu.', 'Chúc bạn một năm ít bug.', 'An khang, thịnh vượng, ngủ đủ giấc.', 'Vạn sự như ý, deadline thong thả.'];
let luotChuc = 0;
function moLiXi() {
  tatGoi();
  const b = $('#li-xi').classList; b.add('mo-bao');
  noi(CHUC[luotChuc++ % 4], 1120, liXi.y - 84, () => b.remove('mo-bao'));
  roiCanh([[liXi.x, liXi.y - 60]], 5, '#f7c52f', '#c98412');
}
let lucNgui = -9999;
function meoNgui() {
  if (performance.now() - lucNgui < 3400) return;
  lucNgui = performance.now(); meoDay('Ngửi ngửi… thơm ghê!');
  lam($('#meo'), [0, 3, 0, 3, 0, 3, 0].map(y => ({ transform: `translateY(${y}px)` })), 900);
}

/* ── Món chú Claude làm xong thì cầm được: bánh chưng, đèn ông sao ── */
const mon = {
  x: 891, y: SAN, vx: 0, vy: 0, nua: 40, nay: .25,
  ve() { xay().style.transform = `translate(${(this.x - 891) / 6}px,${(this.y - SAN) / 6}px) rotate(${Math.max(-20, Math.min(20, this.vx * .02))}deg)`; this.datCho(); if (tay?.v === this) soi(true); },
  datCho() { datNut($('#nut-nguoi'), this.x - 41, this.y - 94, 82, 92); },
  gan() { if (muaNay.ma === 'xuan' && Math.hypot(this.x - 800, this.y - 45 - 140) < 120) meoNgui(); },
  tha() { soi(false); return false; }
};
let henSoi;
function soi(bat) {
  clearTimeout(henSoi); bat = bat && muaNay.ma === 'thu';
  goc.classList.toggle('dang-soi', bat); if (!bat) return;
  const m = canh.getScreenCTM(); goc.style.setProperty('--sx', m.e + mon.x * m.a + 'px'); goc.style.setProperty('--sy', m.f + (mon.y - 60) * m.a + 'px');
}

/* ── Hạ: diều, chuồn chuồn ── */
const dieu = {
  x: 891, y: 337, vx: 0, vy: 0, nha: [985, 130], lucCham: 0,
  ve() {
    const a = this.x - 891, b = this.y - 382, xa = Math.hypot(a, b); // dây dài có hạn
    if (xa > 470) { this.x = 891 + a * 470 / xa; this.y = 382 + b * 470 / xa; }
    const x = (this.x - 891) / 6, y = (this.y - 337) / 6, k = tay?.v === this ? .5 : .3;
    $('.dieu').style.transform = `translate(${x}px,${y}px) rotate(${Math.max(-40, Math.min(40, this.vx * .05))}deg)`;
    $('.day-dieu').setAttribute('d', `M6.5 13Q${6.5 + x * k} ${13 + (y - 7.5) * (k === .5 ? .5 : .62)} ${6.5 + x} ${5.5 + y}`);
    if (Math.hypot(this.x - this.nx, this.y - this.ny) > 12 || !this.nx) this.datCho();
  },
  datCho() { this.nx = this.x; this.ny = this.y; datNut($('#nut-nguoi'), this.x - 46, this.y - 46, 92, 108); },
  gan() {
    if (this.x < 1070 || this.x > 1196 || this.y < 84 || this.y > 226 || performance.now() - this.lucCham < 1500) return;
    this.lucCham = performance.now(); lacDen();
  },
  tha() { if (IT_DONG) { [this.x, this.y] = this.nha; this.vx = 0; this.ve(); } return true; }, // không rơi, gió đưa về chỗ
  nhip(s, t) {
    gio[0] *= 1 - .4 * s; gio[1] *= 1 - .7 * s;
    if (muaNay.ma !== 'ha' || buoc < 4) return;
    if (tay?.v === this) {
      const luc = tay.mau.at(-1)?.[0] ?? t, [a, b] = t - luc < 140 ? tocDoTay(tay.mau, luc) : [0, 0], m = canh.getScreenCTM().a, k = Math.min(1, s * 7);
      if (Math.hypot(a, b) > 160) { gio[0] += (Math.max(-620, Math.min(620, a * m * .7)) - gio[0]) * k; gio[1] += (Math.max(-300, Math.min(300, b * m * .45)) - gio[1]) * k; }
      return;
    }
    const a = this.nha[0] + Math.sin(t / 1100) * 16 + Math.max(-60, Math.min(60, gio[0] * .15)), b = this.nha[1] + Math.sin(t / 760) * 9;
    this.vx += ((a - this.x) * 9 - this.vx * 3) * s; this.vy += ((b - this.y) * 9 - this.vy * 3) * s;
    this.x += this.vx * s; this.y += this.vy * s; this.ve(); this.gan();
  }
};
const monNay = () => muaNay.ma === 'ha' && buoc === 4 ? dieu : mon;
let chieu = -1;
function luonDieu() { dieu.vx = chieu * 620; dieu.vy = -240; if (!IT_DONG) gio[0] = chieu * 520; chieu = -chieu; }
// chuồn chuồn: mỗi lần rung cây thì đổi chỗ đậu
const DAU = [[836, 92], [1136, 92], [1088, 232], [672, 158]];
let chuon = null, luotDau = 0;
function chuonBay() {
  const [a, b] = DAU[luotDau++ % 4];
  if (!chuon) {
    const [x, y] = trenCay(369, 180); chuon = { x, y };
    chuon.hinh = them('g', { class: 'chuon' });
    chuon.hinh.innerHTML = '<g class="canh-chuon" fill="#fffaf0" stroke="var(--muc)" stroke-width="2.5"><ellipse cx="-6" cy="-17" rx="6" ry="17" transform="rotate(-24 -6 0)"/><ellipse cx="5" cy="-17" rx="6" ry="17" transform="rotate(16 5 0)"/></g><path d="M-30 5L10 -1" stroke="var(--muc)" stroke-width="9" stroke-linecap="round"/><path d="M-30 5L10 -1" stroke="#e2533f" stroke-width="4.5" stroke-linecap="round"/><circle cx="16" cy="-2" r="7" fill="#e2533f" stroke="var(--muc)" stroke-width="2.5"/>';
  }
  const c = chuon, x0 = c.x, y0 = c.y, h = a < x0 ? -1 : 1; let k = 0;
  c.hinh.classList.remove('dau');
  c.troi = s => {
    k = IT_DONG ? 1 : Math.min(1, k + s / 1.7);
    const e = k * k * (3 - 2 * k);
    c.x = x0 + (a - x0) * e + Math.sin(k * 12) * 26 * (1 - k); c.y = y0 + (b - y0) * e - Math.sin(k * Math.PI) * 70 + Math.sin(k * 17) * 12 * (1 - k);
    c.hinh.style.transform = `translate(${c.x}px,${c.y}px) scale(${h},1)`;
    if (k === 1) { c.hinh.classList.add('dau'); if (a === 836) meoDay('Con gì trên đầu vậy?'); }
    return k === 1;
  };
  if (IT_DONG) c.troi(0); else vat.add(c);
}

/* ── Thu: đống lá, thỏ ngọc ── */
const DONG_LA = 1148;
let laDong = [];
function themLa(so, tuCay) {
  for (let i = 0; i < so && laDong.length + [...vat].filter(v => v.la).length < 28; i++) {
    const cao = Math.random() ** 1.4, x = DONG_LA + ngau(-42, 42) * (1 - cao * .75), y = SAN - 8 - cao * 32, [, nen, net] = MUA.thu.bay[i % 2];
    const xong = n => { laDong.push(n); $('#nut-tuyet').hidden = false; };
    if (tuCay) { thaTroi(trenCay(ngau(280, 450), ngau(100, 280)), LA, nen, net, () => [x, y], xong); const v = [...vat].at(-1); if (v?.troi) v.la = true; continue; }
    const n = them('path', { d: LA, fill: nen, stroke: net, 'stroke-width': 1.7, class: 'canh-hoa' }); n.style.transform = nho(x, y, ngau(-70, 70), 1.15); xong(n);
  }
}
function tungLa() {
  tatGoi();
  for (const n of laDong) {
    const g = n.style.transform, x = ngau(-190, 190), y = ngau(-250, -90), a = lam(n, [{ transform: g }, { transform: `translate(${x * .7}px,${y}px) ${g} rotate(${x}deg)`, offset: .35, easing: 'ease-in' }, { transform: `translate(${x}px,${ngau(10, 60)}px) ${g} rotate(${x * 3}deg)`, opacity: 1, offset: .9 }, { transform: `translate(${x}px,60px) ${g} rotate(${x * 3}deg)`, opacity: 0 }], ngau(1300, 2000));
    if (a) a.onfinish = () => n.remove(); else n.remove();
  }
  laDong = []; $('#nut-tuyet').hidden = true;
}
let henTho;
function hienTho() {
  const g = $('#tho').parentNode.parentNode.classList; clearTimeout(henTho);
  if (g.contains('co-tho')) { g.remove('co-tho'); return; }
  g.add('co-tho'); noi('Thỏ ngọc nè!', 1000, 84); henTho = setTimeout(() => g.remove('co-tho'), 5000);
}

/* ── Tai nghe: bấm nghe một đoạn, bấm nữa thì tắt. [phím, số nhịp], giai điệu tự viết ── */
const GIAI = { // [mili giây một nhịp, các nốt]
  xuan: [190, [[7, 1], [9, 1], [12, 2], [9, 1], [12, 1], [14, 2], [16, 1], [14, 1], [12, 1], [9, 1], [7, 4], [4, 1], [7, 1], [9, 2], [7, 1], [9, 1], [12, 2], [14, 1], [12, 1], [9, 1], [7, 1], [12, 4]]],
  ha: [210, [[0, 1], [4, 1], [7, 1], [4, 1], [9, 2], [7, 2], [5, 1], [9, 1], [12, 1], [9, 1], [7, 3], [4, 1], [2, 1], [5, 1], [9, 1], [5, 1], [11, 2], [7, 2], [12, 1], [11, 1], [9, 1], [7, 1], [12, 3]]],
  thu: [330, [[12, 2], [9, 1], [7, 2], [4, 1], [7, 1], [9, 1], [7, 3], [4, 1], [2, 2], [0, 1], [2, 1], [4, 1], [7, 2], [9, 1], [7, 1], [4, 1], [2, 1], [0, 3]]],
  dong: [270, [[7, 1], [12, 1], [11, 1], [7, 1], [9, 1], [4, 2], [5, 1], [9, 1], [7, 1], [4, 1], [2, 3], [7, 1], [12, 1], [14, 1], [12, 1], [11, 1], [9, 2], [7, 1], [5, 1], [4, 1], [2, 1], [0, 3]]]
};
let hen = [];
$('#nut-tai').onclick = e => {
  const dangKeu = hen.length; hen.forEach(clearTimeout); hen = [];
  e.currentTarget.setAttribute('aria-pressed', !dangKeu);
  if (dangKeu) return;
  let t = 0; const [ms, not] = GIAI[muaNay.ma];
  for (const [k, nhip] of not) {
    hen.push(setTimeout(() => {
      tieng(k);
      const o = tai.hinh.getBoundingClientRect(), [x, y] = toaDo(o.x + o.width / 2, o.y);
      const n = them('path', { d: 'M6 0C6 5 -5 6 -5 1C-5 -3 1 -4 4 -3L4 -24C10 -21 15 -18 13 -9C11 -14 9 -16 6 -16Z', class: 'not-nhac' }), dx = ngau(-34, 34);
      n.style.transform = `translate(${x}px,${y}px)`;
      lam(n, [{ transform: `translate(${x}px,${y + 8}px) scale(.5)`, opacity: 0 }, { transform: `translate(${x + dx / 2}px,${y - 22}px)`, opacity: 1, offset: .3 }, { transform: `translate(${x + dx}px,${y - 66}px) rotate(${dx / 2}deg)`, opacity: 0 }], 1100);
      setTimeout(() => n.remove(), 1070);
    }, t));
    t += nhip * ms;
  }
  hen.push(setTimeout(() => { hen = []; $('#nut-tai').setAttribute('aria-pressed', false); }, t));
};

/* ── Dây đèn: bấm từng bóng ── */
const dayDen = $('#day-den'), bongDen = $$('.bong-den').map((n, i) => {
  const nut = document.createElement('button');
  nut.className = 'cham'; nut.setAttribute('aria-label', `Bóng đèn ${i + 1}`); nut.setAttribute('aria-pressed', true);
  nut.onclick = () => nut.setAttribute('aria-pressed', !n.classList.toggle('tat'));
  return { n, nut, x: i * 120 - 360 };
});
phimMuiTen(dayDen, 1);

$('#nut-cay').onclick = rungCay;
$('#nut-tach').onclick = chamTach;
$('#nut-tuyet').onclick = () => tuyetDangCo() ? tuNem() : tungLa();
$('#nut-li-xi').onclick = moLiXi;
$('#nut-trang').onclick = hienTho;
$('#nut-nguoi').onclick = () => {
  if (mu.roi) { mu.doi(); claudeNoi('Đội lại rồi, bảnh ghê.'); return; }
  if (buoc < 4) { lamBuoc(); return; }
  if (tuyetDangCo()) lam($('.mu'), [{ transform: 'none' }, { transform: 'translateY(-5px) rotate(14deg)' }, { transform: 'none' }], 520);
  else if (muaNay.ma === 'ha') luonDieu();
  else {
    lac(xay(), [0, -4, 4, -2, 0], 420);
    if (muaNay.ma === 'xuan') meoNgui(); else { soi(true); henSoi = setTimeout(() => soi(false), 2400); }
  }
};
// vuốt mèo bằng chuột
let vuot = 0;
$('#nut-meo').addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  vuot += Math.hypot(e.movementX, e.movementY);
  if (vuot > 420 && $('#bong').hidden) { vuot = 0; noi('Rừ rừ…', 866, 96); }
});
$('#nut-meo').addEventListener('pointerleave', () => vuot = 0);

/* ── Cầm và kéo ── */
function choCam(nut, lay) {
  let p = null, keo = false;
  nut.classList.add('cam');
  nut.addEventListener('pointerdown', e => { if (e.button || tay) return; nut.setPointerCapture(e.pointerId); p = e; keo = false; });
  nut.addEventListener('pointermove', e => {
    if (e.pointerId !== p?.pointerId) return;
    const [x, y] = toaDo(e.clientX, e.clientY);
    if (!keo) {
      if (Math.hypot(e.clientX - p.clientX, e.clientY - p.clientY) < NHAY) return;
      const o = toaDo(p.clientX, p.clientY), v = lay(...o); if (!v) return; keo = true; // tính từ chỗ đặt tay, để món không giật
      vat.delete(v); tay = { v, dx: v.x - o[0], dy: v.y - o[1], mau: [] }; v.cam?.();
    }
    if (!tay) return;
    const { v, dx, dy, mau } = tay;
    mau.push([e.timeStamp, x, y]); if (mau.length > 8) mau.shift();
    v.x = x + dx; v.y = v.tuyet ? y + dy : Math.min(SAN, y + dy);
    v.vx = v.tuyet ? 0 : tocDoTay(mau, e.timeStamp)[0] * .5; v.ve(); v.gan?.();
  });
  const buong = e => {
    if (e.pointerId !== p?.pointerId) return;
    p = null; if (!keo || !tay) return;
    const { v, mau } = tay; tay = null;
    [v.vx, v.vy] = e.type === 'pointerup' ? tocDoTay(mau, e.timeStamp) : [0, 0];
    if (v.tuyet || v === liXi || (v === claude && muaNay.ma === 'thu')) tatGoi();
    if (v.tha?.()) return;
    if (!IT_DONG) { vat.add(v); return; }
    v.vx = v.vy = 0; if (v.cham?.()) return;
    v.y = SAN; v.ve(); v.nam?.();
  };
  nut.addEventListener('pointerup', buong); nut.addEventListener('pointercancel', buong);
  nut.addEventListener('click', e => { if (keo && e.detail) { keo = false; e.stopImmediatePropagation(); } }, true); // vừa kéo xong thì không tính là bấm
}
choCam($('#nut-clawd'), () => { claude.im = false; return claude; });
choCam($('#nut-tai'), (x, y) => { if (tai.deo) { tai.x = x; tai.y = y + 64 * tai.co; } return tai; });
choCam($('#nut-tuyet'), (x, y) => tuyetDangCo() ? quaTuyet(x, y) : null);
choCam($('#nut-li-xi'), () => liXi);
choCam($('#nut-nguoi'), () => buoc < 4 || tuyetDangCo() ? null : muaNay.ma === 'ha' ? dieu : mon);

/* ── Nhịp chung ── */
let hien = true, nhipTruoc = 0, dangNhip = false;
function nhip(t) {
  dangNhip = hien; if (!hien) return;
  requestAnimationFrame(nhip);
  const s = Math.min(.05, (t - nhipTruoc) / 1000); nhipTruoc = t;
  for (const v of vat) {
    if (v.troi) { if (v.troi(s)) vat.delete(v); continue; }
    const n = Math.ceil(s * 120); // chia nhỏ để vật bay nhanh không lọt qua nhau
    for (let i = 0; i < n; i++) {
      const nam = roiXuong(v, s / n, SAN);
      if (!v.tuyet && !v.tuDo) { const x = Math.max(mep[0] + v.nua, Math.min(mep[1] - v.nua, v.x)); if (x !== v.x) { v.x = x; v.vx *= -.5; } }
      if (v.cham?.()) { vat.delete(v); break; }
      if (nam) { vat.delete(v); v.nam?.(); break; }
    }
    if (v.tuyet && (v.x < mep[0] - 80 || v.x > 2200)) { v.bo(); vat.delete(v); }
    v.ve();
  }
  // chú Claude đi tới đi lui; bị thả ở xa thì chạy về chỗ
  const xa = claude.x < 675 || claude.x > 807, ranh = tay?.v !== claude && !vat.has(claude) && !canh.classList.contains('goi-clawd') && !canh.classList.contains('clawd-ngu');
  canh.classList.toggle('clawd-dung', !ranh && tay?.v !== claude); canh.classList.toggle('clawd-chay', ranh && xa);
  if (ranh && t > 3400) {
    if (claude.x <= 681) claude.huong = 1; else if (claude.x >= 801) claude.huong = -1;
    claude.x += claude.huong * (xa ? 90 : 9) * s; claude.ve();
  }
  if (t - lanCuoi > 25000 && ranh && !xa) canh.classList.add('clawd-ngu');
  dieu.nhip(s, t);
  // mèo hé mắt nhìn theo món đang bay
  const nhin = tay?.v ?? [...vat].find(v => v.troi ? v === chuon : v !== claude || !v.im), m = $('#meo').classList;
  m.toggle('meo-nhin', !!nhin);
  if (nhin) { const x = nhin.x - 836, y = nhin.y - 137, d = Math.hypot(x, y) || 1; $('.mat-mo').style.transform = `translate(${x / d * 4}px,${y / d * 4}px)`; } else $('.mat-mo').style.transform = '';
}
const thuc = () => { lanCuoi = performance.now(); canh.classList.remove('clawd-ngu'); };
for (const s of ['pointerdown', 'click']) khungBan.addEventListener(s, thuc, true);
if (!IT_DONG) new IntersectionObserver(([e]) => { hien = e.isIntersecting; if (hien && !dangNhip) { nhipTruoc = performance.now(); dangNhip = true; requestAnimationFrame(nhip); } }).observe(khungBan);

/* ── Xếp chỗ theo cỡ màn, dọn khi đổi mùa ── */
let docCu;
function xepBan() {
  const c = DOC.matches, dong = tuyetDangCo();
  mep = [toaDo(0, 0)[0], Math.min(1325, toaDo(innerWidth, 0)[0])];
  $('#cay').setAttribute('transform', c ? 'translate(1303 400) scale(.42) translate(-369 -400)' : '');
  if (docCu !== c && tay?.v !== tai) { docCu = c; if (!tai.deo) { vat.delete(tai); tai.veNha(); } }
  if (tai.deo) tai.theo(); else tai.ve();
  claude.nx = 0; claude.x = Math.max(mep[0] + 45, Math.min(mep[1] - 45, claude.x)); claude.ve();
  if (c) datNut($('#nut-cay'), 1264, 258, 80, 142); else datNut($('#nut-cay'), 272, 66, 186, 334);
  datNut($('#nut-tach'), 988, 316, 108, 84); monNay().datCho(); liXi.ve(); datNut($('#nut-trang'), 914, 78, 100, 100); datNut($('#nut-tuyet'), 1110, 354, 80, 50);
 
  const m = canh.getScreenCTM(), g = khungBan.getBoundingClientRect(), [gx, gy] = innerWidth > 1000 ? [1116, 430] : [1200, 452];
  $('#goi-tuyet').style.left = m.e + gx * m.a - g.x + 'px'; $('#goi-tuyet').style.top = m.f + gy * m.a - g.y + 'px';
  dayDen.hidden = !dong; $('#nut-tuyet').hidden = !dong && !laDong.length;
  $('#nut-li-xi').hidden = muaNay.ma !== 'xuan'; $('#nut-trang').hidden = muaNay.ma !== 'thu';
  dayDen.replaceChildren(...bongDen.filter(b => b.x - 14 > toaDo(0, 0)[0]).map((b, i) => { datNut(b.nut, b.x - 24, 410, 48, 40, true); b.nut.tabIndex = i ? -1 : 0; return b.nut; }));
}
function donBan() {
  if (tay && tay.v !== claude && tay.v !== tai) tay = null;
  for (const v of vat) if (v !== claude && v !== tai) vat.delete(v);
  tren.replaceChildren(); $$('#clawd-hinh .canh-hoa').forEach(n => n.remove());
  mu.doi(); treoChau(); soi(false); liXi.veNha(); $('#li-xi').classList.remove('mo-bao'); $('.co-tho')?.classList.remove('co-tho');
  chuon = null; gio[0] = gio[1] = 0; voi = 0; $('.nuoc').style.transform = '';
  laDong = []; if (muaNay.ma === 'thu') themLa(9);
  $('#nut-tuyet').setAttribute('aria-label', tuyetDangCo() ? 'Ném một quả cầu tuyết' : 'Tung đống lá');
  $('#nut-tuyet').classList.toggle('cam', tuyetDangCo());
  $('#goi-tuyet').textContent = { xuan: 'mở lì xì đi', thu: 'thả Claude vào', dong: 'ném tuyết đi' }[muaNay.ma] ?? '';
  $('#goi-tuyet').hidden = daThu.has(muaNay.ma) || muaNay.ma === 'ha';
  xepBan();
}
goc.addEventListener('doimua', donBan);
function doiBuoc() {
  vat.delete(mon); mon.x = 891; mon.y = SAN; mon.vx = mon.vy = 0; xay().style.transform = '';
  dieu.x = 891; dieu.y = 337; dieu.vx = dieu.vy = 0; $('.dieu').style.transform = '';
  const xong = buoc === 4, n = $('#nut-nguoi');
  if (xong && muaNay.ma === 'ha') { if (IT_DONG) [dieu.x, dieu.y] = dieu.nha; dieu.ve(); }
  n.classList.toggle('cam', xong && !tuyetDangCo());
  n.setAttribute('aria-label', xong ? { xuan: 'Bánh chưng, đưa cho mèo ngửi', ha: 'Diều, kéo để đổi gió', thu: 'Đèn ông sao, cầm đi soi', dong: 'Người tuyết' }[muaNay.ma] : 'Món đang làm dở, bấm để làm tiếp');
  monNay().datCho();
}
goc.addEventListener('doibuoc', doiBuoc);
doiBuoc();
new ResizeObserver(xepBan).observe(chinh); // chạy sau doLai trong app.js, lúc khung hình đã đúng
donBan();
