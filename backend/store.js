const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'db.json');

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

function getInitialSeed() {
  return {
    advisory:
      "RED ALERT: Category 4 Cyclone 'VAYU' approaching coastal sector. Rainfall 68.4mm/h. NDRF Battalions 5 & 8 deployed. Citizens in low-lying Kurla & Dadar sectors advised to seek municipal shelter immediately.",
    telemetry: {
      rainfall: 68.4,
      wind: 145,
      river: 5.9,
      seismic: 0.0,
      riskScore: 95,
      damageCr: 808,
      gridRiskPct: 100,
      casualtiesEst: 1378,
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
    nextTicketSeq: 9017
  };
}

let state = null;
state = loadState();

function loadState() {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf8');
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed.smsLogs)) {
        parsed.smsLogs = getInitialSeed().smsLogs;
      }
      return parsed;
    }
  } catch (err) {
    console.warn('Failed to load db.json, initializing fresh seed:', err.message);
  }
  const seed = getInitialSeed();
  saveState(seed);
  return seed;
}

function saveState(nextState = state) {
  state = nextState;
  fs.writeFileSync(DB_PATH, JSON.stringify(state, null, 2), 'utf8');
  return state;
}

function getState() {
  return state;
}

function resetState() {
  return saveState(getInitialSeed());
}

function calculateRiskMetrics(rainfall, wind, river, seismic) {
  const rainFactor = Math.min(rainfall / 110, 1.25) * 35;
  const windFactor = Math.min(wind / 160, 1.35) * 42;
  const riverFactor = Math.min(river / 7.5, 1.25) * 45;
  const seismicFactor = seismic > 0 ? Math.min(seismic / 7.5, 1.3) * 48 : 0;

  const riskScore = Math.max(5, Math.min(100, Math.round(rainFactor + windFactor + riverFactor + seismicFactor)));
  const damageCr = Math.round(riskScore * 8.5 + seismic * 42);
  const gridRiskPct = Math.min(100, Math.round(riskScore * 1.055));
  const casualtiesEst = Math.round(Math.pow(riskScore / 10, 2.38) * 6.5 + seismic * 85);

  return { riskScore, damageCr, gridRiskPct, casualtiesEst };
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

function assignUnitForCategory(category) {
  if (category.includes('Medical')) return 'NDRF Battalion 8';
  if (category.includes('Flood')) return 'Marine Rescue Alpha';
  const standby = state.ndrfTeams.find((t) => t.status === 'STANDBY');
  if (standby) {
    standby.status = 'DEPLOYED';
    return standby.name;
  }
  return 'NDRF Battalion 5';
}

module.exports = {
  getState,
  saveState,
  resetState,
  calculateRiskMetrics,
  inferCoordinates,
  assignUnitForCategory
};
