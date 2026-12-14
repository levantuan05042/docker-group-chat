const i=[{href:"/lixi",icon:"🧧",title:"Lắc Quẻ Lì Xì Đầu Xuân",desc:"Tạo quỹ lì xì riêng theo nhóm/gia đình, lắc ống quẻ xin lộc may mắn và theo dõi sổ lộc.",cta:"Mở /lixi →"},{href:"/giangsinh",icon:"🎄",title:"Giáng Sinh An Lành",desc:"Quét mã QR nhận vô vàn lời chúc Giáng Sinh ấm áp, lưu thiệp ảnh và in poster QR.",cta:"Mở /giangsinh →"},{href:"/tuchua",icon:"🪷",title:"Chùa Vừa Làm Vừa Tu 3D",desc:"Không gian thiền định 3D, gõ mõ, thỉnh chuông, xin xăm, phóng sinh và chơi cờ tướng.",cta:"Mở /tuchua →"}];function e(){document.documentElement.classList.add("portal-active"),document.body.classList.add("portal-active"),document.title="Nhóm Văn hóa số • Phòng Chiến Lược",["canvas-container","css2d-container","ui-overlay"].forEach(n=>{const t=document.getElementById(n);t&&(t.style.display="none")});const c=i.map(n=>`
    <a href="${n.href}" class="portal-card">
      <div class="portal-card-icon">${n.icon}</div>
      <h2>${n.title}</h2>
      <p>${n.desc}</p>
      <span class="portal-card-cta">${n.cta}</span>
    </a>
  `).join(""),a=document.createElement("div");a.id="portal-root",a.className="portal-page",a.innerHTML=`
    <div class="portal-shell">
      <header class="portal-header">
        <span class="portal-badge">✨ Cổng Ứng Dụng &amp; Sự Kiện</span>
        <h1>Nhóm Văn hóa số • Phòng Chiến Lược</h1>
        <p>Chọn chương trình hoặc tiện ích bạn muốn truy cập bên dưới</p>
      </header>

      <main class="portal-grid">
        ${c}
      </main>

      <footer class="portal-footer">
        Agribank · Nhóm Văn hóa số · Phòng Chiến Lược
      </footer>
    </div>
  `,document.body.appendChild(a)}export{e as initPortalApp};
