/**
 * RAKSHAK AI - Live Disaster Scenario Stress Simulator
 */
window.DisasterSimulator = (() => {
  const SCENARIOS = {
    cyclone: {
      title: 'Category 4 Super Cyclone',
      rainfall: 92,
      wind: 165,
      river: 6.4,
      seismic: 0.0,
      advisory:
        "RED ALERT: Category 4 Super Cyclone 'VAYU' making landfall at 165 km/h. Coastal sectors Dadar & Worli under mandatory evacuation. NDRF marine units deployed.",
      sos: {
        name: 'Coastal Watch Post 4',
        contact: '+91 98200 11204',
        category: 'Flash Flood Isolation',
        location: 'Dadar Chowpatty Seaface',
        peopleCount: 9,
        details: 'Storm surge breached sea wall; 9 fishermen stranded near jetty.'
      }
    },
    flood: {
      title: 'Urban Flash Flood (120mm/h)',
      rainfall: 120,
      wind: 75,
      river: 7.4,
      seismic: 0.0,
      advisory:
        'CRITICAL FLOOD WARNING: Extreme 120mm/h cloudburst recorded. Mithi River surge at 7.4m danger mark. Kurla & Sion underpasses submerged. Move to upper floors immediately.',
      sos: {
        name: 'Sion Transit Control',
        contact: '+91 98199 45001',
        category: 'Flash Flood Isolation',
        location: 'Kurla LBS Road Subway',
        peopleCount: 14,
        details: 'Commuter bus immobilized in 6ft rising floodwaters.'
      }
    },
    earthquake: {
      title: '7.2 Richter Earthquake',
      rainfall: 12,
      wind: 25,
      river: 2.8,
      seismic: 7.2,
      advisory:
        'SEISMIC EMERGENCY: 7.2 Magnitude earthquake detected. Structural integrity alerts issued across older wards and MSME estates. Power grids tripped; avoid elevators.',
      sos: {
        name: 'MIDC Watch Officer',
        contact: '+91 98211 77890',
        category: 'Trapped / Structural Collapse',
        location: 'Andheri MIDC Sector 7',
        peopleCount: 7,
        details: 'Partial roof collapse in assembly shed; 7 technicians trapped.'
      }
    },
    chemical: {
      title: 'MSME Chemical Fire',
      rainfall: 18,
      wind: 55,
      river: 3.1,
      seismic: 0.5,
      advisory:
        'HAZMAT ALERT: Toxic chemical fire & gas plume reported in Mahul-Chembur industrial corridor. Residents within 3km stay indoors and seal vents. Hazmat Rapid Squad dispatched.',
      sos: {
        name: 'Mahul Plant Safety Desk',
        contact: '+91 98330 99210',
        category: 'Medical Emergency',
        location: 'Mahul Chemical Park Gate 2',
        peopleCount: 5,
        details: 'Solvent tank rupture causing smoke inhalation injuries.'
      }
    }
  };

  function init() {
    // Scenarios are wired via inline onclick in index.html
  }

  async function triggerScenario(scenarioKey) {
    const cfg = SCENARIOS[scenarioKey];
    if (!cfg) return;

    // Highlight active card
    document.querySelectorAll('.scenario-card').forEach((card) => {
      card.classList.remove('active-scenario');
      const attr = card.getAttribute('onclick') || '';
      if (attr.includes(`'${scenarioKey}'`)) {
        card.classList.add('active-scenario');
      }
    });

    // Apply telemetry values to AI sliders
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val;
    };

    setVal('slider-rainfall', cfg.rainfall);
    setVal('slider-wind', cfg.wind);
    setVal('slider-river', cfg.river);
    setVal('slider-seismic', cfg.seismic);

    let ticketId = '';
    if (window.RakshakAPI) {
      const res = await window.RakshakAPI.request('POST', `/api/simulator/${encodeURIComponent(scenarioKey)}`);
      if (res && res.state) {
        window.RakshakData.applyState(res.state);
        ticketId = res.ticket ? res.ticket.id : '';
      }
    }

    if (!ticketId) {
      if (window.RakshakBroadcast) {
        window.RakshakBroadcast.updateAdvisoryText(cfg.advisory);
      }

      if (scenarioKey === 'chemical') {
        const hazmat = window.RakshakData.ndrfTeams.find((t) => t.id === 'HAZ-02');
        if (hazmat) hazmat.status = 'DEPLOYED';
        const mahul = window.RakshakData.msmeClusters.find((c) => c.id === 'MSME-04');
        if (mahul) {
          mahul.vulnerability = 94;
          mahul.threatLevel = 'CRITICAL';
          mahul.protected = false;
        }
      }

      ticketId = `SOS-${window.RakshakData.nextTicketSeq++}`;
      window.RakshakData.sosTickets.unshift({
        id: ticketId,
        name: cfg.sos.name,
        contact: cfg.sos.contact,
        category: cfg.sos.category,
        location: cfg.sos.location,
        peopleCount: cfg.sos.peopleCount,
        details: cfg.sos.details,
        priority: 'CRITICAL',
        assignedUnit: scenarioKey === 'chemical' ? 'Hazmat Rapid Squad' : 'NDRF Battalion 5',
        status: 'DISPATCHED',
        timestamp: 'Simulated',
        lat: scenarioKey === 'chemical' ? 19.0120 : scenarioKey === 'earthquake' ? 19.1197 : 19.0695,
        lng: scenarioKey === 'chemical' ? 72.8930 : scenarioKey === 'earthquake' ? 72.8695 : 72.8740
      });
    }

    if (window.RakshakAI) window.RakshakAI.updateRiskAssessment();
    if (window.RakshakSOS) window.RakshakSOS.renderAll();
    if (window.RakshakResources) window.RakshakResources.renderAll();
    if (window.RakshakMap) window.RakshakMap.renderMarkers();

    if (window.RakshakApp) {
      window.RakshakApp.showToast(`⚡ Simulation Triggered: ${cfg.title} (${ticketId} dispatched)`);
    }
  }

  return {
    init,
    triggerScenario
  };
})();
