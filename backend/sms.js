/**
 * RAKSHAK AI - SMS Gateway Service
 * Uses Twilio REST API when TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_FROM_NUMBER are set.
 * Falls back to a local Sandbox SMS Gateway so demos and local testing work without credentials.
 */

function getSmsConfig() {
  const accountSid = process.env.TWILIO_ACCOUNT_SID || '';
  const authToken = process.env.TWILIO_AUTH_TOKEN || '';
  const fromNumber = process.env.TWILIO_FROM_NUMBER || '';
  const isLive = Boolean(accountSid && authToken && fromNumber);

  return {
    isLive,
    mode: isLive ? 'TWILIO_LIVE' : 'SANDBOX_GATEWAY',
    accountSid,
    authToken,
    fromNumber
  };
}

function normalizePhone(raw) {
  const cleaned = String(raw || '').replace(/[^\d+]/g, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('+')) return cleaned;
  if (cleaned.length === 10) return `+91${cleaned}`;
  return `+${cleaned}`;
}

async function sendSingleSms(toRaw, message) {
  const to = normalizePhone(toRaw);
  const bodyText = String(message || '').trim();
  if (!to || !bodyText) {
    throw new Error('Valid recipient phone number and message text are required.');
  }

  const cfg = getSmsConfig();
  const baseRecord = {
    id: `SMS-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`,
    to,
    message: bodyText,
    timestamp: new Date().toISOString(),
    provider: cfg.mode
  };

  if (!cfg.isLive) {
    return {
      ...baseRecord,
      status: 'DELIVERED (SANDBOX)'
    };
  }

  const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(cfg.accountSid)}/Messages.json`;
  const auth = Buffer.from(`${cfg.accountSid}:${cfg.authToken}`).toString('base64');
  const form = new URLSearchParams({
    To: to,
    From: cfg.fromNumber,
    Body: bodyText
  });

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: form.toString()
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || `Twilio error (${res.status})`);
  }

  return {
    ...baseRecord,
    sid: data.sid,
    status: String(data.status || 'SENT').toUpperCase()
  };
}

module.exports = {
  getSmsConfig,
  normalizePhone,
  sendSingleSms
};
