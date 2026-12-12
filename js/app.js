/**
 * RAKSHAK AI - Main Application Controller & Bootstrap
 */
window.RakshakApp = (() => {
  let toastTimeout = null;

  async function init() {
    startLiveClock();
    setupTabNavigation();

    if (window.RakshakAPI) {
      const serverState = await window.RakshakAPI.request('GET', '/api/state');
      if (serverState) {
        window.RakshakData.applyState(serverState);
        syncSlidersFromTelemetry();
      }
    }

    if (window.RakshakMap) window.RakshakMap.init();
    if (window.RakshakAI) window.RakshakAI.init();
    if (window.RakshakSOS) window.RakshakSOS.init();
    if (window.RakshakResources) window.RakshakResources.init();
    if (window.RakshakBroadcast) window.RakshakBroadcast.init();
    if (window.DisasterSimulator) window.DisasterSimulator.init();
  }

  function syncSlidersFromTelemetry() {
    const t = window.RakshakData.telemetry;
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el && val !== undefined) el.value = val;
    };
    setVal('slider-rainfall', t.rainfall);
    setVal('slider-wind', t.wind);
    setVal('slider-river', t.river);
    setVal('slider-seismic', t.seismic);
  }

  function startLiveClock() {
    const clockEl = document.getElementById('liveClock');
    if (!clockEl) return;

    const update = () => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('en-IN', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
      const dateStr = now.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
      clockEl.textContent = `SAT-LINK • ${dateStr} • ${timeStr} IST`;
    };

    update();
    setInterval(update, 1000);
  }

  function setupTabNavigation() {
    const navItems = document.querySelectorAll('.nav-item[data-tab]');
    const tabViews = document.querySelectorAll('.tab-view');

    navItems.forEach((item) => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const targetTab = item.getAttribute('data-tab');

        navItems.forEach((n) => n.classList.remove('active'));
        item.classList.add('active');

        tabViews.forEach((view) => {
          view.classList.toggle('active', view.id === `tab-${targetTab}`);
        });

        if ((targetTab === 'map' || targetTab === 'dashboard') && window.RakshakMap) {
          window.RakshakMap.invalidateSizes();
        }
      });
    });
  }

  function showToast(message) {
    const existing = document.querySelector('.rakshak-toast');
    if (existing) existing.remove();
    if (toastTimeout) clearTimeout(toastTimeout);

    const toast = document.createElement('div');
    toast.className = 'rakshak-toast';
    const icon = document.createElement('i');
    icon.className = 'fa-solid fa-satellite-dish';
    icon.style.color = 'var(--color-cyber)';
    const span = document.createElement('span');
    span.textContent = message;
    toast.append(icon, span);
    document.body.appendChild(toast);

    toastTimeout = setTimeout(() => {
      toast.remove();
    }, 3600);
  }

  return {
    init,
    showToast
  };
})();

document.addEventListener('DOMContentLoaded', () => {
  window.RakshakApp.init();
});
