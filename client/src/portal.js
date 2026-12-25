import './portal.css';

const PORTAL_APPS = [
  {
    href: '/lixi',
    icon: '🧧',
    title: 'Lắc Quẻ Lì Xì Đầu Xuân',
    desc: 'Tạo quỹ lì xì riêng theo nhóm/gia đình, lắc ống quẻ xin lộc may mắn và theo dõi sổ lộc.',
    cta: 'Mở /lixi →'
  },
  {
    href: '/giangsinh',
    icon: '🎄',
    title: 'Giáng Sinh An Lành',
    desc: 'Quét mã QR nhận vô vàn lời chúc Giáng Sinh ấm áp, lưu thiệp ảnh và in poster QR.',
    cta: 'Mở /giangsinh →'
  },
  {
    href: '/tuchua',
    icon: '🪷',
    title: 'Chùa Vừa Làm Vừa Tu 3D',
    desc: 'Không gian thiền định 3D, gõ mõ, thỉnh chuông, xin xăm, phóng sinh và chơi cờ tướng.',
    cta: 'Mở /tuchua →'
  },
  {
    href: '/longtieng',
    icon: '🎙️',
    title: 'Lồng Tiếng AI',
    desc: 'Chuyển văn bản thành giọng đọc AI tự nhiên (Tiếng Việt, Anh, Nhật, Hàn) và tải file MP3.',
    cta: 'Mở /longtieng →'
  },
  {
    href: '/photobooth',
    icon: '📸',
    title: 'Văn Hóa Số Photobooth',
    desc: 'Chụp ảnh lấy ngay với khung Tết 2027, Noel, Glass OS, Filter 3D Snap AR, in ảnh, QR & lưu Google Drive.',
    cta: 'Mở /photobooth →'
  }
];

export async function initPortalApp() {
  document.documentElement.classList.add('portal-active');
  document.body.classList.add('portal-active');
  document.title = 'Nhóm Văn hóa số • Phòng Chiến Lược';

  ['canvas-container', 'css2d-container', 'ui-overlay'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });

  let routeStatus = { lixi: true, giangsinh: true, tuchua: true, longtieng: true, photobooth: true };
  try {
    const resp = await fetch('/api/portal/routes');
    if (resp.ok) {
      const data = await resp.json();
      if (data?.routes) routeStatus = { ...routeStatus, ...data.routes };
    }
  } catch {}

  const visibleApps = PORTAL_APPS.filter(app => {
    const key = app.href.replace('/', '');
    return routeStatus[key] !== false;
  });

  const cardsMarkup = visibleApps.map(app => `
    <a href="${app.href}" class="portal-card">
      <div class="portal-card-icon">${app.icon}</div>
      <h2>${app.title}</h2>
      <p>${app.desc}</p>
      <span class="portal-card-cta">${app.cta}</span>
    </a>
  `).join('');

  const root = document.createElement('div');
  root.id = 'portal-root';
  root.className = 'portal-page';
  root.innerHTML = `
    <div class="portal-shell">
      <header class="portal-header">
        <span class="portal-badge">✨ Cổng Ứng Dụng &amp; Sự Kiện</span>
        <h1>Nhóm Văn hóa số • Phòng Chiến Lược</h1>
        <p>Chọn chương trình hoặc tiện ích bạn muốn truy cập bên dưới</p>
      </header>

      <main class="portal-grid">
        ${cardsMarkup}
      </main>

      <footer class="portal-footer">
        Agribank · Nhóm Văn hóa số · Phòng Chiến Lược
      </footer>
    </div>
  `;

  document.body.appendChild(root);
}
