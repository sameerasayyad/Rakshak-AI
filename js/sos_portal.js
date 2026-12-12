/**
 * RAKSHAK AI - Citizen SOS Distress Portal & Live Triage Feed
 */
window.RakshakSOS = (() => {
  let selectedCategory = 'Trapped / Structural Collapse';

  const SECTOR_COORDS = [
    { key: 'kurla', lat: 19.0728, lng: 72.8826 },
    { key: 'dadar', lat: 19.0178, lng: 72.8478 },
    { key: 'dharavi', lat: 19.0410, lng: 72.8535 },
    { key: 'sion', lat: 19.0434, lng: 72.8615 },
    { key: 'chembur', lat: 19.0522, lng: 72.9005 },
    { key: 'andheri', lat: 19.1197, lng: 72.8695 },
    { key: 'bkc', lat: 19.0653, lng: 72.8681 },
    { key: 'mahul', lat: 19.0120, lng: 72.8930 }
  ];

  function init() {
    bindCategoryButtons();
    bindFormSubmit();
    bindModalControls();
    bindAccordion();
    renderAll();
  }

  function bindCategoryButtons() {
    const buttons = document.querySelectorAll('.cat-btn');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedCategory = btn.getAttribute('data-cat') || btn.textContent.trim();
      });
    });
  }

  function inferCoordinates(locationText) {
    const lower = (locationText || '').toLowerCase();
    const match = SECTOR_COORDS.find((s) => lower.includes(s.key));
    const jitterLat = (Math.random() - 0.5) * 0.012;
    const jitterLng = (Math.random() - 0.5) * 0.012;

    if (match) {
      return { lat: +(match.lat + jitterLat).toFixed(4), lng: +(match.lng + jitterLng).toFixed(4) };
    }
    return { lat: +(19.055 + jitterLat * 2).toFixed(4), lng: +(72.872 + jitterLng * 2).toFixed(4) };
  }

  function pickAssignedUnit(category) {
    const teams = window.RakshakData.ndrfTeams;
    if (category.includes('Medical')) return 'NDRF Battalion 8';
    if (category.includes('Flood')) return 'Marine Rescue Alpha';
    const standby = teams.find((t) => t.status === 'STANDBY');
    if (standby) {
      standby.status = 'DEPLOYED';
      return standby.name;
    }
    return 'NDRF Battalion 5';
  }

  function bindFormSubmit() {
    const form = document.getElementById('sosForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = document.getElementById('sos-name').value.trim();
      const contact = document.getElementById('sos-contact').value.trim();
      const location = document.getElementById('sos-location').value.trim();
      const peopleCount = parseInt(document.getElementById('sos-count').value, 10) || 1;
      const details = document.getElementById('sos-details').value.trim() || 'Immediate rescue requested.';
      const smsOptEl = document.getElementById('sos-sms-opt');
      const sendSms = smsOptEl ? smsOptEl.checked : true;

      let createdTicket = null;
      let smsStatusText = sendSms ? 'Dispatched (Sandbox)' : 'Skipped by user';
      if (window.RakshakAPI) {
        const res = await window.RakshakAPI.request('POST', '/api/sos', {
          name,
          contact,
          category: selectedCategory,
          location,
          peopleCount,
          details,
          sendSms
        });
        if (res && res.ticket) {
          window.RakshakData.applyState(res.state);
          createdTicket = res.ticket;
          if (res.smsRecord) {
            smsStatusText = `${res.smsRecord.status} (${res.smsRecord.to})`;
          }
        }
      }

      if (!createdTicket) {
        const ticketId = `SOS-${window.RakshakData.nextTicketSeq++}`;
        const coords = inferCoordinates(location);
        const assignedUnit = pickAssignedUnit(selectedCategory);
        const priority =
          selectedCategory.includes('Trapped') || selectedCategory.includes('Medical') || peopleCount >= 5
            ? 'CRITICAL'
            : 'HIGH';

        createdTicket = {
          id: ticketId,
          name,
          contact,
          category: selectedCategory,
          location,
          peopleCount,
          details,
          priority,
          assignedUnit,
          status: 'DISPATCHED',
          timestamp: 'Just now',
          lat: coords.lat,
          lng: coords.lng
        };
        window.RakshakData.sosTickets.unshift(createdTicket);
        if (sendSms) {
          window.RakshakData.smsLogs.unshift({
            id: `SMS-${Date.now().toString().slice(-6)}`,
            to: contact,
            message: `RAKSHAK AI ${ticketId}: Rescue request registered for ${location}. Assigned: ${assignedUnit}.`,
            provider: 'LOCAL_SANDBOX',
            status: 'DELIVERED (OFFLINE)',
            timestamp: new Date().toISOString()
          });
        }
      }

      form.reset();
      document.getElementById('sos-count').value = '1';
      if (smsOptEl) smsOptEl.checked = true;

      renderAll();
      if (window.RakshakResources) window.RakshakResources.renderAll();
      if (window.RakshakMap) window.RakshakMap.renderMarkers();
      if (window.RakshakBroadcast) window.RakshakBroadcast.renderSmsLogs();

      showConfirmationModal(createdTicket.id, createdTicket.assignedUnit, smsStatusText);
    });
  }

  function showConfirmationModal(ticketId, assignedUnit, smsStatusText) {
    const modal = document.getElementById('sosModal');
    if (!modal) return;
    document.getElementById('modal-ticket-id').textContent = ticketId;
    document.getElementById('modal-assigned-unit').textContent = assignedUnit;
    const smsEl = document.getElementById('modal-sms-status');
    if (smsEl) smsEl.textContent = smsStatusText || 'Dispatched';
    modal.classList.add('active');
  }

  function bindModalControls() {
    const modal = document.getElementById('sosModal');
    if (!modal) return;

    const closeBtn = modal.querySelector('.modal-close');
    const dismissBtn = modal.querySelector('.modal-dismiss');

    if (closeBtn) {
      closeBtn.addEventListener('click', () => modal.classList.remove('active'));
    }

    if (dismissBtn) {
      dismissBtn.addEventListener('click', () => {
        modal.classList.remove('active');
        const dashNav = document.querySelector('.nav-item[data-tab="dashboard"]');
        if (dashNav) dashNav.click();
      });
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('active');
    });
  }

  function bindAccordion() {
    const headers = document.querySelectorAll('.accordion-header');
    headers.forEach((header) => {
      header.addEventListener('click', () => {
        const item = header.parentElement;
        if (!item) return;
        item.classList.toggle('active');
      });
    });
  }

  async function resolveTicket(ticketId) {
    const ticket = window.RakshakData.sosTickets.find((t) => t.id === ticketId);
    if (!ticket) return;

    const nextStatus = ticket.status === 'RESOLVED' ? 'DISPATCHED' : 'RESOLVED';
    if (window.RakshakAPI) {
      const res = await window.RakshakAPI.request(
        'PATCH',
        `/api/sos/${encodeURIComponent(ticketId)}/status`,
        { status: nextStatus }
      );
      if (res && res.state) {
        window.RakshakData.applyState(res.state);
      } else {
        ticket.status = nextStatus;
      }
    } else {
      ticket.status = nextStatus;
    }

    renderAll();
    if (window.RakshakMap) window.RakshakMap.renderMarkers();
    if (window.RakshakApp) {
      window.RakshakApp.showToast(`${ticketId} marked as ${nextStatus}`);
    }
  }

  function sendCitizenUpdateSms(ticketId) {
    const ticket = window.RakshakData.sosTickets.find((t) => t.id === ticketId);
    if (!ticket || !window.RakshakBroadcast) return;
    const msg = `RAKSHAK UPDATE (${ticket.id}): ${ticket.assignedUnit} status is ${ticket.status} for ${ticket.location}. Stay in safe area.`;
    window.RakshakBroadcast.sendSmsAlert(false, ticket.contact, msg);
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text == null ? '' : String(text);
    return div.innerHTML;
  }

  function renderAll() {
    const tickets = window.RakshakData.sosTickets;
    const activeCount = tickets.filter((t) => t.status !== 'RESOLVED').length;

    const metricCountEl = document.getElementById('metric-sos-count');
    const navBadgeEl = document.getElementById('nav-sos-count');
    if (metricCountEl) metricCountEl.textContent = activeCount;
    if (navBadgeEl) navBadgeEl.textContent = activeCount;

    renderDashboardFeed(tickets);
    renderSosTable(tickets);
  }

  function renderDashboardFeed(tickets) {
    const feedEl = document.getElementById('dashboard-sos-feed');
    if (!feedEl) return;

    if (!tickets.length) {
      feedEl.innerHTML = '<div style="color:var(--text-muted);font-size:0.85rem;">No active SOS distress signals.</div>';
      return;
    }

    feedEl.innerHTML = tickets
      .map((t) => {
        const isResolved = t.status === 'RESOLVED';
        const itemClass = isResolved ? 'resolved' : t.priority === 'HIGH' ? 'high' : '';
        const pillClass = isResolved ? 'safe' : t.priority === 'CRITICAL' ? 'critical' : 'warning';

        return `
          <div class="feed-item ${itemClass}">
            <div class="feed-item-top">
              <span class="feed-ticket">${escapeHtml(t.id)} • ${escapeHtml(t.timestamp)}</span>
              <span class="status-pill ${pillClass}">${escapeHtml(isResolved ? 'RESCUED' : t.priority)}</span>
            </div>
            <div class="feed-title">${escapeHtml(t.category)} (${t.peopleCount} trapped)</div>
            <div class="feed-meta">
              <i class="fa-solid fa-location-dot"></i> ${escapeHtml(t.location)} • <strong>${escapeHtml(t.assignedUnit)}</strong>
            </div>
            <div class="feed-actions">
              <button class="btn-sm" onclick="RakshakMap.focusLocation(${t.lat}, ${t.lng}, '${escapeHtml(t.id)} - ${escapeHtml(t.location)}')">
                <i class="fa-solid fa-crosshairs"></i> Locate
              </button>
              <button class="btn-sm ${isResolved ? '' : 'success'}" onclick="RakshakSOS.resolveTicket('${escapeHtml(t.id)}')">
                <i class="fa-solid ${isResolved ? 'fa-rotate-left' : 'fa-check'}"></i> ${isResolved ? 'Reopen' : 'Mark Rescued'}
              </button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function renderSosTable(tickets) {
    const tbody = document.getElementById('sos-table-body');
    if (!tbody) return;

    tbody.innerHTML = tickets
      .map((t) => {
        const isResolved = t.status === 'RESOLVED';
        const priorityClass = t.priority === 'CRITICAL' ? 'critical' : 'warning';
        const statusClass = isResolved ? 'safe' : t.status === 'QUEUED' ? 'warning' : 'cyber';

        return `
          <tr>
            <td><strong style="font-family:var(--font-mono);color:var(--color-cyber);">${escapeHtml(t.id)}</strong></td>
            <td>
              <div style="font-weight:700;color:#fff;">${escapeHtml(t.name)}</div>
              <div style="font-size:0.75rem;color:var(--text-muted);">${escapeHtml(t.contact)}</div>
            </td>
            <td><span class="status-pill ${priorityClass}">${escapeHtml(t.priority)}</span></td>
            <td>
              <div style="font-weight:600;color:#fff;">${escapeHtml(t.category)} (${t.peopleCount})</div>
              <div style="font-size:0.75rem;color:var(--text-muted);">${escapeHtml(t.location)}</div>
            </td>
            <td>${escapeHtml(t.assignedUnit)}</td>
            <td><span class="status-pill ${statusClass}">${escapeHtml(t.status)}</span></td>
            <td>
              <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
                <button class="btn-sm" onclick="RakshakMap.focusLocation(${t.lat}, ${t.lng}, '${escapeHtml(t.id)} - ${escapeHtml(t.location)}')">
                  <i class="fa-solid fa-map-pin"></i> Map
                </button>
                <button class="btn-sm" onclick="RakshakSOS.sendCitizenUpdateSms('${escapeHtml(t.id)}')">
                  <i class="fa-solid fa-comment-sms"></i> SMS
                </button>
                <button class="btn-sm ${isResolved ? '' : 'success'}" onclick="RakshakSOS.resolveTicket('${escapeHtml(t.id)}')">
                  ${isResolved ? 'Reopen' : 'Resolve'}
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  return {
    init,
    renderAll,
    resolveTicket,
    sendCitizenUpdateSms
  };
})();
