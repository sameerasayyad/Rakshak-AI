/**
 * RAKSHAK AI - Emergency Siren & Multi-Channel Voice Advisory Synthesizer
 */
window.RakshakBroadcast = (() => {
  let audioCtx = null;
  let sirenOsc = null;
  let sirenGain = null;
  let sirenInterval = null;
  let isSirenPlaying = false;

  async function init() {
    const sirenBtn = document.getElementById('sirenToggleBtn');
    const speakBtn = document.getElementById('btn-speak-advisory');
    const sendSmsBtn = document.getElementById('btn-send-sms');
    const broadcastSmsBtn = document.getElementById('btn-broadcast-sms-all');

    if (sirenBtn) {
      sirenBtn.addEventListener('click', toggleSiren);
    }

    if (speakBtn) {
      speakBtn.addEventListener('click', speakAdvisory);
    }

    if (sendSmsBtn) {
      sendSmsBtn.addEventListener('click', () => sendSmsAlert(false));
    }

    if (broadcastSmsBtn) {
      broadcastSmsBtn.addEventListener('click', () => sendSmsAlert(true));
    }

    if (window.RakshakAPI) {
      const smsInfo = await window.RakshakAPI.request('GET', '/api/sms');
      if (smsInfo) {
        updateGatewayBadge(smsInfo.mode);
        if (Array.isArray(smsInfo.logs)) {
          window.RakshakData.smsLogs = smsInfo.logs;
        }
      }
    }

    renderSmsLogs();
  }

  function toggleSiren() {
    if (isSirenPlaying) {
      stopSiren();
    } else {
      startSiren();
    }
  }

  function startSiren() {
    const btn = document.getElementById('sirenToggleBtn');
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) throw new Error('Web Audio API unsupported');

      if (!audioCtx) audioCtx = new AudioContextClass();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      sirenOsc = audioCtx.createOscillator();
      sirenGain = audioCtx.createGain();

      sirenOsc.type = 'sawtooth';
      sirenOsc.frequency.setValueAtTime(520, audioCtx.currentTime);
      sirenGain.gain.setValueAtTime(0.08, audioCtx.currentTime);

      sirenOsc.connect(sirenGain);
      sirenGain.connect(audioCtx.destination);
      sirenOsc.start();

      let high = false;
      sirenInterval = setInterval(() => {
        if (!sirenOsc || !audioCtx) return;
        const targetFreq = high ? 520 : 880;
        sirenOsc.frequency.exponentialRampToValueAtTime(targetFreq, audioCtx.currentTime + 0.38);
        high = !high;
      }, 420);

      isSirenPlaying = true;
      if (btn) {
        btn.classList.add('active');
        btn.innerHTML = '<i class="fa-solid fa-volume-xmark"></i><span>Silence Siren</span>';
      }
      if (window.RakshakApp) {
        window.RakshakApp.showToast('🚨 Emergency Warning Siren Activated');
      }
    } catch (err) {
      if (window.RakshakApp) {
        window.RakshakApp.showToast('Audio siren unavailable in this browser context.');
      }
    }
  }

  function stopSiren() {
    const btn = document.getElementById('sirenToggleBtn');
    if (sirenInterval) {
      clearInterval(sirenInterval);
      sirenInterval = null;
    }
    if (sirenOsc) {
      try {
        sirenOsc.stop();
        sirenOsc.disconnect();
      } catch (_) {}
      sirenOsc = null;
    }
    if (sirenGain) {
      try {
        sirenGain.disconnect();
      } catch (_) {}
      sirenGain = null;
    }

    isSirenPlaying = false;
    if (btn) {
      btn.classList.remove('active');
      btn.innerHTML = '<i class="fa-solid fa-volume-high"></i><span>Sound Siren</span>';
    }
  }

  function updateAdvisoryText(text) {
    const marquee = document.getElementById('marqueeAlertText');
    const input = document.getElementById('broadcast-text-input');
    if (marquee) marquee.textContent = `🚨 ${text}`;
    if (input) input.value = text;
    if (window.RakshakAPI) {
      window.RakshakAPI.request('POST', '/api/advisory', { advisory: text });
    }
  }

  function speakAdvisory() {
    const input = document.getElementById('broadcast-text-input');
    const btn = document.getElementById('btn-speak-advisory');
    const message = input ? input.value.trim() : '';

    if (!message) return;
    updateAdvisoryText(message);

    if (!('speechSynthesis' in window)) {
      if (window.RakshakApp) {
        window.RakshakApp.showToast('Advisory ticker updated (Voice synthesis unsupported in browser).');
      }
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    if (btn) {
      btn.innerHTML = '<i class="fa-solid fa-waveform-lines"></i> Broadcasting Voice Alert...';
    }

    utterance.onend = () => {
      if (btn) {
        btn.innerHTML = '<i class="fa-solid fa-volume-high"></i> Play Natural Voice Alert';
      }
    };

    utterance.onerror = () => {
      if (btn) {
        btn.innerHTML = '<i class="fa-solid fa-volume-high"></i> Play Natural Voice Alert';
      }
    };

    window.speechSynthesis.speak(utterance);
    if (window.RakshakApp) {
      window.RakshakApp.showToast('📢 Broadcasting Multi-Channel Voice & Ticker Advisory');
    }
  }

  function updateGatewayBadge(mode) {
    const badge = document.getElementById('sms-gateway-badge');
    if (!badge) return;
    const isLive = mode === 'TWILIO_LIVE';
    badge.textContent = isLive ? 'SMS: TWILIO LIVE' : 'SMS: SANDBOX GATEWAY';
    badge.classList.remove('cyber', 'safe');
    badge.classList.add(isLive ? 'safe' : 'cyber');
  }

  async function sendSmsAlert(broadcastAll, overrideTarget, overrideMsg) {
    const msgInput = document.getElementById('broadcast-text-input');
    const targetInput = document.getElementById('sms-target-input');

    const message = (overrideMsg || (msgInput ? msgInput.value : '')).trim();
    const to = (overrideTarget || (targetInput ? targetInput.value : '')).trim();

    if (!message) {
      if (window.RakshakApp) window.RakshakApp.showToast('Enter an SMS advisory message first.');
      return;
    }

    if (!broadcastAll && !to) {
      if (window.RakshakApp) {
        window.RakshakApp.showToast('Enter recipient phone number(s) or use "SMS All Active SOS Citizens".');
      }
      return;
    }

    let sentCount = 0;
    if (window.RakshakAPI && window.RakshakAPI.isRemote()) {
      const res = await window.RakshakAPI.request('POST', '/api/sms/send', {
        to,
        message,
        broadcastAll: Boolean(broadcastAll)
      });
      if (res && Array.isArray(res.logs)) {
        updateGatewayBadge(res.mode);
        window.RakshakData.smsLogs = res.logs;
        sentCount = res.sentCount || 0;
      }
    }

    if (!sentCount && !window.RakshakAPI?.isRemote()) {
      const recipients = broadcastAll
        ? [...new Set(window.RakshakData.sosTickets.filter((t) => t.status !== 'RESOLVED').map((t) => t.contact))]
        : to.split(',').map((s) => s.trim()).filter(Boolean);

      recipients.forEach((phone) => {
        window.RakshakData.smsLogs.unshift({
          id: `SMS-${Date.now().toString().slice(-6)}`,
          to: phone,
          message,
          provider: 'LOCAL_SANDBOX',
          status: 'DELIVERED (OFFLINE)',
          timestamp: new Date().toISOString()
        });
      });
      sentCount = recipients.length;
    }

    renderSmsLogs();
    if (window.RakshakApp && sentCount > 0) {
      window.RakshakApp.showToast(`📱 SMS Alert dispatched to ${sentCount} recipient(s).`);
    }
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text == null ? '' : String(text);
    return div.innerHTML;
  }

  function renderSmsLogs() {
    const tbody = document.getElementById('sms-log-body');
    if (!tbody) return;
    const logs = window.RakshakData.smsLogs || [];

    if (!logs.length) {
      tbody.innerHTML = '<tr><td colspan="4" style="color:var(--text-muted);">No SMS dispatches recorded yet.</td></tr>';
      return;
    }

    tbody.innerHTML = logs
      .slice(0, 15)
      .map((log) => {
        const failed = String(log.status).startsWith('FAILED');
        const timeText = log.timestamp ? new Date(log.timestamp).toLocaleTimeString('en-IN', { hour12: false }) : '--:--';
        return `
          <tr>
            <td style="font-family:var(--font-mono);color:#fff;white-space:nowrap;">${escapeHtml(log.to)}</td>
            <td style="max-width:340px;">${escapeHtml(log.message)}</td>
            <td><span class="status-pill ${failed ? 'critical' : 'safe'}">${escapeHtml(log.status)}</span></td>
            <td style="font-family:var(--font-mono);font-size:0.75rem;color:var(--text-muted);">${escapeHtml(timeText)}</td>
          </tr>
        `;
      })
      .join('');
  }

  return {
    init,
    toggleSiren,
    stopSiren,
    updateAdvisoryText,
    speakAdvisory,
    sendSmsAlert,
    renderSmsLogs
  };
})();
