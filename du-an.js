// Sáu hình dự án và cây đàn. Luật chơi nằm ở logic.js.

// Tiếng đàn, dùng chung với tai nghe trên bàn. k: số nửa cung tính từ đô giữa
let am, loa;
function tieng(k) {
  am ??= new (window.AudioContext || window.webkitAudioContext)();
  if (!loa) { loa = am.createDynamicsCompressor(); loa.connect(am.destination); }
  am.resume();
  const t = am.currentTime, f = 261.63 * 2 ** (k / 12);
  [[1, .5, 1.8], [2, .16, 1.1], [3, .07, .6], [4, .03, .35]].forEach(([h, to, dai]) => {
    const o = am.createOscillator(), g = am.createGain(); o.frequency.value = f * h;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(to * .5, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + dai);
    o.connect(g).connect(loa); o.start(t); o.stop(t + dai);
  });
}
const nghi = ms => new Promise(r => setTimeout(r, IT_DONG ? 0 : ms));

/* ── RacoTeX ── */
{
  const o = $('#o-tex'), ra = $('#ra-tex'), MAU = [['Euler', 'e^{i\\pi} + 1 = 0'], ['Tích phân', '\\int_0^1 x^2 dx = \\frac{1}{3}'], ['Tổng', '\\sum_{n=1}^{\\infty} \\frac{1}{n^2} = \\frac{\\pi^2}{6}'], ['Căn', 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}']];
  const hien = () => ra.innerHTML = texRaMathML(o.value);
  let luot = 0;
  const go = async s => {
    const t = ++luot;
    for (let i = IT_DONG ? s.length : 0; i <= s.length; i++) { if (t !== luot) return; o.value = s.slice(0, i); hien(); await nghi(45); }
  };
  o.oninput = () => { luot++; hien(); };
  $('#mau-tex').innerHTML = MAU.map(([t], i) => `<button data-i="${i}">${t}</button>`).join('');
  $('#mau-tex').onclick = e => { const i = e.target.dataset.i; if (i) go(MAU[i][1]); };
  hien();
  khiThay($('#tex'), () => { if (!IT_DONG && !luot) go(MAU[1][1]); });
}

/* ── Noxaris ── */
{
  const bot = $('#bot'), loi = $('#loi-bot');
  let ngu;
  bot.onclick = e => {
    const n = e.target.closest('button');
    if (!n) return;
    bot.classList.remove('day'); void bot.offsetWidth; bot.classList.add('day');
    loi.textContent = n.dataset.loi;
    if (!IT_DONG) loi.animate([{ transform: 'scale(.8)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 400, easing: 'cubic-bezier(.16,1,.3,1)' });
    clearTimeout(ngu); ngu = setTimeout(() => { bot.classList.remove('day'); loi.textContent = 'Khò khò…'; }, 7000);
  };
}

/* ── Bloxorz ── */
{
  const S = 40, C = Math.cos(Math.PI / 6), ban = $('#ban-blox'), tin = $('#blox-tin'), NS = 'http://www.w3.org/2000/svg';
  const chieu = ([x, y, z]) => [(x - y) * C * S, (x + y) * S / 2 - z * S];
  const da = (mau, ds, them = '') => `<polygon fill="${mau}" points="${ds.map(p => chieu(p).map(v => v.toFixed(1)).join()).join(' ')}" ${them}/>`;
  const cao = BAN_DO.length, rong = BAN_DO[0].length;
  let nen = '';
  BAN_DO.forEach((d, y) => [...d].forEach((k, x) => {
    if (k === '.') return;
    const z = -.22;
    nen += da('#6f8641', [[x, y + 1, 0], [x + 1, y + 1, 0], [x + 1, y + 1, z], [x, y + 1, z]]) + da('#56692f', [[x + 1, y, 0], [x + 1, y + 1, 0], [x + 1, y + 1, z], [x + 1, y, z]]) + da(k === 'G' ? '#f2b03d' : '#fffaf0', [[x, y, 0], [x + 1, y, 0], [x + 1, y + 1, 0], [x, y + 1, 0]]);
  }));
  ban.setAttribute('viewBox', `${-cao * C * S - 6} ${-S * 1.3} ${(rong + cao) * C * S + 12} ${(rong + cao) * S / 2 + S * 1.3 + 16}`);
  ban.innerHTML = nen + '<g></g>';
  const g = ban.lastChild;

  const hop = s => { const w = s.the === 1 ? 2 : 1, h = s.the === 2 ? 2 : 1, z = s.the ? 1 : 2; return { x: s.c, y: s.h, w, h, z }; };
  // Vẽ khối, đang lăn được phần t (0..1) theo hướng d quanh cạnh đáy
  function ve(s, d, t = 0, roi = 0) {
    const { x, y, w, h, z } = hop(s), a = t * Math.PI / 2, sin = Math.sin(a), cos = Math.cos(a);
    const quay = ([px, py, pz]) => {
      if (d === 'P' || d === 'T') { const k = d === 'P' ? 1 : -1, ax = d === 'P' ? x + w : x, dx = (px - ax) * k; return [ax + k * (dx * cos + pz * sin), py, -dx * sin + pz * cos - roi]; }
      if (d === 'X' || d === 'L') { const k = d === 'X' ? 1 : -1, ay = d === 'X' ? y + h : y, dy = (py - ay) * k; return [px, ay + k * (dy * cos + pz * sin), -dy * sin + pz * cos - roi]; }
      return [px, py, pz - roi];
    };
    const e = .06, X = [x + e, x + w - e], Y = [y + e, y + h - e], Z = [0, z - e], v = (i, j, k) => quay([X[i], Y[j], Z[k]]);
    const mat = [[v(0,0,1),v(1,0,1),v(1,1,1),v(0,1,1)], [v(0,1,0),v(1,1,0),v(1,0,0),v(0,0,0)], [v(1,0,0),v(1,1,0),v(1,1,1),v(1,0,1)], [v(0,1,0),v(0,0,0),v(0,0,1),v(0,1,1)], [v(1,1,0),v(0,1,0),v(0,1,1),v(1,1,1)], [v(0,0,0),v(1,0,0),v(1,0,1),v(0,0,1)]];
    g.innerHTML = mat.map(m => {
      const [p, q, r] = m, u = q.map((n, i) => n - p[i]), w = r.map((n, i) => n - q[i]);
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n);
      if (n[0] + n[1] + n[2] <= 1e-6) return ''; // mặt quay lưng lại
      return da(`color-mix(in srgb, #9db2ea ${Math.round(kep((n[0] * .1 + n[1] * .5 + n[2]) / l) * 100)}%, #3f4f94)`, m);
    }).join('');
  }
  let s = tim(BAN_DO, 'S'), buoc = 0, ban_ = false, may = 0;
  const chay = (ms, viec) => IT_DONG ? viec(1) : new Promise(r => { const t0 = performance.now(), k = t => { const p = kep((t - t0) / ms); viec(p); p < 1 ? requestAnimationFrame(k) : r(); }; requestAnimationFrame(k); });
  const veDau = () => { s = tim(BAN_DO, 'S'); buoc = 0; g.style.opacity = 1; ve(s); };
  async function di(d) {
    if (ban_) return;
    ban_ = true;
    const cu = s, moi = lan(s, d);
    await chay(230, p => ve(cu, d, p * p * (3 - 2 * p)));
    s = moi; buoc++; ve(s);
    tin.textContent = buoc + ' bước';
    if (!conNen(BAN_DO, s) || toiDich(BAN_DO, s)) {
      const thang = conNen(BAN_DO, s);
      may++;
      tin.textContent = thang ? `Tới đích rồi! Hết ${buoc} bước.` : 'Rơi mất rồi. Thử lại nhé.';
      await chay(520, p => { ve(s, '', 0, p * p * (thang ? 2 : 6)); g.style.opacity = 1 - p * p; });
      await nghi(thang ? 900 : 250);
      veDau();
    }
    ban_ = false;
  }
  const bam = d => { may++; di(d); };
  $('#blox .mui').onclick = e => { const n = e.target.closest('button'); if (n) bam(n.dataset.d); };
  $('#blox').onkeydown = e => { const d = { ArrowLeft: 'T', ArrowRight: 'P', ArrowUp: 'L', ArrowDown: 'X' }[e.key]; if (d) { e.preventDefault(); bam(d); } };
  $('#blox-lai').onclick = async () => { may++; while (ban_) await nghi(30); veDau(); tin.textContent = '0 bước'; };
  $('#blox-giai').onclick = async () => {
    if (ban_) return;
    const m = ++may, duong = giaiKhoi(BAN_DO, s);
    if (duong === null) { tin.textContent = 'Từ chỗ này hết đường rồi. Chơi lại nhé.'; return; }
    for (const d of duong) { if (m !== may) return; await di(d); await nghi(90); }
  };
  ve(s);
  // khối rơi từ trên xuống khi vừa cuộn tới
  if (!IT_DONG) khiThay(ban, async () => { if (ban_ || buoc) return; ban_ = true; await chay(700, p => ve(s, '', 0, -5 * (1 - p) ** 3)); ban_ = false; }, .4);
}

/* ── Griductive ── */
{
  const o = $('#nghi'), tin = $('#tin-an'), TOC = ['M52 44C56 14 104 14 108 44', 'M50 50C44 12 74 20 80 12C88 22 116 12 110 50', 'M48 70C40 20 66 16 80 18C100 16 118 24 112 70', 'M54 42L62 18L74 34L82 12L90 34L102 20L106 42'];
  let mo, chon;
  const mat = i => `<svg viewBox="30 0 100 118" aria-hidden="true"><path class="mau" style="fill:${['#a9bf68', '#f2b03d', '#ee9a8e', '#9db2ea'][i]}" d="M84 32C108 32 114 52 112 72C110 94 98 106 84 106C66 106 58 92 56 72C54 50 62 32 84 32Z"/><path class="net" d="M80 28C104 28 110 48 108 68C106 90 94 102 80 102C64 102 54 90 52 68C50 46 58 28 80 28Z${TOC[i]}M72 82C76 ${[88, 87, 78, 82][i]} 86 ${[88, 87, 78, 82][i]} 90 82"/><circle cx="70" cy="60" r="4"/><circle cx="92" cy="60" r="4"/></svg>`;
  const xuLai = () => {
    mo = [0]; chon = null;
    o.innerHTML = VU_AN.map((n, i) => `<button data-i="${i}" aria-pressed="false" aria-label="${n.ten}, chưa kết luận"><span class="mat-truoc giay">${mat(i)}<span>${n.ten}</span></span><span class="mat-sau giay ${n.toi ? '' : 'sach'}"></span></button>`).join('');
    lat(0); tin.textContent = 'Chọn một người trước đã.';
  };
  // manh mối chỉ được đưa vào trang khi thẻ đã lật
  const lat = i => { const n = VU_AN[i], b = o.children[i]; b.dataset.mo = ''; b.setAttribute('aria-label', `${n.ten}, ${n.toi ? 'có tội' : 'vô tội'}: ${n.noi}`); b.lastChild.innerHTML = `${mat(i)}<b>${n.ten} ${n.toi ? 'có tội' : 'vô tội'}</b>“${n.noi}”`; };
  o.onclick = e => {
    const b = e.target.closest('button'); if (!b || 'mo' in b.dataset) return;
    chon = +b.dataset.i; [...o.children].forEach(x => x.setAttribute('aria-pressed', x === b));
    tin.textContent = `${VU_AN[chon].ten}: có tội hay vô tội?`;
  };
  $('#vu-an .chon').onclick = e => {
    const k = e.target.dataset.k; if (!k) return;
    if (chon === null) { tin.textContent = mo.length === 4 ? 'Vụ án khép lại rồi. Bấm Xử lại để chơi tiếp.' : 'Chọn một người trước đã.'; return; }
    const ten = VU_AN[chon].ten, sua = suyRa(VU_AN, mo, chon), b = o.children[chon];
    if (sua === null || sua !== !!+k) {
      tin.textContent = sua === null ? `Chưa đủ manh mối để kết luận về ${ten}. Đoán là không tính.` : `Sai rồi. Đọc lại manh mối về ${ten} nhé.`;
      b.classList.remove('lac'); void b.offsetWidth; b.classList.add('lac'); return;
    }
    mo.push(chon); b.setAttribute('aria-pressed', false); lat(chon); chon = null;
    tin.textContent = mo.length === 4 ? 'Phá án xong! Toàn bộ là suy luận, không đoán câu nào.' : `Chính xác. ${ten} vừa khai thêm một câu.`;
  };
  $('#xu-lai').onclick = xuLai;
  xuLai();
}

/* ── CineMood ── */
{
  const t = $('#tam-trang'), TAM = ['Buồn thiu', 'Hơi xìu', 'Bình thường', 'Vui', 'Phấn khích'];
  const PHIM = [['Chữa lành', '#9db2ea', 'M50 104C10 74 16 40 36 40C46 40 50 50 50 56C50 50 56 40 66 40C86 40 90 74 50 104Z'], ['Tình cảm', '#ee9a8e', 'M22 100C40 90 60 110 80 98M50 92C48 74 50 60 52 50M52 50C36 48 32 28 50 24C68 26 70 46 52 50M51 74C62 74 70 66 72 58'], ['Phiêu lưu', '#a9bf68', 'M10 104L40 46L56 74L68 56L92 104ZM32 62L40 66L48 60M74 30C82 30 84 40 76 42C68 42 66 32 74 30'], ['Hài', '#f2b03d', 'M50 28C78 28 86 50 84 68C80 92 66 102 50 102C32 102 18 90 16 68C14 48 26 28 50 28ZM30 60C34 52 40 52 44 60M58 60C62 52 68 52 72 60M30 74C40 92 60 92 70 74Z'], ['Ca nhạc', '#c6a5de', 'M36 92C36 102 18 104 18 94C18 84 36 82 36 92L36 38L78 28L78 82C78 92 60 94 60 84C60 74 78 72 78 82M36 54L78 44']];
  $('#dai').innerHTML = [PHIM[4], ...PHIM, PHIM[0]].map(([ten, b, d]) => `<figure><svg viewBox="0 0 100 130" style="--b:${b}" aria-hidden="true"><path class="net" d="${d}"/></svg><figcaption>${ten}</figcaption></figure>`).join('');
  const hien = () => {
    const v = +t.value, k = (v - 2) / 2, ten = TAM[Math.round(v)];
    $('#mieng').setAttribute('d', `M${74 - 6 * k} ${86 - 10 * k}Q101 ${86 + 26 * k} ${128 + 6 * k} ${86 - 10 * k}`);
    $('#may-trai').setAttribute('d', `M72 ${36 - 5 * k}L92 ${36 - 5 * Math.abs(k)}`); $('#may-phai').setAttribute('d', `M110 ${36 - 5 * Math.abs(k)}L130 ${36 - 5 * k}`);
    $('#ten-tam').textContent = ten; t.setAttribute('aria-valuetext', `${ten}, gợi ý phim ${PHIM[Math.round(v)][0].toLowerCase()}`);
    $('#phim').style.setProperty('--k', v); $('#phim').style.setProperty('--lo', -v * 60 + 'px');
  };
  let dung = IT_DONG;
  // kéo thì mịn, nhấn phím thì đi từng nấc
  t.addEventListener('pointerdown', () => { dung = true; t.step = .01; }); t.addEventListener('keydown', () => { dung = true; t.step = 1; });
  t.oninput = hien; hien();
  // tự kéo qua một lượt cho người xem hiểu, dừng ngay khi có người chạm vào
  khiThay($('#phim'), () => { const t0 = performance.now(), k = n => { if (dung) return; const p = kep((n - t0) / 5200); t.value = 2 + 2 * Math.sin(p * Math.PI * 13 / 6); hien(); if (p < 1) requestAnimationFrame(k); }; if (!dung) requestAnimationFrame(k); });
}

/* ── Caro ── */
{
  const N = 9, o = $('#ban-caro'), tin = $('#caro-tin'), VE = { x: '<path pathLength="1" d="M12 14C36 38 62 64 88 86"/><path pathLength="1" d="M86 12C64 36 40 60 14 88"/>', o: '<path pathLength="1" d="M56 8C22 6 6 32 10 56C14 84 40 96 64 88C92 78 98 44 82 22C72 10 56 8 44 14"/>' };
  let b, xong, mau, van = 0;
  const vanMoi = () => { b = Array(N * N).fill(''); xong = mau = false; van++; o.innerHTML = b.map((_, i) => `<button tabindex="${i === 40 ? 0 : -1}" aria-label="Hàng ${Math.floor(i / N) + 1} cột ${i % N + 1}, trống"></button>`).join(''); tin.textContent = 'Tới lượt bạn.'; };
  const danh = (i, q) => {
    b[i] = q; const n = o.children[i]; n.dataset.q = q; n.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${VE[q]}</svg>`;
    n.setAttribute('aria-label', n.getAttribute('aria-label').replace('trống', q.toUpperCase()));
    const t = coNam(b, N, i);
    if (t) { const v = van; xong = true; t.forEach((k, j) => setTimeout(() => v === van && o.children[k].classList.add('thang'), IT_DONG ? 0 : 300 + j * 90)); tin.textContent = q === 'x' ? 'Bạn thắng! Đỉnh thật.' : 'Máy thắng ván này. Phục thù không?'; }
    else if (b.every(Boolean)) { xong = true; tin.textContent = 'Hết bàn, hòa nhé.'; }
  };
  let cho = false;
  o.onclick = async e => {
    const n = e.target.closest('button'), i = [...o.children].indexOf(n);
    if (n && mau) { vanMoi(); o.children[i].focus({ preventScroll: true }); }
    if (!n || xong || cho || b[i]) return;
    danh(i, 'x'); if (xong) return;
    cho = true; const v = van; tin.textContent = 'Máy đang nghĩ…'; await nghi(480); cho = false;
    if (v !== van) return;
    danh(mayDanh(b, N), 'o'); if (!xong) tin.textContent = 'Tới lượt bạn.';
  };
  $('#caro-lai').onclick = vanMoi;
  vanMoi(); phimMuiTen(o, N);
  // ván mẫu tự vẽ khi cuộn tới, bấm vào là xóa đi chơi thật
  khiThay(o, async () => {
    if (b.some(Boolean)) return;
    mau = true; tin.textContent = 'Bấm một ô để vào ván mới.';
    for (const [i, q] of [[40, 'x'], [31, 'o'], [48, 'x'], [32, 'o'], [49, 'x'], [39, 'o'], [50, 'x']]) { if (!mau) return; danh(i, q); await nghi(420); }
  });
}

/* ── Đàn piano ── */
{
  const hop = $('#phim-dan'), TEN = ['Đô', 'Đô thăng', 'Rê', 'Rê thăng', 'Mi', 'Fa', 'Fa thăng', 'Sol', 'Sol thăng', 'La', 'La thăng', 'Si'], MAU = ['#f2b03d', '#9db2ea', '#ee9a8e', '#a9bf68', '#c6a5de'];
  const DEN = [1, 3, 6, 8, 10], phim = {};
  let trang = 0;
  const TRANG = 10; // Đô 4 tới Mi 5
  for (let k = 0; k <= 16; k++) {
    const den = DEN.includes(k % 12), n = document.createElement('button');
    n.className = den ? 'den-dan' : 'trang-dan'; n.dataset.k = k; n.tabIndex = k ? -1 : 0; n.setAttribute('aria-label', `${TEN[k % 12]}${k > 11 ? ' cao' : ''}`);
    n.style.setProperty('--n', MAU[k % 5]);
    if (den) n.style.left = trang / TRANG * 100 + '%'; else trang++;
    phim[k] = n; hop.append(n);
  }
  const danh = k => {
    tieng(k);
    const n = phim[k]; n.classList.add('an'); setTimeout(() => n.classList.remove('an'), 170);
    if (IT_DONG) return;
    const v = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); v.setAttribute('viewBox', '0 0 40 56'); v.setAttribute('class', 'not');
    v.innerHTML = '<path d="M18 42C18 52 3 54 3 45C3 37 12 35 14 37L14 5C24 7 34 12 32 26C29 18 24 16 18 16Z"/>';
    v.style.left = n.offsetLeft - (n.classList.contains('den-dan') ? n.offsetWidth / 2 : 0) + n.offsetWidth / 2 - 17 + 'px'; v.style.setProperty('--n', MAU[k % 5]); hop.append(v);
    const x = Math.random() * 50 - 25;
    v.animate([{ transform: 'translateY(0) scale(.5)', opacity: 0 }, { transform: `translate(${x / 2}px,-50px)`, opacity: 1, offset: .25 }, { transform: `translate(${x}px,-150px) rotate(${x}deg)`, opacity: 0 }], { duration: 1500, easing: 'ease-out' }).onfinish = () => v.remove();
  };
  // chuột, ngón tay: bấm rồi vuốt qua các phím; bàn phím: Enter hoặc cách
  const tay = new Map(), duoi = e => document.elementFromPoint(e.clientX, e.clientY)?.closest('#phim-dan button')?.dataset.k;
  phimMuiTen(hop, 1);
  hop.onpointerdown = e => { if (e.button) return; const k = duoi(e); if (k) { dungDan(); tay.set(e.pointerId, k); danh(+k); } };
  addEventListener('pointermove', e => { if (!tay.has(e.pointerId)) return; const k = duoi(e); if (k && k !== tay.get(e.pointerId)) danh(+k); tay.set(e.pointerId, k); });
  // điện thoại chỉ cho phát tiếng khi ngón tay đã nhấc lên, nên xin lại ở đây
  for (const s of ['pointerup', 'pointercancel']) addEventListener(s, e => { if (tay.delete(e.pointerId)) am?.resume(); });
  hop.onclick = e => { const k = e.target.dataset.k; if (k && !e.detail) { dungDan(); danh(+k); } };

  // Khúc hoan ca, nhạc Beethoven, đã hết hạn bản quyền. [phím, số nhịp]
  const BAI = [4,4,5,7,7,5,4,2,0,0,2,4].map(k => [k, 1]).concat([[4, 1.5], [2, .5], [2, 2]], [4,4,5,7,7,5,4,2,0,0,2,4].map(k => [k, 1]), [[2, 1.5], [0, .5], [0, 2]]);
  const nut = $('#tu-dan'); let luot = 0;
  const dungDan = () => { luot++; nut.textContent = 'Nghe một đoạn'; };
  nut.onclick = async () => {
    if (nut.textContent === 'Dừng') return dungDan();
    const t = ++luot; nut.textContent = 'Dừng';
    for (const [k, n] of BAI) { if (t !== luot) return; danh(k); await new Promise(r => setTimeout(r, n * 380)); }
    if (t === luot) dungDan();
  };
}
