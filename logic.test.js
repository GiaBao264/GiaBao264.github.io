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
console.log('Đạt hết.');
