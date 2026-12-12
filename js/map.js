/**
 * RAKSHAK AI - Dual Leaflet GIS Spatial Command Tracker
 * Syncs Command Center map and Full Operational GIS map with live incidents & assets.
 */
window.RakshakMap = (() => {
  const DEFAULT_CENTER = [19.060, 72.870];
  const DEFAULT_ZOOM = 12;

  let dashboardMap = null;
  let fullMap = null;
  let dashboardLayer = null;
  let fullLayer = null;

  function createTileLayer() {
    return L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 19
    });
  }

  function init() {
    if (typeof L === 'undefined') return;

    const dashEl = document.getElementById('gis-map-container');
    const fullEl = document.getElementById('full-gis-map-container');

    if (dashEl && !dashboardMap) {
      dashboardMap = L.map('gis-map-container', {
        center: DEFAULT_CENTER,
        zoom: DEFAULT_ZOOM,
        zoomControl: true
      });
      createTileLayer().addTo(dashboardMap);
      dashboardLayer = L.layerGroup().addTo(dashboardMap);
    }

    if (fullEl && !fullMap) {
      fullMap = L.map('full-gis-map-container', {
        center: DEFAULT_CENTER,
        zoom: DEFAULT_ZOOM,
        zoomControl: true
      });
      createTileLayer().addTo(fullMap);
      fullLayer = L.layerGroup().addTo(fullMap);
    }

    renderMarkers();
  }

  function createDivMarker(lat, lng, color, iconClass, pulse = false) {
    const pulseRing = pulse
      ? `<span style="position:absolute;inset:-6px;border-radius:50%;border:2px solid ${color};opacity:0.65;animation:pulseDot 1.4s infinite;"></span>`
      : '';

    const html = `
      <div style="position:relative;width:28px;height:28px;border-radius:50%;background:${color};border:2px solid #ffffff;display:flex;align-items:center;justify-content:center;color:#ffffff;font-size:12px;box-shadow:0 0 12px ${color};">
        ${pulseRing}
        <i class="fa-solid ${iconClass}"></i>
      </div>
    `;

    return L.marker([lat, lng], {
      icon: L.divIcon({
        className: 'rakshak-gis-marker',
        html,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        popupAnchor: [0, -14]
      })
    });
  }

  function populateLayer(layerGroup) {
    if (!layerGroup || typeof L === 'undefined') return;
    layerGroup.clearLayers();

    const risk = window.RakshakData.telemetry.riskScore || 95;
    const zoneRadius = 1400 + risk * 16;

    // Coastal & flood hazard zones
    L.circle([19.0728, 72.8826], {
      radius: zoneRadius,
      color: '#ef4444',
      fillColor: '#ef4444',
      fillOpacity: 0.14,
      weight: 1.5,
      dashArray: '6 4'
    })
      .bindPopup('<strong>High-Risk Flood & Cyclone Surge Zone</strong><br>Kurla - Mithi River Basin')
      .addTo(layerGroup);

    L.circle([19.0178, 72.8478], {
      radius: zoneRadius * 0.78,
      color: '#f59e0b',
      fillColor: '#f59e0b',
      fillOpacity: 0.11,
      weight: 1.5,
      dashArray: '5 4'
    })
      .bindPopup('<strong>Coastal Storm Surge Advisory</strong><br>Dadar West Shoreline')
      .addTo(layerGroup);

    // SOS Distress Markers (Red)
    window.RakshakData.sosTickets.forEach((ticket) => {
      if (ticket.status === 'RESOLVED') return;
      const marker = createDivMarker(ticket.lat, ticket.lng, '#ef4444', 'fa-triangle-exclamation', true);
      marker.bindPopup(`
        <div style="min-width:190px;">
          <div style="color:#ef4444;font-weight:800;">🚨 ${ticket.id} • ${ticket.priority}</div>
          <div style="font-weight:700;margin-top:2px;">${ticket.category}</div>
          <div style="color:#cbd5e1;font-size:12px;">${ticket.location}</div>
          <div style="margin-top:4px;font-size:12px;">
            <strong>Citizen:</strong> ${ticket.name} (${ticket.peopleCount} trapped)<br>
            <strong>Unit:</strong> ${ticket.assignedUnit}<br>
            <strong>Status:</strong> ${ticket.status}
          </div>
        </div>
      `);
      marker.addTo(layerGroup);
    });

    // NDRF Rescue Units (Blue)
    window.RakshakData.ndrfTeams.forEach((team) => {
      const marker = createDivMarker(team.lat, team.lng, '#38bdf8', 'fa-truck-medical', false);
      marker.bindPopup(`
        <div style="min-width:185px;">
          <div style="color:#38bdf8;font-weight:800;">🛡️ ${team.name}</div>
          <div style="font-size:12px;color:#cbd5e1;">${team.speciality}</div>
          <div style="margin-top:4px;font-size:12px;">
            <strong>Status:</strong> ${team.status}<br>
            <strong>Personnel:</strong> ${team.personnel} active<br>
            <strong>Fleet:</strong> ${team.equipment}
          </div>
        </div>
      `);
      marker.addTo(layerGroup);
    });

    // Relief Shelters (Green)
    window.RakshakData.shelters.forEach((shelter) => {
      const marker = createDivMarker(shelter.lat, shelter.lng, '#10b981', 'fa-house-medical', false);
      marker.bindPopup(`
        <div style="min-width:185px;">
          <div style="color:#10b981;font-weight:800;">🏕️ ${shelter.name}</div>
          <div style="margin-top:4px;font-size:12px;">
            <strong>Occupancy:</strong> ${shelter.occupancy} / ${shelter.capacity}<br>
            <strong>Water Stock:</strong> ${shelter.waterStock}%<br>
            <strong>Ration Stock:</strong> ${shelter.rationStock}%
          </div>
        </div>
      `);
      marker.addTo(layerGroup);
    });

    // MSME Industrial Clusters (Orange)
    window.RakshakData.msmeClusters.forEach((cluster) => {
      const marker = createDivMarker(cluster.lat, cluster.lng, '#f59e0b', 'fa-industry', false);
      marker.bindPopup(`
        <div style="min-width:190px;">
          <div style="color:#f59e0b;font-weight:800;">🏭 ${cluster.name}</div>
          <div style="margin-top:4px;font-size:12px;">
            <strong>Units / Staff:</strong> ${cluster.units} units (${cluster.workforce})<br>
            <strong>Asset Value:</strong> ₹${cluster.assetValueCr} Cr<br>
            <strong>AI Vulnerability:</strong> ${cluster.vulnerability}/100 (${cluster.threatLevel})
          </div>
        </div>
      `);
      marker.addTo(layerGroup);
    });
  }

  function renderMarkers() {
    populateLayer(dashboardLayer);
    populateLayer(fullLayer);
  }

  function invalidateSizes() {
    setTimeout(() => {
      if (dashboardMap) dashboardMap.invalidateSize();
      if (fullMap) fullMap.invalidateSize();
    }, 80);
  }

  function focusLocation(lat, lng, label) {
    const mapNav = document.querySelector('.nav-item[data-tab="map"]');
    if (mapNav) mapNav.click();

    setTimeout(() => {
      if (fullMap) {
        fullMap.invalidateSize();
        fullMap.setView([lat, lng], 15, { animate: true });
        if (label) {
          L.popup()
            .setLatLng([lat, lng])
            .setContent(`<strong>${label}</strong>`)
            .openOn(fullMap);
        }
      }
      if (dashboardMap) {
        dashboardMap.setView([lat, lng], 14, { animate: true });
      }
    }, 150);
  }

  return {
    init,
    renderMarkers,
    invalidateSizes,
    focusLocation
  };
})();
