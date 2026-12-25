(() => {
  const params = new URLSearchParams(location.search);
  const room = params.get('room') || '';
  const statusBadge = document.getElementById('statusBadge');
  const roomLabel = document.getElementById('roomLabel');
  const shutterBtn = document.getElementById('shutterBtn');
  const streamCamBtn = document.getElementById('streamCamBtn');
  const switchFacingBtn = document.getElementById('switchFacingBtn');
  const localPreview = document.getElementById('localPreview');
  const hintText = document.getElementById('hintText');
  const latestPhotoBox = document.getElementById('latestPhotoBox');
  const latestPhotoImg = document.getElementById('latestPhotoImg');
  const latestPhotoDownload = document.getElementById('latestPhotoDownload');

  roomLabel.textContent = room || 'Không hợp lệ';

  let ws = null;
  let pc = null;
  let localStream = null;
  let facingMode = 'environment';

  function connectWS() {
    if (!room) {
      statusBadge.textContent = 'Thiếu mã phòng (?room=...)';
      return;
    }
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    ws = new WebSocket(`${proto}//${location.host}/ws`);

    ws.onopen = () => {
      ws.send(JSON.stringify({ type: 'join', room, role: 'remote' }));
    };

    ws.onmessage = async (event) => {
      let msg;
      try {
        msg = JSON.parse(event.data);
      } catch {
        return;
      }

      if (msg.type === 'joined') {
        statusBadge.textContent = msg.hasHost ? 'Đã kết nối với Photobooth' : 'Đã vào phòng (chờ máy chủ)';
        statusBadge.classList.toggle('ok', msg.hasHost);
      } else if (msg.type === 'booth-status' && msg.text) {
        statusBadge.textContent = msg.text;
      } else if (msg.type === 'new-photo' && msg.id) {
        try {
          const res = await fetch(`/api/photos/${encodeURIComponent(msg.id)}`);
          if (res.ok) {
            const data = await res.json();
            latestPhotoImg.src = data.imageDataUrl;
            latestPhotoDownload.href = data.imageDataUrl;
            latestPhotoBox.style.display = 'block';
          }
        } catch {}
      } else if (msg.type === 'webrtc-answer' && pc) {
        await pc.setRemoteDescription(msg.answer);
      } else if (msg.type === 'webrtc-ice' && pc && msg.candidate) {
        try {
          await pc.addIceCandidate(msg.candidate);
        } catch {}
      }
    };

    ws.onclose = () => {
      statusBadge.textContent = 'Mất kết nối, đang thử lại...';
      statusBadge.classList.remove('ok');
      setTimeout(connectWS, 3000);
    };
  }

  shutterBtn.addEventListener('click', () => {
    if (ws && ws.readyState === 1) {
      ws.send(JSON.stringify({ type: 'trigger-capture' }));
      shutterBtn.textContent = '✅ Đã gửi lệnh chụp!';
      setTimeout(() => {
        shutterBtn.textContent = '📸 Bấm chụp từ xa';
      }, 1500);
    }
  });

  async function startPhoneCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      hintText.textContent = 'Trình duyệt yêu cầu HTTPS để mở camera điện thoại (hãy deploy lên vanhoaso.onrender.com).';
      return;
    }
    if (localStream) {
      localStream.getTracks().forEach((t) => t.stop());
    }
    try {
      localStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 3840 }, height: { ideal: 2160 } },
        audio: false
      });
      localPreview.srcObject = localStream;
      localPreview.style.display = 'block';
      switchFacingBtn.style.display = 'block';
      streamCamBtn.textContent = '🟢 Đang truyền Camera ĐT';

      if (pc) pc.close();
      pc = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
      });

      localStream.getTracks().forEach((track) => pc.addTrack(track, localStream));

      pc.onicecandidate = (e) => {
        if (e.candidate && ws && ws.readyState === 1) {
          ws.send(JSON.stringify({ type: 'webrtc-ice', candidate: e.candidate }));
        }
      };

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      if (ws && ws.readyState === 1) {
        ws.send(JSON.stringify({ type: 'webrtc-offer', offer }));
      }
    } catch (err) {
      hintText.textContent = `Không mở được camera ĐT: ${err.message}`;
    }
  }

  streamCamBtn.addEventListener('click', startPhoneCamera);
  switchFacingBtn.addEventListener('click', () => {
    facingMode = facingMode === 'environment' ? 'user' : 'environment';
    startPhoneCamera();
  });

  connectWS();
})();
