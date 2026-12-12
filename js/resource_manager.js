/**
 * RAKSHAK AI - NDRF Fleet, Relief Shelters & MSME Cluster Protection Manager
 */
window.RakshakResources = (() => {
  function init() {
    renderAll();
  }

  async function toggleTeamStatus(teamId) {
    const team = window.RakshakData.ndrfTeams.find((t) => t.id === teamId);
    if (!team) return;

    const nextStatus = team.status === 'DEPLOYED' ? 'STANDBY' : 'DEPLOYED';
    if (window.RakshakAPI) {
      const res = await window.RakshakAPI.request('PATCH', `/api/teams/${encodeURIComponent(teamId)}/toggle`);
      if (res && res.state) {
        window.RakshakData.applyState(res.state);
      } else {
        team.status = nextStatus;
      }
    } else {
      team.status = nextStatus;
    }

    renderAll();
    if (window.RakshakMap) window.RakshakMap.renderMarkers();
    if (window.RakshakApp) {
      window.RakshakApp.showToast(`${team.name} status updated to ${nextStatus}`);
    }
  }

  async function resupplyShelter(shelterId) {
    const shelter = window.RakshakData.shelters.find((s) => s.id === shelterId);
    if (!shelter) return;

    if (window.RakshakAPI) {
      const res = await window.RakshakAPI.request('POST', `/api/shelters/${encodeURIComponent(shelterId)}/resupply`);
      if (res && res.state) {
        window.RakshakData.applyState(res.state);
      } else {
        shelter.waterStock = 100;
        shelter.rationStock = 100;
        shelter.status = 'OPEN';
      }
    } else {
      shelter.waterStock = 100;
      shelter.rationStock = 100;
      shelter.status = 'OPEN';
    }

    renderAll();
    if (window.RakshakMap) window.RakshakMap.renderMarkers();
    if (window.RakshakApp) {
      window.RakshakApp.showToast(`Emergency water & ration convoy dispatched to ${shelter.name}`);
    }
  }

  async function protectMsmeCluster(clusterId) {
    const cluster = window.RakshakData.msmeClusters.find((c) => c.id === clusterId);
    if (!cluster) return;

    if (!cluster.protected) {
      if (window.RakshakAPI) {
        const res = await window.RakshakAPI.request('POST', `/api/msme/${encodeURIComponent(clusterId)}/shield`);
        if (res && res.state) {
          window.RakshakData.applyState(res.state);
        } else {
          cluster.protected = true;
          cluster.vulnerability = Math.max(18, cluster.vulnerability - 35);
          cluster.threatLevel = cluster.vulnerability >= 70 ? 'HIGH' : 'STABILIZED';
        }
      } else {
        cluster.protected = true;
        cluster.vulnerability = Math.max(18, cluster.vulnerability - 35);
        cluster.threatLevel = cluster.vulnerability >= 70 ? 'HIGH' : 'STABILIZED';
      }
      if (window.RakshakApp) {
        window.RakshakApp.showToast(`MSME Shield activated for ${cluster.name}: Power isolated & flood barriers deployed.`);
      }
    } else {
      if (window.RakshakMap) {
        window.RakshakMap.focusLocation(cluster.lat, cluster.lng, cluster.name);
      }
    }

    renderAll();
    if (window.RakshakMap) window.RakshakMap.renderMarkers();
  }

  function renderAll() {
    updateSummaryMetrics();
    renderTeamsTable();
    renderSheltersTable();
    renderMsmeTable();
  }

  function updateSummaryMetrics() {
    const teams = window.RakshakData.ndrfTeams;
    const deployedTeams = teams.filter((t) => t.status === 'DEPLOYED');
    const totalPersonnel = deployedTeams.reduce((sum, t) => sum + t.personnel, 0);

    const teamsEl = document.getElementById('metric-teams-count');
    if (teamsEl) {
      teamsEl.textContent = `${deployedTeams.length} / ${teams.length}`;
      const sub = teamsEl.nextElementSibling;
      if (sub) sub.innerHTML = `<span>${totalPersonnel} Personnel Active</span>`;
    }

    const shelters = window.RakshakData.shelters;
    const openShelters = shelters.filter((s) => s.status === 'OPEN');
    const totalOccupancy = openShelters.reduce((sum, s) => sum + s.occupancy, 0);

    const sheltersEl = document.getElementById('metric-shelters-count');
    if (sheltersEl) {
      sheltersEl.textContent = openShelters.length;
      const sub = sheltersEl.nextElementSibling;
      if (sub) sub.innerHTML = `<span>${totalOccupancy.toLocaleString('en-IN')} Total Occupancy</span>`;
    }
  }

  function renderTeamsTable() {
    const tbody = document.getElementById('teams-table-body');
    if (!tbody) return;

    tbody.innerHTML = window.RakshakData.ndrfTeams
      .map((team) => {
        const isDeployed = team.status === 'DEPLOYED';
        return `
          <tr>
            <td><strong style="font-family:var(--font-mono);color:var(--color-cyber);">${team.id}</strong></td>
            <td>
              <div style="font-weight:700;color:#fff;">${team.name}</div>
              <div style="font-size:0.75rem;color:var(--text-muted);">${team.speciality}</div>
            </td>
            <td>${team.personnel} Officers</td>
            <td style="max-width:240px;">${team.equipment}</td>
            <td><span class="status-pill ${isDeployed ? 'warning' : 'safe'}">${team.status}</span></td>
            <td>
              <div style="display:flex;gap:0.4rem;">
                <button class="btn-sm ${isDeployed ? '' : 'active'}" onclick="RakshakResources.toggleTeamStatus('${team.id}')">
                  ${isDeployed ? 'Recall' : 'Deploy'}
                </button>
                <button class="btn-sm" onclick="RakshakMap.focusLocation(${team.lat}, ${team.lng}, '${team.name}')">
                  <i class="fa-solid fa-location-crosshairs"></i>
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function renderSheltersTable() {
    const tbody = document.getElementById('shelters-table-body');
    if (!tbody) return;

    tbody.innerHTML = window.RakshakData.shelters
      .map((s) => {
        const occPct = Math.round((s.occupancy / s.capacity) * 100);
        const occColor = occPct > 85 ? 'var(--color-critical)' : occPct > 65 ? 'var(--color-warning)' : 'var(--color-safe)';

        return `
          <tr>
            <td>
              <div style="font-weight:700;color:#fff;">${s.name}</div>
              <div style="font-size:0.75rem;color:var(--text-muted);">${s.id}</div>
            </td>
            <td>
              <div style="font-family:var(--font-mono);font-size:0.8rem;">${s.occupancy} / ${s.capacity} (${occPct}%)</div>
              <div class="progress-track">
                <div class="progress-fill" style="width:${occPct}%;background:${occColor};"></div>
              </div>
            </td>
            <td>
              <span class="status-pill ${s.waterStock < 60 ? 'warning' : 'cyber'}">${s.waterStock}%</span>
            </td>
            <td>
              <span class="status-pill ${s.rationStock < 65 ? 'warning' : 'safe'}">${s.rationStock}%</span>
            </td>
            <td><span class="status-pill safe">${s.status}</span></td>
            <td>
              <div style="display:flex;gap:0.4rem;">
                <button class="btn-sm active" onclick="RakshakResources.resupplyShelter('${s.id}')">
                  <i class="fa-solid fa-truck"></i> Resupply
                </button>
                <button class="btn-sm" onclick="RakshakMap.focusLocation(${s.lat}, ${s.lng}, '${s.name}')">
                  <i class="fa-solid fa-map-pin"></i>
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function renderMsmeTable() {
    const tbody = document.getElementById('msme-table-body');
    if (!tbody) return;

    tbody.innerHTML = window.RakshakData.msmeClusters
      .map((c) => {
        const threatClass =
          c.threatLevel === 'CRITICAL' ? 'critical' : c.threatLevel === 'HIGH' ? 'warning' : 'safe';

        return `
          <tr>
            <td>
              <div style="font-weight:700;color:#fff;">${c.name}</div>
              <div style="font-size:0.75rem;color:var(--text-muted);">${c.id}</div>
            </td>
            <td>${c.units} Units • ${c.workforce.toLocaleString('en-IN')} Workers</td>
            <td style="font-family:var(--font-mono);font-weight:700;color:#fff;">₹${c.assetValueCr} Cr</td>
            <td>
              <div style="font-family:var(--font-mono);font-weight:700;">${c.vulnerability} / 100</div>
              <div class="progress-track">
                <div class="progress-fill" style="width:${c.vulnerability}%;background:${
                  c.vulnerability >= 75 ? 'var(--color-critical)' : c.vulnerability >= 50 ? 'var(--color-warning)' : 'var(--color-safe)'
                };"></div>
              </div>
            </td>
            <td><span class="status-pill ${threatClass}">${c.threatLevel}</span></td>
            <td>
              <button class="btn-sm ${c.protected ? 'success' : 'danger'}" onclick="RakshakResources.protectMsmeCluster('${c.id}')">
                <i class="fa-solid ${c.protected ? 'fa-shield-check' : 'fa-shield-halved'}"></i>
                ${c.protected ? 'Shield Active (Locate)' : 'Activate Shield'}
              </button>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  return {
    init,
    renderAll,
    toggleTeamStatus,
    resupplyShelter,
    protectMsmeCluster
  };
})();
