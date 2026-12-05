const giamChuyenDong = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tao = (the, id) => { const e = document.createElement(the); e.id = id; document.body.appendChild(e); return e; };

// 1. Nền virus hoạt hình bay (vẽ bằng canvas, không cần file ảnh)
const cv = tao('canvas', 'nen-dong'), c = cv.getContext('2d');
const MAU = [['#ef4444', '#991b1b'], ['#22c55e', '#166534'], ['#3b82f6', '#1e3a8a']];

function tron(g, x, y, r, mau) { g.fillStyle = mau; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }

// Vẽ sẵn mỗi kiểu virus một lần để chạy mượt
function veVirus([sang, dam], kieu) {
  const hinh = document.createElement('canvas'), g = hinh.getContext('2d');
  hinh.width = hinh.height = 200;
  g.translate(100, 100); g.lineCap = 'round';
  const soGai = 9 + kieu * 2;
  for (let i = 0; i < soGai; i++) {            // gai
    const t = i / soGai * Math.PI * 2, x = Math.cos(t), y = Math.sin(t);
    g.strokeStyle = dam; g.lineWidth = 11;
    g.beginPath(); g.moveTo(x * 50, y * 50); g.lineTo(x * 80, y * 80); g.stroke();
    tron(g, x * 82, y * 82, 11, sang);
  }
  tron(g, 0, 0, 62, dam); tron(g, -3, -3, 56, sang);   // thân
  [[-30, -32, 9], [34, -22, 6], [-38, 22, 6], [30, 34, 8]].forEach(p => tron(g, ...p, 'rgba(0,0,0,.18)'));
  [-20, 20].forEach(x => { tron(g, x, -8, 15, '#fff'); tron(g, x * .85, -5, 7, '#111'); tron(g, x * .85 + 3, -8, 2.5, '#fff'); });
  g.strokeStyle = '#111'; g.fillStyle = '#111'; g.lineWidth = 5;
  if (kieu === 0) {                            // mặt cau có
    g.beginPath(); g.moveTo(-36, -30); g.lineTo(-8, -20); g.moveTo(36, -30); g.lineTo(8, -20); g.stroke();
    g.beginPath(); g.arc(0, 34, 14, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
  } else if (kieu === 1) {                     // cười há miệng
    g.beginPath(); g.arc(0, 14, 20, 0, Math.PI); g.fill();
    g.fillStyle = '#fff'; g.fillRect(-10, 14, 8, 8); g.fillRect(3, 14, 8, 8);
  } else {                                     // cười mỉm, má hồng
    g.beginPath(); g.arc(0, 16, 12, .15 * Math.PI, .85 * Math.PI); g.stroke();
    [-36, 36].forEach(x => tron(g, x, 12, 8, 'rgba(255,182,193,.8)'));
  }
  return hinh;
}
const hinhVirus = MAU.flatMap(m => [0, 1, 2].map(k => veVirus(m, k)));

let virus = [];
function khoiTao() {
  cv.width = innerWidth; cv.height = innerHeight;
  const n = Math.max(9, Math.min(24, Math.floor(innerWidth / 60)));
  virus = Array.from({ length: n }, (_, i) => {
    // rải đều theo lưới để không bị dồn một chỗ
    const cot = Math.ceil(Math.sqrt(n * innerWidth / innerHeight)), hang = Math.ceil(n / cot);
    return {
      hinh: hinhVirus[(i * 4) % hinhVirus.length],
      x: (i % cot + Math.random()) / cot * cv.width,
      y: (Math.floor(i / cot) + Math.random()) / hang * cv.height,
      co: 45 + Math.random() * 75,
      vx: (Math.random() - .5) * .8, vy: (Math.random() - .5) * .8,
      goc: Math.random() * 6, pha: Math.random() * 6
    };
  });
}
function ve(t = 0) {
  c.clearRect(0, 0, cv.width, cv.height);
  c.globalAlpha = .65;                          // chỉnh độ rõ của virus ở đây
  virus.forEach(v => {
    if (!giamChuyenDong) { v.x += v.vx; v.y += v.vy; }
    const le = v.co;
    if (v.x < -le) v.x = cv.width + le; else if (v.x > cv.width + le) v.x = -le;
    if (v.y < -le) v.y = cv.height + le; else if (v.y > cv.height + le) v.y = -le;
    c.save();
    c.translate(v.x, v.y + Math.sin(t / 700 + v.pha) * 8);
    c.rotate(Math.sin(t / 1500 + v.goc) * .35);  // lắc lư
    c.drawImage(v.hinh, -v.co / 2, -v.co / 2, v.co, v.co);
    c.restore();
  });
  if (!giamChuyenDong) requestAnimationFrame(ve);
}
khoiTao(); ve();
addEventListener('resize', () => { khoiTao(); if (giamChuyenDong) ve(); });

// 2. Khung hiện dần khi cuộn tới
const khung = document.querySelectorAll('main section');
if (!giamChuyenDong && 'IntersectionObserver' in window) {
  const qs = new IntersectionObserver(ds => ds.forEach(m => {
    if (m.isIntersecting) { m.target.classList.remove('an'); qs.unobserve(m.target); }
  }), { threshold: 0, rootMargin: '0px 0px -60px 0px' });
  khung.forEach(s => { s.classList.add('an'); qs.observe(s); });
}

// 3. Thanh tiến độ, tô sáng menu, nút lên đầu trang
const thanh = tao('div', 'tien-do'), nut = tao('button', 'len-dau');
nut.textContent = '↑'; nut.setAttribute('aria-label', 'Lên đầu trang');
nut.onclick = () => scrollTo({ top: 0 });
const lienKet = document.querySelectorAll('nav a');
function khiCuon() {
  const max = document.documentElement.scrollHeight - innerHeight;
  thanh.style.width = (max > 0 ? scrollY / max * 100 : 0) + '%';
  nut.classList.toggle('hien', scrollY > 400);
  let ht = '';
  khung.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .4) ht = s.id; });
  if (max > 0 && scrollY >= max - 2) ht = khung[khung.length - 1].id;
  lienKet.forEach(a => a.classList.toggle('dang-xem', a.hash === '#' + ht));
}
addEventListener('scroll', khiCuon, { passive: true });
khiCuon();

// 4. Bấm vào hình để phóng to
const lop = tao('div', 'phong-to'), anhTo = lop.appendChild(document.createElement('img'));
document.querySelectorAll('figure img').forEach(i => i.onclick = () => {
  anhTo.src = i.src; anhTo.alt = i.alt; lop.classList.add('mo');
});
lop.onclick = () => lop.classList.remove('mo');
addEventListener('keydown', e => { if (e.key === 'Escape') lop.classList.remove('mo'); });
