const d=[{key:"lixi",icon:"🧧",label:"Lắc Quẻ Lì Xì (/lixi)"},{key:"giangsinh",icon:"🎄",label:"Giáng Sinh An Lành (/giangsinh)"},{key:"tuchua",icon:"🪷",label:"Chùa Vừa Làm Vừa Tu 3D (/tuchua)"},{key:"longtieng",icon:"🎙️",label:"Lồng Tiếng AI (/longtieng)"}];class r{constructor(){this.token=localStorage.getItem("portal_admin_token")||"",this.routes=null,this.mount(),this.token?this.loadRoutes():this.renderLogin()}mount(){document.documentElement.classList.add("adm-active"),document.body.classList.add("adm-active"),document.title="⚙️ Quản Trị Hệ Thống • Văn Hóa Số",["canvas-container","css2d-container","ui-overlay"].forEach(t=>{const e=document.getElementById(t);e&&(e.style.display="none")}),this.root=document.createElement("div"),this.root.className="adm-page",document.body.appendChild(this.root)}renderLogin(t=""){this.root.innerHTML=`
      <div class="adm-card" style="max-width:400px;">
        <div class="adm-head">
          <h1>🔐 Đăng Nhập Quản Trị</h1>
          <a href="/" class="adm-btn secondary">🏠 Menu</a>
        </div>
        <input id="adm-user" class="adm-input" placeholder="Tên đăng nhập" value="admin" />
        <input id="adm-pass" class="adm-input" type="password" placeholder="Mật khẩu" />
        <div id="adm-err" style="color:#f87171;font-size:0.84rem;min-height:18px;">${t}</div>
        <button id="adm-login-btn" class="adm-btn">Đăng Nhập</button>
      </div>
    `;const e=async()=>{const n=document.getElementById("adm-user").value.trim(),o=document.getElementById("adm-pass").value,a=await fetch("/api/portal/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:n,password:o})});if(!a.ok){const s=await a.json().catch(()=>({}));this.renderLogin(s.error||"Đăng nhập thất bại.");return}const i=await a.json();this.token=i.token,this.routes=i.routes,localStorage.setItem("portal_admin_token",this.token),this.renderDashboard()};document.getElementById("adm-login-btn").addEventListener("click",e),document.getElementById("adm-pass").addEventListener("keydown",n=>{n.key==="Enter"&&e()})}async loadRoutes(){const t=await fetch("/api/portal/admin/routes",{headers:{Authorization:`Bearer ${this.token}`}});if(!t.ok){this.token="",localStorage.removeItem("portal_admin_token"),this.renderLogin();return}const e=await t.json();this.routes=e.routes,this.renderDashboard()}renderDashboard(){this.root.innerHTML=`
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
          ${d.map(t=>{const e=this.routes[t.key]!==!1;return`
              <div class="adm-row">
                <div><b>${t.icon} ${t.label}</b></div>
                <button class="adm-toggle ${e?"on":"off"}" data-key="${t.key}">
                  ${e?"✅ Đang Bật":"🔒 Đang Tắt"}
                </button>
              </div>
            `}).join("")}
        </div>
      </div>
    `,document.getElementById("adm-logout").addEventListener("click",()=>{this.token="",localStorage.removeItem("portal_admin_token"),this.renderLogin()}),this.root.querySelectorAll(".adm-toggle").forEach(t=>{t.addEventListener("click",async()=>{const e=t.dataset.key,n=this.routes[e]===!1,o=await fetch("/api/portal/admin/routes",{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${this.token}`},body:JSON.stringify({routes:{[e]:n}})});if(o.ok){const a=await o.json();this.routes=a.routes,this.renderDashboard()}})})}}function c(){return new r}export{c as initAdminApp};
