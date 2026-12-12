const store = require('./store');
const sms = require('./sms');

const SCENARIO_PRESETS = {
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
      details: 'Storm surge breached sea wall; 9 fishermen stranded near jetty.',
      lat: 19.0695,
      lng: 72.8740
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
      details: 'Commuter bus immobilized in 6ft rising floodwaters.',
      lat: 19.0695,
      lng: 72.8740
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
      details: 'Partial roof collapse in assembly shed; 7 technicians trapped.',
      lat: 19.1197,
      lng: 72.8695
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
      details: 'Solvent tank rupture causing smoke inhalation injuries.',
      lat: 19.0120,
      lng: 72.8930
    }
  }
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) {
        req.destroy();
        reject(new Error('Request body too large'));
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

async function handleApi(req, res, pathname) {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    return res.end();
  }

  try {
    const state = store.getState();

    // GET /api/health
    if (req.method === 'GET' && pathname === '/api/health') {
      return sendJson(res, 200, {
        status: 'OK',
        service: 'RAKSHAK AI Backend',
        uptimeSeconds: Math.round(process.uptime()),
        timestamp: new Date().toISOString()
      });
    }

    // GET /api/state
    if (req.method === 'GET' && pathname === '/api/state') {
      return sendJson(res, 200, state);
    }

    // GET /api/sos
    if (req.method === 'GET' && pathname === '/api/sos') {
      return sendJson(res, 200, { tickets: state.sosTickets });
    }

    // POST /api/sos
    if (req.method === 'POST' && pathname === '/api/sos') {
      const body = await readJsonBody(req);
      const name = String(body.name || '').trim();
      const contact = String(body.contact || '').trim();
      const location = String(body.location || '').trim();
      const category = String(body.category || 'Trapped / Structural Collapse').trim();
      const peopleCount = Math.max(1, parseInt(body.peopleCount, 10) || 1);
      const details = String(body.details || 'Immediate rescue requested.').trim();

      if (!name || !contact || !location) {
        return sendJson(res, 400, { error: 'name, contact, and location are required.' });
      }

      const ticketId = `SOS-${state.nextTicketSeq++}`;
      const coords = store.inferCoordinates(location);
      const assignedUnit = store.assignUnitForCategory(category);
      const priority =
        category.includes('Trapped') || category.includes('Medical') || peopleCount >= 5
          ? 'CRITICAL'
          : 'HIGH';

      const newTicket = {
        id: ticketId,
        name,
        contact,
        category,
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

      state.sosTickets.unshift(newTicket);

      let smsRecord = null;
      if (body.sendSms !== false) {
        const confirmMsg = `RAKSHAK AI ${ticketId}: Rescue request registered for ${location}. Assigned: ${assignedUnit} (ETA 12-15m).`;
        try {
          smsRecord = await sms.sendSingleSms(contact, confirmMsg);
          state.smsLogs.unshift(smsRecord);
          if (state.smsLogs.length > 50) state.smsLogs.length = 50;
        } catch (smsErr) {
          smsRecord = {
            id: `SMS-ERR-${Date.now().toString().slice(-4)}`,
            to: contact,
            message: confirmMsg,
            provider: sms.getSmsConfig().mode,
            status: `FAILED: ${smsErr.message}`,
            timestamp: new Date().toISOString()
          };
          state.smsLogs.unshift(smsRecord);
        }
      }

      store.saveState();
      return sendJson(res, 201, { ticket: newTicket, smsRecord, state });
    }

    // PATCH /api/sos/:id/status
    const sosStatusMatch = pathname.match(/^\/api\/sos\/([^/]+)\/status$/);
    if (req.method === 'PATCH' && sosStatusMatch) {
      const id = decodeURIComponent(sosStatusMatch[1]);
      const ticket = state.sosTickets.find((t) => t.id === id);
      if (!ticket) return sendJson(res, 404, { error: `Ticket ${id} not found.` });

      const body = await readJsonBody(req);
      ticket.status = body.status
        ? String(body.status)
        : ticket.status === 'RESOLVED'
          ? 'DISPATCHED'
          : 'RESOLVED';

      store.saveState();
      return sendJson(res, 200, { ticket, state });
    }

    // PATCH /api/teams/:id/toggle
    const teamMatch = pathname.match(/^\/api\/teams\/([^/]+)\/toggle$/);
    if (req.method === 'PATCH' && teamMatch) {
      const id = decodeURIComponent(teamMatch[1]);
      const team = state.ndrfTeams.find((t) => t.id === id);
      if (!team) return sendJson(res, 404, { error: `Team ${id} not found.` });

      team.status = team.status === 'DEPLOYED' ? 'STANDBY' : 'DEPLOYED';
      store.saveState();
      return sendJson(res, 200, { team, state });
    }

    // POST /api/shelters/:id/resupply
    const shelterMatch = pathname.match(/^\/api\/shelters\/([^/]+)\/resupply$/);
    if (req.method === 'POST' && shelterMatch) {
      const id = decodeURIComponent(shelterMatch[1]);
      const shelter = state.shelters.find((s) => s.id === id);
      if (!shelter) return sendJson(res, 404, { error: `Shelter ${id} not found.` });

      shelter.waterStock = 100;
      shelter.rationStock = 100;
      shelter.status = 'OPEN';
      store.saveState();
      return sendJson(res, 200, { shelter, state });
    }

    // POST /api/msme/:id/shield
    const msmeMatch = pathname.match(/^\/api\/msme\/([^/]+)\/shield$/);
    if (req.method === 'POST' && msmeMatch) {
      const id = decodeURIComponent(msmeMatch[1]);
      const cluster = state.msmeClusters.find((c) => c.id === id);
      if (!cluster) return sendJson(res, 404, { error: `Cluster ${id} not found.` });

      if (!cluster.protected) {
        cluster.protected = true;
        cluster.vulnerability = Math.max(18, cluster.vulnerability - 35);
        cluster.threatLevel = cluster.vulnerability >= 70 ? 'HIGH' : 'STABILIZED';
        store.saveState();
      }
      return sendJson(res, 200, { cluster, state });
    }

    // POST /api/telemetry
    if (req.method === 'POST' && pathname === '/api/telemetry') {
      const body = await readJsonBody(req);
      const rainfall = Number.isFinite(Number(body.rainfall)) ? Number(body.rainfall) : state.telemetry.rainfall;
      const wind = Number.isFinite(Number(body.wind)) ? Number(body.wind) : state.telemetry.wind;
      const river = Number.isFinite(Number(body.river)) ? Number(body.river) : state.telemetry.river;
      const seismic = Number.isFinite(Number(body.seismic)) ? Number(body.seismic) : state.telemetry.seismic;

      const metrics = store.calculateRiskMetrics(rainfall, wind, river, seismic);
      state.telemetry.rainfall = rainfall;
      state.telemetry.wind = wind;
      state.telemetry.river = river;
      state.telemetry.seismic = seismic;
      Object.assign(state.telemetry, metrics);

      state.telemetry.rainfallHistory[state.telemetry.rainfallHistory.length - 1] = rainfall;
      state.telemetry.windHistory[state.telemetry.windHistory.length - 1] = wind;
      state.telemetry.riverHistory[state.telemetry.riverHistory.length - 1] = river;

      store.saveState();
      return sendJson(res, 200, { telemetry: state.telemetry });
    }

    // POST /api/simulator/:scenario
    const simMatch = pathname.match(/^\/api\/simulator\/([^/]+)$/);
    if (req.method === 'POST' && simMatch) {
      const key = decodeURIComponent(simMatch[1]);
      const cfg = SCENARIO_PRESETS[key];
      if (!cfg) return sendJson(res, 400, { error: `Unknown scenario '${key}'.` });

      const metrics = store.calculateRiskMetrics(cfg.rainfall, cfg.wind, cfg.river, cfg.seismic);
      state.telemetry.rainfall = cfg.rainfall;
      state.telemetry.wind = cfg.wind;
      state.telemetry.river = cfg.river;
      state.telemetry.seismic = cfg.seismic;
      Object.assign(state.telemetry, metrics);
      state.telemetry.rainfallHistory[state.telemetry.rainfallHistory.length - 1] = cfg.rainfall;
      state.telemetry.windHistory[state.telemetry.windHistory.length - 1] = cfg.wind;
      state.telemetry.riverHistory[state.telemetry.riverHistory.length - 1] = cfg.river;
      state.advisory = cfg.advisory;

      if (key === 'chemical') {
        const hazmat = state.ndrfTeams.find((t) => t.id === 'HAZ-02');
        if (hazmat) hazmat.status = 'DEPLOYED';
        const mahul = state.msmeClusters.find((c) => c.id === 'MSME-04');
        if (mahul) {
          mahul.vulnerability = 94;
          mahul.threatLevel = 'CRITICAL';
          mahul.protected = false;
        }
      }

      const ticketId = `SOS-${state.nextTicketSeq++}`;
      const newTicket = {
        id: ticketId,
        name: cfg.sos.name,
        contact: cfg.sos.contact,
        category: cfg.sos.category,
        location: cfg.sos.location,
        peopleCount: cfg.sos.peopleCount,
        details: cfg.sos.details,
        priority: 'CRITICAL',
        assignedUnit: key === 'chemical' ? 'Hazmat Rapid Squad' : 'NDRF Battalion 5',
        status: 'DISPATCHED',
        timestamp: 'Simulated',
        lat: cfg.sos.lat,
        lng: cfg.sos.lng
      };
      state.sosTickets.unshift(newTicket);
      store.saveState();

      return sendJson(res, 200, { scenario: cfg.title, ticket: newTicket, state });
    }

    // POST /api/advisory
    if (req.method === 'POST' && pathname === '/api/advisory') {
      const body = await readJsonBody(req);
      const advisory = String(body.advisory || '').trim();
      if (!advisory) return sendJson(res, 400, { error: 'advisory text is required.' });
      state.advisory = advisory;
      store.saveState();
      return sendJson(res, 200, { advisory: state.advisory });
    }

    // GET /api/sms
    if (req.method === 'GET' && pathname === '/api/sms') {
      return sendJson(res, 200, {
        mode: sms.getSmsConfig().mode,
        logs: state.smsLogs || []
      });
    }

    // POST /api/sms/send
    if (req.method === 'POST' && pathname === '/api/sms/send') {
      const body = await readJsonBody(req);
      const message = String(body.message || state.advisory || '').trim();
      if (!message) {
        return sendJson(res, 400, { error: 'SMS message text is required.' });
      }

      let recipients = [];
      if (body.broadcastAll) {
        const activeContacts = state.sosTickets
          .filter((t) => t.status !== 'RESOLVED' && t.contact)
          .map((t) => t.contact);
        recipients = [...new Set(activeContacts)];
      } else if (Array.isArray(body.recipients)) {
        recipients = body.recipients.map((r) => String(r).trim()).filter(Boolean);
      } else if (body.to) {
        recipients = String(body.to)
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      }

      if (!recipients.length) {
        return sendJson(res, 400, { error: 'Provide at least one recipient phone number or enable broadcastAll.' });
      }

      const dispatched = [];
      for (const recipient of recipients) {
        try {
          const rec = await sms.sendSingleSms(recipient, message);
          state.smsLogs.unshift(rec);
          dispatched.push(rec);
        } catch (err) {
          const failRec = {
            id: `SMS-ERR-${Date.now().toString().slice(-4)}`,
            to: recipient,
            message,
            provider: sms.getSmsConfig().mode,
            status: `FAILED: ${err.message}`,
            timestamp: new Date().toISOString()
          };
          state.smsLogs.unshift(failRec);
          dispatched.push(failRec);
        }
      }

      if (state.smsLogs.length > 50) state.smsLogs.length = 50;
      store.saveState();
      return sendJson(res, 200, {
        mode: sms.getSmsConfig().mode,
        sentCount: dispatched.length,
        dispatched,
        logs: state.smsLogs
      });
    }

    // POST /api/reset
    if (req.method === 'POST' && pathname === '/api/reset') {
      const reset = store.resetState();
      return sendJson(res, 200, { reset: true, state: reset });
    }

    return sendJson(res, 404, { error: `API endpoint not found: ${req.method} ${pathname}` });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Internal Server Error' });
  }
}

module.exports = { handleApi };
