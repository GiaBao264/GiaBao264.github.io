const a = require('node:assert'), L = require('./logic.js');

// LaTeX
a.match(L.texRaMathML('\\frac{1}{3}'), /<mfrac><mrow><mn>1<\/mn><\/mrow><mrow><mn>3<\/mn><\/mrow><\/mfrac>/);
a.match(L.texRaMathML('\\int_0^1 x^2'), /<msubsup><mo>∫<\/mo><mn>0<\/mn><mn>1<\/mn><\/msubsup><msup><mi>x<\/mi><mn>2<\/mn><\/msup>/);
for (const s of ['', '}', '{', '^', '\\frac', '}}{{', '\\constructor', 'x^', '\\']) a.ok(L.texRaMathML(s).endsWith('</math>'), s);
a.ok(!L.texRaMathML('{x^}+1').includes('}'), 'gõ dở không thừa ngoặc');
a.ok(!L.texRaMathML('<img src=x onerror=alert(1)>').includes('<img'));

// Bloxorz: lời giải của máy phải đi được thật
let s = L.tim(L.BAN_DO, 'S');
const duong = L.giaiKhoi(L.BAN_DO, s);
a.ok(duong, 'màn phải giải được');
for (const d of duong) { s = L.lan(s, d); a.ok(L.conNen(L.BAN_DO, s)); }
a.ok(L.toiDich(L.BAN_DO, s));
console.log('Bloxorz:', duong.length, 'bước', duong);

// Griductive: lúc đầu chỉ suy ra được Chanh, sau đó ra hết
a.deepEqual([1, 2, 3].map(k => L.suyRa(L.VU_AN, [0], k)), [null, null, true]);
a.deepEqual([1, 2].map(k => L.suyRa(L.VU_AN, [0, 3], k)), [true, false]);

// Caro
const n = 9, b = Array(81).fill(''); [10, 20, 30, 40].forEach(i => b[i] = 'x');
a.equal(L.coNam(b, n, 40), null);
a.ok([0, 50].includes(L.mayDanh(b, n)), 'máy phải chặn bốn quân');
b[50] = 'x'; a.deepEqual(L.coNam(b, n, 30), [10, 20, 30, 40, 50]);
const m = Array(81).fill(''); [7, 8, 9, 10, 11].forEach(i => m[i] = 'x');
a.equal(L.coNam(m, n, 9), null, 'không tính năm quân vắt qua mép');
const d = Array(81).fill(''); [0, 1, 2, 3].forEach(i => d[i] = 'o'); [9, 10, 11, 12].forEach(i => d[i] = 'x');
a.equal(L.mayDanh(d, n), 4, 'thắng được thì thắng luôn');

// Mùa: mùng Một Tết 2027 là 6/2, Tết 2028 là 26/1
for (const [luc, mua] of [['2026-12-25', 'dong noel'], ['2026-11-30', 'dong'], ['2027-01-01', 'dong noel'], ['2027-01-02', 'dong'], ['2027-01-29', 'dong'], ['2027-01-30', 'xuan tet'], ['2027-02-06', 'xuan tet'], ['2027-03-07', 'xuan tet'], ['2027-03-08', 'xuan'], ['2028-01-26', 'xuan tet'], ['2027-04-30', 'xuan'], ['2027-05-01', 'ha'], ['2027-08-01', 'thu'], ['2027-10-31', 'thu'], ['2027-11-01', 'dong']])
  a.equal(L.muaNao(new Date(luc + 'T12:00:00+07:00')).join(' '), mua, luc);
a.equal(L.muaNao(new Date('2027-04-30T17:30:00Z')).join(' '), 'ha', 'tính theo giờ Việt Nam');

// Đồ trên bàn
const v = { x: 0, y: 100, vx: 80, vy: 0 }; let dem = 0, cao = 0;
while (!L.roiXuong(v, 1 / 120, 400) && ++dem < 2000) { a.ok(v.y <= 400, 'không lún qua mặt bàn'); if (v.vy < 0) cao = Math.max(cao, 400 - v.y); }
a.ok(dem < 400 && v.y === 400 && v.vx === 0, 'rơi rồi nằm yên'); a.ok(cao > 20 && cao < 150, 'có nảy, thấp hơn chỗ thả');
const [nx, ny] = L.nemToi(1150, 350, 836, 130, .75), q = { x: 1150, y: 350, vx: nx, vy: ny };
for (let i = 0; i < 90; i++) L.roiXuong(q, 1 / 120, 9999);
a.ok(Math.abs(q.x - 836) < 1 && Math.abs(q.y - 130) < 12, 'ném tự động tới đúng chỗ');
a.deepEqual(L.tocDoTay([[0, 0, 0], [50, 50, 0]], 60), [1000, 0]);
a.deepEqual(L.tocDoTay([[0, 0, 0], [50, 50, 0]], 400), [0, 0], 'giữ yên rồi thả thì rơi thẳng');
a.deepEqual(L.tocDoTay([], 5), [0, 0]); a.equal(Math.round(Math.hypot(...L.tocDoTay([[0, 0, 0], [10, 900, 900]], 12))), 2600, 'vung mạnh mấy cũng có mức trần');
a.equal(L.vungNao([{ ten: 'a', x: 0, y: 0, w: 5, h: 5 }, { ten: 'b', x: 0, y: 0, w: 9, h: 9 }], 3, 3).ten, 'a'); a.equal(L.vungNao([], 1, 1), undefined);
console.log('Đạt hết.');
