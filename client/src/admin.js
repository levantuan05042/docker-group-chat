import './admin.css';

const ROUTE_ITEMS = [
  { key: 'lixi', icon: '🧧', label: 'Lắc Quẻ Lì Xì (/lixi)' },
  { key: 'giangsinh', icon: '🎄', label: 'Giáng Sinh An Lành (/giangsinh)' },
  { key: 'tuchua', icon: '🪷', label: 'Chùa Vừa Làm Vừa Tu 3D (/tuchua)' },
  { key: 'longtieng', icon: '🎙️', label: 'Lồng Tiếng AI (/longtieng)' },
  { key: 'photobooth', icon: '📸', label: 'Văn Hóa Số Photobooth (/photobooth)' }
];

class PortalAdminApp {
  constructor() {
    this.token = localStorage.getItem('portal_admin_token') || '';
    this.routes = null;
    this.mount();
    if (this.token) this.loadRoutes();
    else this.renderLogin();
  }

  mount() {
    document.documentElement.classList.add('adm-active');
    document.body.classList.add('adm-active');
    document.title = '⚙️ Quản Trị Hệ Thống • Văn Hóa Số';
    ['canvas-container', 'css2d-container', 'ui-overlay'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });

    this.root = document.createElement('div');
    this.root.className = 'adm-page';
    document.body.appendChild(this.root);
  }

  renderLogin(errMsg = '') {
    this.root.innerHTML = `
      <div class="adm-card" style="max-width:400px;">
        <div class="adm-head">
          <h1>🔐 Đăng Nhập Quản Trị</h1>
          <a href="/" class="adm-btn secondary">🏠 Menu</a>
        </div>
        <input id="adm-user" class="adm-input" placeholder="Tên đăng nhập" value="admin" />
        <input id="adm-pass" class="adm-input" type="password" placeholder="Mật khẩu" />
        <div id="adm-err" style="color:#f87171;font-size:0.84rem;min-height:18px;">${errMsg}</div>
        <button id="adm-login-btn" class="adm-btn">Đăng Nhập</button>
      </div>
    `;
    const submit = async () => {
      const username = document.getElementById('adm-user').value.trim();
      const password = document.getElementById('adm-pass').value;
      const resp = await fetch('/api/portal/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      if (!resp.ok) {
        const d = await resp.json().catch(() => ({}));
        this.renderLogin(d.error || 'Đăng nhập thất bại.');
        return;
      }
      const data = await resp.json();
      this.token = data.token;
      this.routes = data.routes;
      localStorage.setItem('portal_admin_token', this.token);
      this.renderDashboard();
    };
    document.getElementById('adm-login-btn').addEventListener('click', submit);
    document.getElementById('adm-pass').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') submit();
    });
  }

  async loadRoutes() {
    const resp = await fetch('/api/portal/admin/routes', {
      headers: { Authorization: `Bearer ${this.token}` }
    });
    if (!resp.ok) {
      this.token = '';
      localStorage.removeItem('portal_admin_token');
      this.renderLogin();
      return;
    }
    const data = await resp.json();
    this.routes = data.routes;
    this.renderDashboard();
  }

  renderDashboard() {
    this.root.innerHTML = `
      <div class="adm-card">
        <div class="adm-head">
          <h1>⚙️ Bật / Tắt Quyền Truy Cập Link</h1>
          <div style="display:flex;gap:8px;">
            <a href="/" class="adm-btn secondary">🏠 Menu</a>
            <button id="adm-logout" class="adm-btn secondary">Đăng xuất</button>
          </div>
        </div>
        <div style="font-size:0.84rem;color:#cbd5e1;">
          Khi <b>Tắt</b> một liên kết, thẻ tương ứng sẽ ẩn khỏi trang chủ và người dùng vào thẳng link sẽ thấy thông báo tạm đóng.
        </div>
        <div id="adm-list" style="display:flex;flex-direction:column;gap:10px;">
          ${ROUTE_ITEMS.map(item => {
            const on = this.routes[item.key] !== false;
            return `
              <div class="adm-row">
                <div><b>${item.icon} ${item.label}</b></div>
                <button class="adm-toggle ${on ? 'on' : 'off'}" data-key="${item.key}">
                  ${on ? '✅ Đang Bật' : '🔒 Đang Tắt'}
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    document.getElementById('adm-logout').addEventListener('click', () => {
      this.token = '';
      localStorage.removeItem('portal_admin_token');
      this.renderLogin();
    });

    this.root.querySelectorAll('.adm-toggle').forEach(btn => {
      btn.addEventListener('click', async () => {
        const key = btn.dataset.key;
        const nextVal = !(this.routes[key] !== false);
        const resp = await fetch('/api/portal/admin/routes', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.token}`
          },
          body: JSON.stringify({ routes: { [key]: nextVal } })
        });
        if (resp.ok) {
          const data = await resp.json();
          this.routes = data.routes;
          this.renderDashboard();
        }
      });
    });
  }
}

export function initAdminApp() {
  return new PortalAdminApp();
}
