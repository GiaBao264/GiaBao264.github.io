/* ══════════════════════════════════════════════════════════════
   app.js - dùng chung cho cả 5 trang.
   KHÔNG sửa chữ ở đây. Mọi nội dung nằm trong content.js.
   File này lo: dựng trang từ content.js, chủ đề sáng tối, hiệu ứng con trỏ.
   ══════════════════════════════════════════════════════════════ */
const FINE   = matchMedia('(pointer:fine)').matches;
const REDUCE = matchMedia('(prefers-reduced-motion:reduce)').matches;
const RICH   = FINE && !REDUCE;

/* ── 0. DỰNG TRANG TỪ content.js ────────────────────────────────
   Phải chạy TRƯỚC mọi thứ khác, vì mấy phần dưới đi tìm .rv, [data-kin]…
   mà những thứ đó do chính hàm này tạo ra. */
(function build(){
  if(typeof CONTENT === 'undefined') return;      /* quên nạp content.js thì thôi */
  const C = CONTENT, page = document.body.dataset.page, root = document.getElementById('root');

  const el = (tag, cls) => { const e = document.createElement(tag); if(cls) e.className = cls; return e; };
  function a(text, url){
    if(!url) { const b = el('span'); b.textContent = text; return b; }
    const n = document.createElement('a');
    n.textContent = text; n.href = url;
    if(/^https?:/.test(url)){ n.target = '_blank'; n.rel = 'noopener'; }
    return n;
  }
  function pair(list){                              /* dùng chung cho rows và links */
    const dl = el('dl', 'rows');
    for(const it of list){
      const row = el('div', 'row');
      const dt = el('dt'); dt.textContent = it.k;
      const dd = el('dd');
      dd.appendChild(it.url ? a(it.v, it.url) : document.createTextNode(it.v));
      row.append(dt, dd); dl.appendChild(row);
    }
    return dl;
  }

  /* tiêu đề tab + mô tả cho Google */
  const meta = document.querySelector('meta[name="description"]');
  if(page === 'home'){
    document.title = C.name;
    if(meta) meta.content = C.about;
  } else if(C.pages[page]){
    document.title = C.pages[page].title + ' - ' + C.name;
    if(meta) meta.content = C.pages[page].lead;
  }

  /* chân trang, giống nhau ở mọi trang */
  const foot = document.getElementById('foot');
  if(foot){
    foot.append('\u00A9 ' + C.footer.year + ' ', a(C.footer.name, C.footer.url));
  }

  if(!root) return;

  if(page === 'home'){
    const shot = el('div', 'shot rv'); shot.style.transitionDelay = '.05s';
    const d3 = el('div', 'shot3d');
    const img = document.createElement('img');
    img.alt = C.photoAlt || ''; img.width = 600; img.height = 760; img.src = C.photo;
    /* ảnh hỏng thì giữ nguyên chỗ trống chứ đừng để bố cục sụp */
    img.onerror = function(){ this.parentElement.style.minHeight = '452px'; this.remove(); };
    d3.appendChild(img); shot.appendChild(d3);

    const info = el('div', 'info rv'); info.style.transitionDelay = '.12s';
    const h1 = el('h1'); const sp = el('span');
    sp.id = 'title'; sp.setAttribute('data-kin', ''); sp.textContent = C.hello;
    h1.appendChild(sp);
    info.append(h1, pair(C.rows), el('div', 'rule'));
    const lk = pair(C.links); lk.className = 'links';
    info.appendChild(lk);

    root.append(shot, info);
  } else {
    const P = C.pages[page]; if(!P) return;
    const h1 = el('h1', 'rv'); h1.setAttribute('data-kin', ''); h1.textContent = P.title;
    const lead = el('p', 'lead rv'); lead.textContent = P.lead;
    const box = el('div', 'rv'); box.style.transitionDelay = '.06s';

    if(P.items && P.items.length){
      for(const it of P.items){
        const e = el('div', 'entry'), t = el('div', 't'), b = el('b'), m = el('span'), p = el('p');
        b.appendChild(a(it.name, it.url));
        m.textContent = it.meta || '';
        p.textContent = it.desc || '';
        t.append(b, m); e.append(t, p); box.appendChild(e);
      }
    } else if(P.empty){
      const p = el('p', 'empty'); p.textContent = P.empty; box.appendChild(p);
    }

    const back = el('a', 'back rv'); back.href = 'index.html'; back.textContent = C.back;
    root.append(h1, lead, box, back);
  }
})();

/* ── 1. TÁCH TIÊU ĐỀ THÀNH TỪNG KÝ TỰ ──────────────────────────
   Mọi tiêu đề cần hiệu ứng đều mang [data-kin]: #title ở trang chủ
   và <h1> ở ba trang con. */
const KIN = [...document.querySelectorAll('[data-kin]')];

function splitTitle(){
  for(const el of KIN){
    const s = el.textContent; el.textContent = '';
    for(const ch of s){                     /* tiếng Việt dạng NFC: mỗi chữ có dấu vẫn là 1 ký tự */
      if(ch === ' '){                       /* khoảng trắng để nguyên dạng text node.
                                               Bọc nó trong <span display:inline-block> thì
                                               trình duyệt gộp mất, chữ dính liền nhau. */
        el.appendChild(document.createTextNode(' '));
        continue;
      }
      const sp = document.createElement('span');
      sp.textContent = ch;
      el.appendChild(sp);
    }
  }
}
splitTitle();

/* ── 2. CHỦ ĐỀ (dark mặc định; đặt sớm trong <head> để khỏi chớp) ──
   Nút là hình mặt trời / mặt trăng vẽ bằng CSS, không viền không nền. */
const tog = document.getElementById('tog');
function setTheme(t){
  document.documentElement.dataset.theme = t;
  if(tog) tog.setAttribute('aria-label', t === 'dark' ? 'Switch to light' : 'Switch to dark');
  const m = document.querySelector('meta[name="theme-color"]');
  if(m) m.content = t === 'dark' ? '#1e2029' : '#f3f3f1';
  try{ localStorage.setItem('theme', t); }catch(e){}
  document.dispatchEvent(new CustomEvent('themechange'));
}
setTheme(document.documentElement.dataset.theme || 'dark');
if(tog) tog.addEventListener('click', ()=>{
  setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
});

/* ── 3. ĐÁNH DẤU TRANG ĐANG MỞ ─────────────────────────────── */
(function(){
  const here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  document.querySelectorAll('.rail a').forEach(a=>{
    const t = (a.getAttribute('href')||'').split('/').pop().toLowerCase();
    if(t === here) a.setAttribute('aria-current','page');
  });
})();

/* Gạch chân luôn chạy trái sang phải, xử lý hoàn toàn trong CSS. */

/* ── 4. HIỆN DẦN KHI CUỘN ──────────────────────────────────── */
const io = new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
}), {threshold:.1, rootMargin:'0px 0px -5% 0px'});
document.querySelectorAll('.rv').forEach(e=>io.observe(e));

if(RICH){
  /* ── 5. AVATAR: nổi lên TRƯỚC, xoay + đốm sáng SAU ──
     Quy toạ độ về hộp GỐC (offsetWidth) chứ không lấy thẳng rect đã scale. */
  const shot = document.querySelector('.shot');
  const shot3d = shot && shot.querySelector('.shot3d');
  if(shot && shot3d){
    const MAX = 9;                       /* góc nghiêng tối đa, độ */
    let tx=0, ty=0, cx=0, cy=0;          /* góc mong muốn và góc hiện tại */
    let canTilt=false, tid=null, raf=null;

    function loop(){
      cx += (tx-cx)*0.16;  cy += (ty-cy)*0.16;      /* nội suy: hết giật, hết khựng */
      shot3d.style.transform = `rotateX(${cy.toFixed(2)}deg) rotateY(${cx.toFixed(2)}deg)`;
      if(Math.abs(tx-cx)>0.02 || Math.abs(ty-cy)>0.02){ raf=requestAnimationFrame(loop); }
      else { raf=null; }
    }
    const kick = ()=>{ if(!raf) raf=requestAnimationFrame(loop); };

    shot.addEventListener('pointerenter', ()=>{
      shot.classList.add('up');                      /* bước 1: nâng, do CSS lo */
      clearTimeout(tid);
      tid = setTimeout(()=>{ canTilt = true; }, 320);/* bước 2: xong mới cho xoay */
    });
    shot.addEventListener('pointermove', e=>{
      const w = shot.offsetWidth, h = shot.offsetHeight;
      const r = shot.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width  * w;  /* quy về toạ độ hộp GỐC */
      const y = (e.clientY - r.top)  / r.height * h;
      shot.style.setProperty('--glow-x', x + 'px');
      shot.style.setProperty('--glow-y', y + 'px');
      if(!canTilt) return;
      tx = ((x - w/2) / (w/2)) *  MAX;
      ty = ((y - h/2) / (h/2)) * -MAX;
      kick();
    });
    shot.addEventListener('pointerleave', ()=>{
      clearTimeout(tid); canTilt = false;
      shot.classList.remove('up');
      tx = 0; ty = 0; kick();                        /* xoay về 0 cũng mượt, không giật về */
    });
  }

  /* ── 6. TIÊU ĐỀ: từng ký tự nhấc lên khi con trỏ đi ngang ── */
  for(const el of KIN){
    el.addEventListener('pointermove', e=>{
      el.classList.add('live');
      for(const sp of el.children){
        const r = sp.getBoundingClientRect();
        const k = Math.max(0, 1 - Math.abs(e.clientX - (r.left + r.width/2)) / 110);
        sp.style.transform = `translate3d(0,${(-k*9).toFixed(2)}px,0)`;
        sp.style.color = k > .55 ? 'var(--pop)' : '';
      }
    });
    el.addEventListener('pointerleave', ()=>{
      el.classList.remove('live');
      for(const sp of el.children){ sp.style.transform=''; sp.style.color=''; }
    });
  }

  /* ── 7. NỀN: lưới số 0/1 soi bằng đèn pin, thỉnh thoảng tự đảo ──
     Vị trí từng số cố định cho tới khi đổi kích thước cửa sổ. Mỗi khung chỉ tô
     những số nằm trong vòng sáng quanh con trỏ, độ mờ giảm dần theo khoảng cách.
     Khoảng cách và bán kính đo bằng một thước ẩn rộng đúng 1cm, không đoán pixel. */
  const cv = document.getElementById('bits');
  if(cv && cv.getContext){
    const ctx = cv.getContext('2d');
    const ruler = document.createElement('div');
    ruler.id = 'ruler'; document.body.appendChild(ruler);
    const CM = ruler.getBoundingClientRect().width || 37.8;
    ruler.remove();

    const STEP = CM * 0.40;          /* khoảng cách giữa hai số, khoảng 0.40cm.
                                        Nới ra so với trước để chỗ phóng to nhất
                                        chữ không chạm vào hàng bên cạnh. */
    const R    = CM * 1.35;          /* bán kính vùng sáng, khoảng 1.35cm */
    const BASE = 9;                  /* cỡ chữ ở rìa vòng sáng, px */
    const MAG  = 2.20;               /* ngay dưới con trỏ thì to gấp bấy nhiêu lần */
    const EASE = 0.22;               /* vòng sáng bám theo con trỏ mượt cỡ nào */
    const MONO = 'px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    const FLIP_MS   = 230;           /* bao lâu đảo một lượt */
    const FLIP_RATE = 0.26;          /* mỗi lượt đảo khoảng bao nhiêu phần số đang sáng */
    let cells = [], W = 0, H = 0, dpr = 1;
    let mx = -9999, my = -9999;      /* con trỏ thật */
    let lx = -9999, ly = -9999;      /* tâm vòng sáng, chạy đuổi theo con trỏ */
    let raf = null, lit = false;

    /* Chỉ soi ở NỀN TRỐNG. Rê vào chữ, vào ảnh, vào nút Note/Project/Lab hay nút
       sáng tối thì tắt hẳn lưới số.
       Cách nhận biết: hỏi trình duyệt xem ngay dưới con trỏ là thẻ nào. Canvas có
       pointer-events:none nên nó không bao giờ tự nhận, còn mấy thẻ bọc dưới đây
       thì trong suốt, không phải nội dung, nên tính là nền. */
    const WRAP = ['page','hero','profile'];
    function onBackdrop(x, y){
      const el = document.elementFromPoint(x, y);
      if(!el || el === document.body || el === document.documentElement) return true;
      return WRAP.some(c => el.classList.contains(c));
    }

    function build(){
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = document.documentElement.clientWidth;
      H = document.documentElement.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      /* đổi cỡ canvas là xoá sạch trạng thái, nên đặt lại căn chữ ở đây.
         Cỡ chữ đặt riêng cho từng số trong draw(). */
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      cells = [];
      for(let y = STEP/2; y < H; y += STEP)
        for(let x = STEP/2; x < W; x += STEP)
          cells.push({x, y, c: Math.random() < 0.5 ? '0' : '1'});
    }

    function colour(){
      return getComputedStyle(document.documentElement).getPropertyValue('--pop').trim() || '#5ecf9e';
    }
    let pop = null;

    function draw(){
      ctx.clearRect(0, 0, W, H);
      if(lx < -1000) return;
      if(!pop) pop = colour();
      for(const c of cells){
        const dx = c.x - lx, dy = c.y - ly;
        const d2 = dx*dx + dy*dy;
        if(d2 > R*R) continue;                       /* ngoài vòng sáng thì bỏ qua */
        const t = 1 - Math.sqrt(d2) / R;
        /* kính lúp: càng gần con trỏ chữ càng to. Bình phương t để chỉ mấy số
           sát con trỏ mới phồng lên rõ, ra ngoài thì về cỡ thường. */
        ctx.font = (BASE * (1 + (MAG - 1) * t * t)).toFixed(1) + MONO;
        ctx.globalAlpha = t * t * 0.85;              /* mờ dần ra mép, giống đèn pin */
        ctx.fillStyle = pop;
        ctx.fillText(c.c, c.x, c.y);
      }
      ctx.globalAlpha = 1;
    }

    /* Tâm vòng sáng KHÔNG nhảy thẳng tới con trỏ mà nội suy dần về phía nó, mỗi
       khung đi 22% quãng còn lại. Nhờ vậy số phóng to / nhỏ lại theo một đường
       cong liên tục thay vì giật từng nấc theo sự kiện chuột. */
    function frame(){
      raf = null;
      if(lx < -1000){ ctx.clearRect(0, 0, W, H); lit = false; return; }
      lit = onBackdrop(mx, my);
      if(!lit){
        ctx.clearRect(0, 0, W, H);
        lx = mx; ly = my;      /* đứng sẵn ở chỗ con trỏ để lúc ra lại nền thì hiện ngay */
        return;
      }
      const dx = mx - lx, dy = my - ly;
      const moving = Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25;
      if(moving){ lx += dx * EASE; ly += dy * EASE; }
      else { lx = mx; ly = my; }
      draw();
      if(moving) raf = requestAnimationFrame(frame);
    }
    const paint = ()=>{ if(!raf) raf = requestAnimationFrame(frame); };

    /* Đảo 0 thành 1 và ngược lại. Chỉ đụng tới mấy ô ĐANG nằm trong vòng sáng:
       đảo ô đang khuất thì không ai thấy, mà vẫn tốn công. */
    setInterval(()=>{
      if(document.hidden || !lit) return;
      let touched = false;
      for(const c of cells){
        const dx = c.x - lx, dy = c.y - ly;
        if(dx*dx + dy*dy > R*R) continue;
        if(Math.random() < FLIP_RATE){ c.c = c.c === '0' ? '1' : '0'; touched = true; }
      }
      if(touched) paint();
    }, FLIP_MS);

    addEventListener('pointermove', e => {
      mx = e.clientX; my = e.clientY;
      if(lx < -1000){ lx = mx; ly = my; }   /* lần đầu thì hiện ngay, đừng bay từ ngoài vào */
      paint();
    }, {passive:true});
    addEventListener('pointerleave', ()=>{ mx = my = lx = ly = -9999; paint(); });
    addEventListener('resize', ()=>{ build(); paint(); });
    document.addEventListener('themechange', ()=>{ pop = null; paint(); });

    build();
  }
}
