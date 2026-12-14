import './longtieng.css';

const VOICES = [
  { id: 'vi-VN-HoaiMyNeural', label: '🇻🇳 Hoài My (Nữ · Tự nhiên, truyền cảm)' },
  { id: 'vi-VN-NamMinhNeural', label: '🇻🇳 Nam Minh (Nam · Trầm ấm, rõ ràng)' },
  { id: 'en-US-JennyNeural', label: '🇺🇸 Jenny (Nữ · Tiếng Anh)' },
  { id: 'en-US-GuyNeural', label: '🇺🇸 Guy (Nam · Tiếng Anh)' },
  { id: 'ja-JP-NanamiNeural', label: '🇯🇵 Nanami (Nữ · Tiếng Nhật)' },
  { id: 'ko-KR-SunHiNeural', label: '🇰🇷 Sun-Hi (Nữ · Tiếng Hàn)' }
];

const SAMPLES = [
  {
    label: '📢 Chào mừng',
    text: 'Xin chào tất cả mọi người! Chào mừng các bạn đã đến với chương trình ngày hôm nay. Chúc cả nhà một ngày làm việc thật nhiều năng lượng và niềm vui!'
  },
  {
    label: '🎬 Review / MC',
    text: 'Chỉ với vài thao tác đơn giản, bạn đã có thể tạo ra giọng đọc AI tự nhiên như người thật để lồng tiếng cho video của mình.'
  },
  {
    label: '🧧 Chúc Tết',
    text: 'Nhân dịp năm mới, kính chúc anh chị em sức khỏe dồi dào, vạn sự như ý, tiền vào như nước và luôn giữ vững tinh thần nhiệt huyết!'
  }
];

class LongTiengApp {
  constructor() {
    this.history = [];
    this.currentUrl = null;
    this.mount();
  }

  mount() {
    document.documentElement.classList.add('lt-active');
    document.body.classList.add('lt-active');
    document.title = '🎙️ Lồng Tiếng AI • Giọng Đọc Tự Nhiên';
    ['canvas-container', 'css2d-container', 'ui-overlay'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });

    const root = document.createElement('div');
    root.className = 'lt-page';
    root.innerHTML = `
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
            <textarea id="lt-text" class="lt-textarea" placeholder="Nhập hoặc dán lời thoại, kịch bản cần lồng tiếng vào đây...">${SAMPLES[0].text}</textarea>
            <div class="lt-samples">
              ${SAMPLES.map((s, i) => `<button class="lt-btn secondary lt-sample-btn" data-idx="${i}">${s.label}</button>`).join('')}
            </div>
          </section>

          <section class="lt-panel">
            <div class="lt-label"><span>🗣️ Chọn giọng đọc AI</span></div>
            <select id="lt-voice" class="lt-select">
              ${VOICES.map(v => `<option value="${v.id}">${v.label}</option>`).join('')}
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
    `;
    document.body.appendChild(root);

    const textEl = document.getElementById('lt-text');
    const charEl = document.getElementById('lt-char-count');
    const rateEl = document.getElementById('lt-rate');
    const pitchEl = document.getElementById('lt-pitch');
    const updateCount = () => { charEl.textContent = `${textEl.value.length} / 3000`; };
    updateCount();
    textEl.addEventListener('input', updateCount);

    rateEl.addEventListener('input', () => {
      document.getElementById('lt-rate-val').textContent = `${Number(rateEl.value) >= 0 ? '+' : ''}${rateEl.value}%`;
    });
    pitchEl.addEventListener('input', () => {
      document.getElementById('lt-pitch-val').textContent = `${Number(pitchEl.value) >= 0 ? '+' : ''}${pitchEl.value}Hz`;
    });

    document.querySelectorAll('.lt-sample-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        textEl.value = SAMPLES[Number(btn.dataset.idx)].text;
        updateCount();
      });
    });

    document.getElementById('lt-generate').addEventListener('click', () => this.generate());
  }

  async generate() {
    const text = document.getElementById('lt-text').value.trim();
    const voice = document.getElementById('lt-voice').value;
    const rate = Number(document.getElementById('lt-rate').value);
    const pitch = Number(document.getElementById('lt-pitch').value);
    const btn = document.getElementById('lt-generate');
    const statusEl = document.getElementById('lt-status');

    if (!text) {
      statusEl.style.color = '#f87171';
      statusEl.textContent = '⚠️ Vui lòng nhập nội dung cần đọc.';
      return;
    }

    btn.disabled = true;
    btn.textContent = '⏳ Đang tạo giọng đọc...';
    statusEl.style.color = '#38bdf8';
    statusEl.textContent = 'Đang kết nối AI tổng hợp giọng nói...';

    try {
      const resp = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voice, rate, pitch })
      });
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error(err.error || `Lỗi HTTP ${resp.status}`);
      }
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      this.currentUrl = url;

      const audioEl = document.getElementById('lt-audio');
      audioEl.src = url;
      audioEl.play().catch(() => {});

      const dlEl = document.getElementById('lt-download');
      dlEl.href = url;
      dlEl.download = `long-tieng-${Date.now()}.mp3`;

      document.getElementById('lt-player-box').style.display = 'flex';
      statusEl.style.color = '#4ade80';
      statusEl.textContent = '✅ Tạo giọng đọc thành công! Bạn có thể nghe thử hoặc tải MP3.';

      this.history.unshift({ text, voice, url });
      this.renderHistory();
    } catch (err) {
      statusEl.style.color = '#f87171';
      statusEl.textContent = `❌ ${err.message}`;
    } finally {
      btn.disabled = false;
      btn.textContent = '🎙️ Tạo Giọng Đọc AI';
    }
  }

  renderHistory() {
    const panel = document.getElementById('lt-hist-panel');
    const list = document.getElementById('lt-history');
    if (this.history.length === 0) return;
    panel.style.display = 'flex';
    list.innerHTML = this.history.slice(0, 8).map((item, idx) => `
      <div class="lt-hist-item">
        <span class="lt-hist-text">${item.text}</span>
        <button class="lt-btn secondary lt-play-hist" data-idx="${idx}">▶️ Nghe</button>
        <a class="lt-btn secondary" href="${item.url}" download="long-tieng-${idx + 1}.mp3">⬇️ MP3</a>
      </div>
    `).join('');
    list.querySelectorAll('.lt-play-hist').forEach(b => {
      b.addEventListener('click', () => {
        const item = this.history[Number(b.dataset.idx)];
        const audioEl = document.getElementById('lt-audio');
        audioEl.src = item.url;
        audioEl.play().catch(() => {});
      });
    });
  }
}

export function initLongTiengApp() {
  return new LongTiengApp();
}
