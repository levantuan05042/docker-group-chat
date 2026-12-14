const m=[{id:"vi-VN-HoaiMyNeural",label:"🇻🇳 Hoài My (Nữ · Tự nhiên, truyền cảm)"},{id:"vi-VN-NamMinhNeural",label:"🇻🇳 Nam Minh (Nam · Trầm ấm, rõ ràng)"},{id:"en-US-JennyNeural",label:"🇺🇸 Jenny (Nữ · Tiếng Anh)"},{id:"en-US-GuyNeural",label:"🇺🇸 Guy (Nam · Tiếng Anh)"},{id:"ja-JP-NanamiNeural",label:"🇯🇵 Nanami (Nữ · Tiếng Nhật)"},{id:"ko-KR-SunHiNeural",label:"🇰🇷 Sun-Hi (Nữ · Tiếng Hàn)"}],d=[{label:"📢 Chào mừng",text:"Xin chào tất cả mọi người! Chào mừng các bạn đã đến với chương trình ngày hôm nay. Chúc cả nhà một ngày làm việc thật nhiều năng lượng và niềm vui!"},{label:"🎬 Review / MC",text:"Chỉ với vài thao tác đơn giản, bạn đã có thể tạo ra giọng đọc AI tự nhiên như người thật để lồng tiếng cho video của mình."},{label:"🧧 Chúc Tết",text:"Nhân dịp năm mới, kính chúc anh chị em sức khỏe dồi dào, vạn sự như ý, tiền vào như nước và luôn giữ vững tinh thần nhiệt huyết!"}];class g{constructor(){this.history=[],this.currentUrl=null,this.mount()}mount(){document.documentElement.classList.add("lt-active"),document.body.classList.add("lt-active"),document.title="🎙️ Lồng Tiếng AI • Giọng Đọc Tự Nhiên",["canvas-container","css2d-container","ui-overlay"].forEach(t=>{const o=document.getElementById(t);o&&(o.style.display="none")});const a=document.createElement("div");a.className="lt-page",a.innerHTML=`
      <div class="lt-shell">
        <header class="lt-topbar">
          <div class="lt-brand">
            <span style="font-size:1.9rem;">🎙️</span>
            <div>
              <h1>Lồng Tiếng AI (Miễn Phí)</h1>
              <p>Nhập kịch bản → Chọn giọng đọc → Nghe thử & Tải file MP3</p>
            </div>
          </div>
          <a href="/" class="lt-btn secondary">🏠 Menu</a>
        </header>

        <div class="lt-grid">
          <section class="lt-panel">
            <div class="lt-label">
              <span>📝 Nội dung cần đọc</span>
              <span id="lt-char-count" style="font-weight:400;color:#94a3b8;">0 / 3000</span>
            </div>
            <textarea id="lt-text" class="lt-textarea" placeholder="Nhập hoặc dán lời thoại, kịch bản cần lồng tiếng vào đây...">${d[0].text}</textarea>
            <div class="lt-samples">
              ${d.map((t,o)=>`<button class="lt-btn secondary lt-sample-btn" data-idx="${o}">${t.label}</button>`).join("")}
            </div>
          </section>

          <section class="lt-panel">
            <div class="lt-label"><span>🗣️ Chọn giọng đọc AI</span></div>
            <select id="lt-voice" class="lt-select">
              ${m.map(t=>`<option value="${t.id}">${t.label}</option>`).join("")}
            </select>

            <div class="lt-slider-row">
              <div class="lt-label"><span>⚡ Tốc độ đọc</span><span id="lt-rate-val">0%</span></div>
              <input id="lt-rate" type="range" min="-30" max="40" step="5" value="0" />
            </div>

            <div class="lt-slider-row">
              <div class="lt-label"><span>🎵 Cao độ (Pitch)</span><span id="lt-pitch-val">0Hz</span></div>
              <input id="lt-pitch" type="range" min="-20" max="20" step="2" value="0" />
            </div>

            <button id="lt-generate" class="lt-btn" style="margin-top:4px;">🎙️ Tạo Giọng Đọc AI</button>
            <div id="lt-status" style="font-size:0.8rem;color:#94a3b8;min-height:18px;"></div>

            <div id="lt-player-box" class="lt-player-box" style="display:none;">
              <audio id="lt-audio" controls></audio>
              <a id="lt-download" class="lt-btn success" download="long-tieng-ai.mp3">⬇️ Tải File MP3</a>
            </div>
          </section>
        </div>

        <section class="lt-panel" id="lt-hist-panel" style="display:none;">
          <div class="lt-label"><span>🕒 Lịch sử vừa tạo</span></div>
          <div class="lt-history" id="lt-history"></div>
        </section>
      </div>
    `,document.body.appendChild(a);const i=document.getElementById("lt-text"),s=document.getElementById("lt-char-count"),l=document.getElementById("lt-rate"),n=document.getElementById("lt-pitch"),e=()=>{s.textContent=`${i.value.length} / 3000`};e(),i.addEventListener("input",e),l.addEventListener("input",()=>{document.getElementById("lt-rate-val").textContent=`${Number(l.value)>=0?"+":""}${l.value}%`}),n.addEventListener("input",()=>{document.getElementById("lt-pitch-val").textContent=`${Number(n.value)>=0?"+":""}${n.value}Hz`}),document.querySelectorAll(".lt-sample-btn").forEach(t=>{t.addEventListener("click",()=>{i.value=d[Number(t.dataset.idx)].text,e()})}),document.getElementById("lt-generate").addEventListener("click",()=>this.generate())}async generate(){const a=document.getElementById("lt-text").value.trim(),i=document.getElementById("lt-voice").value,s=Number(document.getElementById("lt-rate").value),l=Number(document.getElementById("lt-pitch").value),n=document.getElementById("lt-generate"),e=document.getElementById("lt-status");if(!a){e.style.color="#f87171",e.textContent="⚠️ Vui lòng nhập nội dung cần đọc.";return}n.disabled=!0,n.textContent="⏳ Đang tạo giọng đọc...",e.style.color="#38bdf8",e.textContent="Đang kết nối AI tổng hợp giọng nói...";try{const t=await fetch("/api/tts",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:a,voice:i,rate:s,pitch:l})});if(!t.ok){const u=await t.json().catch(()=>({}));throw new Error(u.error||`Lỗi HTTP ${t.status}`)}const o=await t.blob(),c=URL.createObjectURL(o);this.currentUrl=c;const r=document.getElementById("lt-audio");r.src=c,r.play().catch(()=>{});const h=document.getElementById("lt-download");h.href=c,h.download=`long-tieng-${Date.now()}.mp3`,document.getElementById("lt-player-box").style.display="flex",e.style.color="#4ade80",e.textContent="✅ Tạo giọng đọc thành công! Bạn có thể nghe thử hoặc tải MP3.",this.history.unshift({text:a,voice:i,url:c}),this.renderHistory()}catch(t){e.style.color="#f87171",e.textContent=`❌ ${t.message}`}finally{n.disabled=!1,n.textContent="🎙️ Tạo Giọng Đọc AI"}}renderHistory(){const a=document.getElementById("lt-hist-panel"),i=document.getElementById("lt-history");this.history.length!==0&&(a.style.display="flex",i.innerHTML=this.history.slice(0,8).map((s,l)=>`
      <div class="lt-hist-item">
        <span class="lt-hist-text">${s.text}</span>
        <button class="lt-btn secondary lt-play-hist" data-idx="${l}">▶️ Nghe</button>
        <a class="lt-btn secondary" href="${s.url}" download="long-tieng-${l+1}.mp3">⬇️ MP3</a>
      </div>
    `).join(""),i.querySelectorAll(".lt-play-hist").forEach(s=>{s.addEventListener("click",()=>{const l=this.history[Number(s.dataset.idx)],n=document.getElementById("lt-audio");n.src=l.url,n.play().catch(()=>{})})}))}}function y(){return new g}export{y as initLongTiengApp};
