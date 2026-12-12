/**
 * RAKSHAK AI - Central Operational Data Store
 * Holds initial incidents, NDRF units, shelters, MSME clusters, and telemetry.
 */
window.RakshakData = {
  telemetry: {
    rainfall: 68.4,
    wind: 145,
    river: 5.9,
    seismic: 0.0,
    riskScore: 95,
    historyLabels: ['-50m', '-40m', '-30m', '-20m', '-10m', 'LIVE'],
    rainfallHistory: [24, 32, 41, 52, 61, 68.4],
    windHistory: [78, 92, 108, 124, 136, 145],
    riverHistory: [3.2, 3.8, 4.4, 5.0, 5.5, 5.9]
  },

  sosTickets: [
    {
      id: 'SOS-9016',
      name: 'Ramesh Sharma',
      contact: '+91 98201 44120',
      category: 'Trapped / Structural Collapse',
      location: 'Kurla Industrial Zone, Block B',
      peopleCount: 6,
      details: 'Ground floor flooded up to 5ft, 6 workers stranded on mezzanine.',
      priority: 'CRITICAL',
      assignedUnit: 'NDRF Battalion 5',
      status: 'DISPATCHED',
      timestamp: '2m ago',
      lat: 19.0728,
      lng: 72.8826
    },
    {
      id: 'SOS-9015',
      name: 'Priya Nair',
      contact: '+91 98194 77215',
      category: 'Medical Emergency',
      location: 'Dadar West Coastal Lane 4',
      peopleCount: 2,
      details: 'Elderly cardiac patient needs immediate evacuation & oxygen support.',
      priority: 'CRITICAL',
      assignedUnit: 'NDRF Battalion 8',
      status: 'EN ROUTE',
      timestamp: '7m ago',
      lat: 19.0178,
      lng: 72.8478
    },
    {
      id: 'SOS-9014',
      name: 'Imran Shaikh',
      contact: '+91 97690 31804',
      category: 'Flash Flood Isolation',
      location: 'Sion Dharavi Causeway Sector 3',
      peopleCount: 11,
      details: 'Water level rising rapidly near rail underpass, 11 residents on rooftop.',
      priority: 'HIGH',
      assignedUnit: 'Marine Rescue Alpha',
      status: 'DISPATCHED',
      timestamp: '14m ago',
      lat: 19.0434,
      lng: 72.8615
    },
    {
      id: 'SOS-9013',
      name: 'Meena Kulkarni',
      contact: '+91 98332 60911',
      category: 'Food & Potable Water Shortage',
      location: 'Chembur Camp Shelter Annex',
      peopleCount: 18,
      details: 'Power outage & potable water exhausted for 18 senior citizens.',
      priority: 'HIGH',
      assignedUnit: 'Pending Assignment',
      status: 'QUEUED',
      timestamp: '22m ago',
      lat: 19.0522,
      lng: 72.9005
    }
  ],

  ndrfTeams: [
    {
      id: 'NDRF-05',
      name: 'NDRF Battalion 5',
      speciality: 'Urban Search & Structural Collapse',
      personnel: 6,
      equipment: '2 Inflatable Boats, Thermal Sonar, Hydraulic Cutters',
      status: 'DEPLOYED',
      lat: 19.0680,
      lng: 72.8780
    },
    {
      id: 'NDRF-08',
      name: 'NDRF Battalion 8',
      speciality: 'Medical Triage & Swift Evacuation',
      personnel: 6,
      equipment: '2 Amphibious Ambulances, Oxygen & Trauma Kits',
      status: 'DEPLOYED',
      lat: 19.0230,
      lng: 72.8510
    },
    {
      id: 'MAR-01',
      name: 'Marine Rescue Alpha',
      speciality: 'Deep Floodwater & Coastal Extraction',
      personnel: 6,
      equipment: '3 Motorized Rescue Boats, Life Rafts, Floodlights',
      status: 'DEPLOYED',
      lat: 19.0480,
      lng: 72.8660
    },
    {
      id: 'HAZ-02',
      name: 'Hazmat Rapid Squad',
      speciality: 'Chemical Containment & Fire Suppression',
      personnel: 5,
      equipment: 'Gas Scrubbers, Hazmat Suits, Foam Tenders',
      status: 'STANDBY',
      lat: 19.1136,
      lng: 72.8697
    }
  ],

  shelters: [
    {
      id: 'SHL-01',
      name: 'BKC Municipal Relief Dome',
      occupancy: 540,
      capacity: 750,
      waterStock: 82,
      rationStock: 76,
      status: 'OPEN',
      lat: 19.0653,
      lng: 72.8681
    },
    {
      id: 'SHL-02',
      name: 'Dadar Shivaji Park Command Hall',
      occupancy: 410,
      capacity: 500,
      waterStock: 68,
      rationStock: 64,
      status: 'OPEN',
      lat: 19.0270,
      lng: 72.8397
    },
    {
      id: 'SHL-03',
      name: 'Chembur High School Safe Haven',
      occupancy: 320,
      capacity: 450,
      waterStock: 55,
      rationStock: 60,
      status: 'OPEN',
      lat: 19.0615,
      lng: 72.8990
    }
  ],

  msmeClusters: [
    {
      id: 'MSME-01',
      name: 'Kurla Precision & Packaging Hub',
      units: 48,
      workforce: 1420,
      assetValueCr: 185,
      vulnerability: 89,
      threatLevel: 'CRITICAL',
      protected: false,
      lat: 19.0760,
      lng: 72.8870
    },
    {
      id: 'MSME-02',
      name: 'Andheri MIDC Electronics Estate',
      units: 72,
      workforce: 2650,
      assetValueCr: 340,
      vulnerability: 64,
      threatLevel: 'HIGH',
      protected: false,
      lat: 19.1197,
      lng: 72.8695
    },
    {
      id: 'MSME-03',
      name: 'Dharavi Textile & Leather Cluster',
      units: 115,
      workforce: 3100,
      assetValueCr: 152,
      vulnerability: 84,
      threatLevel: 'CRITICAL',
      protected: false,
      lat: 19.0410,
      lng: 72.8535
    },
    {
      id: 'MSME-04',
      name: 'Mahul Chemical & Polymer Park',
      units: 24,
      workforce: 890,
      assetValueCr: 275,
      vulnerability: 76,
      threatLevel: 'HIGH',
      protected: false,
      lat: 19.0120,
      lng: 72.8930
    }
  ],

  smsLogs: [
    {
      id: 'SMS-100201',
      to: '+919820144120',
      message: 'RAKSHAK SOS-9016: NDRF Battalion 5 dispatched to Kurla Industrial Zone, Block B. ETA 12-15m.',
      provider: 'SANDBOX_GATEWAY',
      status: 'DELIVERED (SANDBOX)',
      timestamp: new Date(Date.now() - 120000).toISOString()
    },
    {
      id: 'SMS-100200',
      to: '+919819477215',
      message: 'RAKSHAK SOS-9015: NDRF Battalion 8 en route to Dadar West Coastal Lane 4.',
      provider: 'SANDBOX_GATEWAY',
      status: 'DELIVERED (SANDBOX)',
      timestamp: new Date(Date.now() - 420000).toISOString()
    }
  ],

  nextTicketSeq: 9017,

  applyState(serverState) {
    if (!serverState || typeof serverState !== 'object') return;
    if (serverState.telemetry) Object.assign(this.telemetry, serverState.telemetry);
    if (Array.isArray(serverState.sosTickets)) this.sosTickets = serverState.sosTickets;
    if (Array.isArray(serverState.ndrfTeams)) this.ndrfTeams = serverState.ndrfTeams;
    if (Array.isArray(serverState.shelters)) this.shelters = serverState.shelters;
    if (Array.isArray(serverState.msmeClusters)) this.msmeClusters = serverState.msmeClusters;
    if (Array.isArray(serverState.smsLogs)) this.smsLogs = serverState.smsLogs;
    if (typeof serverState.nextTicketSeq === 'number') this.nextTicketSeq = serverState.nextTicketSeq;
    if (typeof serverState.advisory === 'string') {
      const marquee = document.getElementById('marqueeAlertText');
      const input = document.getElementById('broadcast-text-input');
      if (marquee) marquee.textContent = `🚨 ${serverState.advisory}`;
      if (input) input.value = serverState.advisory;
    }
  }
};

window.RakshakAPI = {
  isRemote() {
    return window.location.protocol === 'http:' || window.location.protocol === 'https:';
  },

  async request(method, path, body) {
    if (!this.isRemote()) return null;
    try {
      const res = await fetch(path, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined
      });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }
};
