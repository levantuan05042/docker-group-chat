const c=[{href:"/lixi",icon:"🧧",title:"Lắc Quẻ Lì Xì Đầu Xuân",desc:"Tạo quỹ lì xì riêng theo nhóm/gia đình, lắc ống quẻ xin lộc may mắn và theo dõi sổ lộc.",cta:"Mở /lixi →"},{href:"/giangsinh",icon:"🎄",title:"Giáng Sinh An Lành",desc:"Quét mã QR nhận vô vàn lời chúc Giáng Sinh ấm áp, lưu thiệp ảnh và in poster QR.",cta:"Mở /giangsinh →"},{href:"/tuchua",icon:"🪷",title:"Chùa Vừa Làm Vừa Tu 3D",desc:"Không gian thiền định 3D, gõ mõ, thỉnh chuông, xin xăm, phóng sinh và chơi cờ tướng.",cta:"Mở /tuchua →"},{href:"/longtieng",icon:"🎙️",title:"Lồng Tiếng AI",desc:"Chuyển văn bản thành giọng đọc AI tự nhiên (Tiếng Việt, Anh, Nhật, Hàn) và tải file MP3.",cta:"Mở /longtieng →"}];function h(){document.documentElement.classList.add("portal-active"),document.body.classList.add("portal-active"),document.title="Nhóm Văn hóa số • Phòng Chiến Lược",["canvas-container","css2d-container","ui-overlay"].forEach(n=>{const i=document.getElementById(n);i&&(i.style.display="none")});const a=c.map(n=>`
    <a href="${n.href}" class="portal-card">
      <div class="portal-card-icon">${n.icon}</div>
      <h2>${n.title}</h2>
      <p>${n.desc}</p>
      <span class="portal-card-cta">${n.cta}</span>
    </a>
  `).join(""),t=document.createElement("div");t.id="portal-root",t.className="portal-page",t.innerHTML=`
    <div class="portal-shell">
      <header class="portal-header">
        <span class="portal-badge">✨ Cổng Ứng Dụng &amp; Sự Kiện</span>
        <h1>Nhóm Văn hóa số • Phòng Chiến Lược</h1>
        <p>Chọn chương trình hoặc tiện ích bạn muốn truy cập bên dưới</p>
      </header>

      <main class="portal-grid">
        ${a}
      </main>

      <footer class="portal-footer">
        Agribank · Nhóm Văn hóa số · Phòng Chiến Lược
      </footer>
    </div>
  `,document.body.appendChild(t)}export{h as initPortalApp};
