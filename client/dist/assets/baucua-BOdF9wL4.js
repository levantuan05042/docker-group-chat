const a=[{id:"bau",name:"Bầu",icon:"🍐"},{id:"cua",name:"Cua",icon:"🦀"},{id:"tom",name:"Tôm",icon:"🦐"},{id:"ca",name:"Cá",icon:"🐟"},{id:"ga",name:"Gà",icon:"🐔"},{id:"nai",name:"Nai",icon:"🦌"}],d=[10,50,100,500];class r{constructor(){this.coins=Number(localStorage.getItem("bc_coins"))||1e3,this.selectedChip=50,this.bets={bau:0,cua:0,tom:0,ca:0,ga:0,nai:0},this.dice=["bau","cua","tom"],this.shaking=!1,this.resultMsg="Chọn phỉnh bên dưới rồi bấm vào linh vật để đặt cược!",this.history=[],this.mount(),this.render()}mount(){document.documentElement.classList.add("bc-active"),document.body.classList.add("bc-active"),document.title="🎲 Bầu Cua Tôm Cá • Văn Hóa Số",["canvas-container","css2d-container","ui-overlay"].forEach(i=>{const t=document.getElementById(i);t&&(t.style.display="none")});const s=document.createElement("div");s.className="bc-page",s.innerHTML=`
      <div class="bc-shell">
        <header class="bc-topbar">
          <h1>🎲 Bầu Cua Tôm Cá</h1>
          <div class="bc-hud">
            <span class="bc-chip" id="bc-coins">🪙 1,000 Xu</span>
            <button id="bc-refill" class="bc-btn secondary">🎁 +1,000 Xu</button>
            <a href="/" class="bc-btn secondary">🏠 Menu</a>
          </div>
        </header>

        <section class="bc-stage">
          <div class="bc-bowl" id="bc-bowl"></div>
          <div id="bc-msg" style="font-weight:700;font-size:0.95rem;text-align:center;color:#fde047;"></div>
          <div class="bc-chips-row" id="bc-chips"></div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
            <button id="bc-roll" class="bc-btn" style="font-size:1rem;padding:11px 26px;">🎲 LẮC BÁT</button>
            <button id="bc-clear" class="bc-btn secondary">🧹 Xóa Cược</button>
          </div>
        </section>

        <section class="bc-board" id="bc-board"></section>

        <section class="bc-history" id="bc-history" style="display:none;"></section>
      </div>
    `,document.body.appendChild(s),document.getElementById("bc-refill").addEventListener("click",()=>{this.coins+=1e3,localStorage.setItem("bc_coins",String(this.coins)),this.resultMsg="🎁 Đã nhận thêm 1,000 Xu!",this.render()}),document.getElementById("bc-clear").addEventListener("click",()=>{if(this.shaking)return;const i=Object.values(this.bets).reduce((t,n)=>t+n,0);this.coins+=i,this.bets={bau:0,cua:0,tom:0,ca:0,ga:0,nai:0},localStorage.setItem("bc_coins",String(this.coins)),this.render()}),document.getElementById("bc-roll").addEventListener("click",()=>this.roll())}playBeep(s=440,i=.07){try{const t=new(window.AudioContext||window.webkitAudioContext),n=t.createOscillator(),e=t.createGain();n.frequency.value=s,e.gain.setValueAtTime(.06,t.currentTime),e.gain.exponentialRampToValueAtTime(.001,t.currentTime+i),n.connect(e),e.connect(t.destination),n.start(),n.stop(t.currentTime+i)}catch{}}placeBet(s){if(this.shaking)return;const i=Math.min(this.selectedChip,this.coins);if(i<=0){this.resultMsg='⚠️ Hết xu rồi! Bấm "🎁 +1,000 Xu" ở trên để nhận thêm.',this.render();return}this.coins-=i,this.bets[s]+=i,localStorage.setItem("bc_coins",String(this.coins)),this.playBeep(520,.05),this.render()}roll(){if(this.shaking)return;const s=Object.values(this.bets).reduce((i,t)=>i+t,0);if(s===0){this.resultMsg="⚠️ Bạn chưa đặt cược! Hãy bấm vào Bầu, Cua, Tôm... trước khi lắc.",this.render();return}this.shaking=!0,this.resultMsg="🥢 Đang lắc bát...",this.render(),this.playBeep(300,.1),setTimeout(()=>{this.dice=Array.from({length:3},()=>a[Math.floor(Math.random()*a.length)].id);let i=0;for(const e of Object.keys(this.bets)){const c=this.bets[e];if(c<=0)continue;const o=this.dice.filter(l=>l===e).length;o>0&&(i+=c*(o+1))}const t=i-s;this.coins+=i,localStorage.setItem("bc_coins",String(this.coins)),this.shaking=!1,t>0?(this.resultMsg=`🎉 Trúng lớn! Lời +${t.toLocaleString()} Xu!`,this.playBeep(760,.14)):t===0?this.resultMsg="🤝 Hòa vốn!":this.resultMsg=`😅 Chúc may mắn lần sau (${t.toLocaleString()} Xu).`;const n=this.dice.map(e=>a.find(c=>c.id===e).icon).join(" ");this.history.unshift(`${n} · ${t>=0?`+${t}`:t} Xu`),this.bets={bau:0,cua:0,tom:0,ca:0,ga:0,nai:0},this.render()},950)}render(){document.getElementById("bc-coins").textContent=`🪙 ${this.coins.toLocaleString()} Xu`,document.getElementById("bc-msg").textContent=this.resultMsg;const s=document.getElementById("bc-bowl");s.className=`bc-bowl${this.shaking?" shaking":""}`,s.innerHTML=this.shaking?'<span style="font-size:1.5rem;font-weight:800;color:#450a0a;">❓ ❓ ❓</span>':this.dice.map(e=>`<div class="bc-die">${a.find(c=>c.id===e).icon}</div>`).join("");const i=document.getElementById("bc-chips");i.innerHTML=d.map(e=>`
      <button class="bc-bet-chip${this.selectedChip===e?" active":""}" data-v="${e}">🪙 ${e}</button>
    `).join(""),i.querySelectorAll(".bc-bet-chip").forEach(e=>{e.addEventListener("click",()=>{this.selectedChip=Number(e.dataset.v),this.render()})});const t=document.getElementById("bc-board");t.innerHTML="",a.forEach(e=>{const c=this.bets[e.id],o=document.createElement("button");o.className=`bc-cell${c>0?" has-bet":""}`,o.innerHTML=`
        <div class="bc-cell-icon">${e.icon}</div>
        <div class="bc-cell-name">${e.name}</div>
        <div class="bc-cell-bet">${c>0?`Đặt: ${c.toLocaleString()} Xu`:"Chạm để đặt"}</div>
      `,o.addEventListener("click",()=>this.placeBet(e.id)),t.appendChild(o)}),document.getElementById("bc-roll").disabled=this.shaking;const n=document.getElementById("bc-history");this.history.length>0&&(n.style.display="flex",n.innerHTML=`<b>📜 Lịch sử gần đây:</b><div>${this.history.slice(0,6).join(" &nbsp;|&nbsp; ")}</div>`)}}function b(){return new r}export{b as initBauCuaApp};
