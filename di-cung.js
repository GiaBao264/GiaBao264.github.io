// Chú Claude đi cùng xuống dưới: trèo lên mép trên của thẻ đang xem, cầm món hợp với thẻ đó, bấm vào thì mách cách chơi.
const TAY = '<path fill="#d97757" d="M12.9 4H15V6H12.9Z"/>', TAY_GIO = '<path fill="#d97757" d="M12.9 3H14V5H12.9ZM14 0H16V4H14Z"/>';
const CHO_DUNG = [ // [món cầm, các câu mách], theo đúng thứ tự thẻ trên trang
  [TAY + '<path fill="#6f8fdc" d="M15 -1H17V6H15Z"/><path fill="#ee9a8e" d="M15 -3H17V-1H15Z"/><path fill="#f3d9b1" d="M15 6H17V7H15Z"/><path fill="#8a5a34" d="M15.5 7H16.5V8H15.5Z"/>',
    ['Thử gõ \\frac{1}{2} xem.', 'Gõ \\sqrt{x} là ra dấu căn đó.']],
  [TAY_GIO, ['Giao việc đi, nó dậy liền!', 'Bạn này ngủ hơi nhiều.']],
  [TAY + '<path fill="#6f8fdc" d="M15 0H20V10H15Z"/><path fill="#b9c8f2" d="M15 -1H21V0H15Z"/><path fill="#4a5fa8" d="M20 0H21V9H20Z"/>',
    ['16 bước là tới đích đó.', 'Bí thì bấm “Để máy giải”.']],
  [TAY + '<path fill="#dfe8fb" d="M16 -1H20V3H16Z"/><path fill="#f2b03d" d="M16 -2H20V-1H16ZM16 3H20V4H16ZM15 -1H16V3H15ZM20 -1H21V3H20Z"/><path fill="#8a5a34" d="M15 4H16V5H15ZM14 5H15V7H14Z"/>',
    ['Đọc lời Mít trước nha.', 'Hai người có tội ngồi cạnh nhau.']],
  [TAY + '<path fill="#fff3c9" d="M15 1H17V0H19V1H21V3H15Z"/><path fill="#f7c52f" d="M16 1H17V2H16ZM19 2H20V3H19Z"/><path fill="#fffaf0" d="M15 3H21V9H15Z"/><path fill="#d64533" d="M15 3H16V9H15ZM17 3H18V9H17ZM19 3H20V9H19Z"/>',
    ['Kéo hết sang phải xem!', 'Ăn bắp không? Phim sắp chiếu.']],
  [TAY + '<path fill="#2a2032" d="M14 -2H22V6H14Z"/><path fill="#fffaf0" d="M14.5 -1.5H21.5V5.5H14.5Z"/><path fill="#2a2032" d="M15.5 -.5H16.5V.5H15.5ZM16.5 .5H17.5V1.5H16.5ZM17.5 1.5H18.5V2.5H17.5ZM18.5 2.5H19.5V3.5H18.5ZM19.5 3.5H20.5V4.5H19.5ZM19.5 -.5H20.5V.5H19.5ZM18.5 .5H19.5V1.5H18.5ZM16.5 2.5H17.5V3.5H16.5ZM15.5 3.5H16.5V4.5H15.5Z"/>',
    ['Đánh giữa bàn trước, dễ nối quân.', 'Thấy bốn quân liền là chặn ngay!']],
  [TAY + '<path fill="#6f8fdc" d="M2 -1.6H13V-.4H2ZM1 -.4H2.2V2H1ZM12.8 -.4H14V2H12.8Z"/><path fill="#ee9a8e" d="M.4 1.6H2.4V5H.4ZM12.6 1.6H14.6V5H12.6Z"/>',
    ['Lướt ngang tay qua phím thử đi.', 'Đàn tiếp đi, mình nghe nè.']],
  [TAY_GIO, ['Lần sau ghé nữa nha!', 'Về cẩn thận nhé!']]
];
const NOI_DUNG = [...VIEN, $('.cho')];
const diCung = document.createElement('div'), minh = $('#clawd-hinh').cloneNode(true);
minh.removeAttribute('id'); minh.setAttribute('class', 'minh');
minh.querySelectorAll('.z').forEach(n => n.remove());
minh.querySelector('.tay-clawd').setAttribute('d', 'M0 4H2.1V6H0Z');
minh.insertAdjacentHTML('beforeend', '<g class="tay-phai"></g>');
diCung.className = 'di-cung'; diCung.hidden = true;
diCung.innerHTML = '<button aria-label="Hỏi chú Claude cách chơi"><span><svg viewBox="-1 -5 24 15" aria-hidden="true"></svg></span></button><p class="bong" role="status" hidden></p>';
const [nutMach, loiMach] = diCung.children, hinhMinh = diCung.querySelector('svg');
hinhMinh.append(minh);

let dangO = -1, luotMach = 0, henMach;
function cuDong() { diCung.classList.remove('mach'); void diCung.offsetWidth; diCung.classList.add('mach'); }
function mach(chu) {
  clearTimeout(henMach); loiMach.hidden = false; omChu(loiMach, chu); cuDong();
  henMach = setTimeout(() => loiMach.hidden = true, 3600);
}
nutMach.onclick = () => { const ds = CHO_DUNG[dangO][1]; mach(ds[luotMach++ % ds.length]); };

function datCung() {
  if (dangO < 0) return;
  const o = oTrong(NOI_DUNG[dangO]), lui = dangO === 7 ? 14 : Math.max(22, Math.min(60, innerWidth * .04));
  diCung.style.left = (dangO % 2 && dangO < 7 ? o.x + o.w - lui - diCung.offsetWidth : o.x + lui) + 'px'; diCung.style.top = o.y - 1 + 'px';
}
new ResizeObserver(datCung).observe(chinh);
function toiCho(i) {
  if (i === dangO) return;
  const lanDau = dangO < 0 && !luotMach, dangChon = document.activeElement === nutMach;
  dangO = i; luotMach = 0; clearTimeout(henMach); loiMach.hidden = true;
  diCung.hidden = i < 0; if (i < 0) return;
  minh.lastChild.innerHTML = CHO_DUNG[i][0];
  diCung.classList.toggle('phai', i % 2 === 1 && i < 7); // nét bút vào thẻ từ phía bên kia
  NOI_DUNG[i].before(diCung); datCung(); // đứng ngoài thẻ để bong bóng nằm trên nét bút
  if (dangChon) nutMach.focus({ preventScroll: true });
  lam(hinhMinh, [{ transform: 'translateY(105%)' }, { transform: 'translateY(-16%)', offset: .6 }, { transform: 'none' }], 460);
  if (lanDau && i === 0) mach('Mình đi theo với nha!'); else cuDong();
}
// thẻ nào có mép trên đã vào màn hình thì tính; đứng ở thẻ sau cùng trong số đó
const daToi = new Set();
const canhThe = day => new IntersectionObserver(ds => {
  for (const e of ds) { const i = NOI_DUNG.indexOf(e.target); if (e.isIntersecting) daToi.add(i); else daToi.delete(i); }
  toiCho(Math.max(-1, ...daToi));
}, { rootMargin: `99999px 0px ${day} 0px` });
const xemThe = canhThe('-22%'); VIEN.forEach(n => xemThe.observe(n));
canhThe('-8%').observe(NOI_DUNG[7]); // nút cuối trang nằm sát đáy, không lên cao hơn được
