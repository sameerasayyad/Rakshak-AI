/**
 * RAKSHAK AI - Predictive Risk Assessment & Chart Telemetry Engine
 */
window.RakshakAI = (() => {
  let telemetryChart = null;
  let radarChart = null;
  let syncTimer = null;

  function init() {
    initCharts();
    updateRiskAssessment();
  }

  function computeRiskMetrics(rainfall, wind, river, seismic) {
    // Weighted multi-hazard index calibrated to baseline (68.4, 145, 5.9, 0.0 -> 95)
    const rainFactor = Math.min(rainfall / 110, 1.25) * 35;
    const windFactor = Math.min(wind / 160, 1.35) * 42;
    const riverFactor = Math.min(river / 7.5, 1.25) * 45;
    const seismicFactor = seismic > 0 ? Math.min(seismic / 7.5, 1.3) * 48 : 0;

    const rawScore = Math.round(rainFactor + windFactor + riverFactor + seismicFactor);
    const riskScore = Math.max(5, Math.min(100, rawScore));

    // Calibrated impact projections
    const damageCr = Math.round(riskScore * 8.5 + seismic * 42);
    const gridRiskPct = Math.min(100, Math.round(riskScore * 1.055));
    const casualtiesEst = Math.round(Math.pow(riskScore / 10, 2.38) * 6.5 + seismic * 85);

    return { riskScore, damageCr, gridRiskPct, casualtiesEst };
  }

  function updateRiskAssessment() {
    const rainfallSlider = document.getElementById('slider-rainfall');
    const windSlider = document.getElementById('slider-wind');
    const riverSlider = document.getElementById('slider-river');
    const seismicSlider = document.getElementById('slider-seismic');

    if (!rainfallSlider || !windSlider || !riverSlider || !seismicSlider) return;

    const rainfall = parseFloat(rainfallSlider.value);
    const wind = parseFloat(windSlider.value);
    const river = parseFloat(riverSlider.value);
    const seismic = parseFloat(seismicSlider.value);

    // Update slider readouts
    document.getElementById('val-rainfall').textContent = `${rainfall.toFixed(1)} mm/h`;
    document.getElementById('val-wind').textContent = `${Math.round(wind)} km/h`;
    document.getElementById('val-river').textContent = `${river.toFixed(1)} m`;
    document.getElementById('val-seismic').textContent = `${seismic.toFixed(1)} Richter`;

    const { riskScore, damageCr, gridRiskPct, casualtiesEst } = computeRiskMetrics(
      rainfall,
      wind,
      river,
      seismic
    );

    // Save to central store
    const telemetry = window.RakshakData.telemetry;
    telemetry.rainfall = rainfall;
    telemetry.wind = wind;
    telemetry.river = river;
    telemetry.seismic = seismic;
    telemetry.riskScore = riskScore;

    // Update latest telemetry point
    telemetry.rainfallHistory[telemetry.rainfallHistory.length - 1] = rainfall;
    telemetry.windHistory[telemetry.windHistory.length - 1] = wind;
    telemetry.riverHistory[telemetry.riverHistory.length - 1] = river;

    // Update risk meter & dashboard index
    const scoreEl = document.getElementById('ai-risk-score');
    const threatTextEl = document.getElementById('ai-threat-level-text');
    const metricRiskEl = document.getElementById('metric-risk-index');
    const navBadge = document.querySelector('.threat-level-badge');
    const navBadgeText = navBadge ? navBadge.querySelector('span') : null;

    if (scoreEl) scoreEl.textContent = `${riskScore} / 100`;
    if (metricRiskEl) metricRiskEl.textContent = `${riskScore} / 100`;

    let levelLabel = 'MODERATE ADVISORY';
    let badgeLabel = 'ADVISORY • MONITOR';
    let scoreClass = 'low';
    let badgeClass = 'safe';
    let textColor = 'var(--color-safe)';

    if (riskScore >= 75) {
      levelLabel = 'CRITICAL EMERGENCY';
      badgeLabel = 'RED ALERT • CRITICAL';
      scoreClass = 'high';
      badgeClass = '';
      textColor = 'var(--color-critical)';
    } else if (riskScore >= 45) {
      levelLabel = 'ELEVATED SEVERE WATCH';
      badgeLabel = 'ORANGE ALERT • HIGH';
      scoreClass = 'medium';
      badgeClass = 'warning';
      textColor = 'var(--color-warning)';
    }

    if (scoreEl) {
      scoreEl.classList.remove('high', 'medium', 'low');
      scoreEl.classList.add(scoreClass);
    }

    if (threatTextEl) {
      threatTextEl.textContent = levelLabel;
      threatTextEl.style.color = textColor;
    }

    if (navBadge && navBadgeText) {
      navBadge.classList.remove('warning', 'safe');
      if (badgeClass) navBadge.classList.add(badgeClass);
      navBadgeText.textContent = badgeLabel;
    }

    // Impact estimates
    const dmgEl = document.getElementById('ai-pred-damage');
    const pwrEl = document.getElementById('ai-pred-power');
    const casEl = document.getElementById('ai-pred-casualties');

    if (dmgEl) dmgEl.textContent = `₹${damageCr.toLocaleString('en-IN')} Cr`;
    if (pwrEl) {
      pwrEl.textContent = `${gridRiskPct}% Vulnerable`;
      pwrEl.style.color = gridRiskPct >= 75 ? 'var(--color-critical)' : 'var(--color-warning)';
    }
    if (casEl) casEl.textContent = `~${casualtiesEst.toLocaleString('en-IN')} persons`;

    updateCharts(rainfall, wind, river, seismic, riskScore);
    if (window.RakshakMap) window.RakshakMap.renderMarkers();

    if (window.RakshakAPI) {
      clearTimeout(syncTimer);
      syncTimer = setTimeout(() => {
        window.RakshakAPI.request('POST', '/api/telemetry', { rainfall, wind, river, seismic });
      }, 250);
    }
  }

  function initCharts() {
    if (typeof Chart === 'undefined') return;

    Chart.defaults.color = '#94a3b8';
    Chart.defaults.font.family = "'Inter', sans-serif";

    const tCtx = document.getElementById('telemetryChart');
    if (tCtx) {
      const tData = window.RakshakData.telemetry;
      telemetryChart = new Chart(tCtx, {
        type: 'line',
        data: {
          labels: tData.historyLabels,
          datasets: [
            {
              label: 'Rainfall (mm/h)',
              data: [...tData.rainfallHistory],
              borderColor: '#38bdf8',
              backgroundColor: 'rgba(56, 189, 248, 0.16)',
              fill: true,
              tension: 0.35,
              borderWidth: 2.5
            },
            {
              label: 'Wind Speed (km/h)',
              data: [...tData.windHistory],
              borderColor: '#ef4444',
              backgroundColor: 'rgba(239, 68, 68, 0.08)',
              fill: true,
              tension: 0.35,
              borderWidth: 2.5
            },
            {
              label: 'River Surge (m x10)',
              data: tData.riverHistory.map((v) => +(v * 10).toFixed(1)),
              borderColor: '#f59e0b',
              backgroundColor: 'rgba(245, 158, 11, 0.08)',
              fill: false,
              tension: 0.35,
              borderWidth: 2
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'top',
              labels: { color: '#cbd5e1', usePointStyle: true }
            }
          },
          scales: {
            x: {
              grid: { color: 'rgba(148, 163, 184, 0.08)' }
            },
            y: {
              beginAtZero: true,
              grid: { color: 'rgba(148, 163, 184, 0.08)' }
            }
          }
        }
      });
    }

    const rCtx = document.getElementById('radarChart');
    if (rCtx) {
      radarChart = new Chart(rCtx, {
        type: 'radar',
        data: {
          labels: [
            'Flood Exposure',
            'Wind Shear Stress',
            'Grid Fragility',
            'MSME Cluster Risk',
            'Evacuation Load',
            'NDRF Readiness'
          ],
          datasets: [
            {
              label: 'Current Threat Profile',
              data: [88, 92, 95, 84, 79, 76],
              borderColor: '#ef4444',
              backgroundColor: 'rgba(239, 68, 68, 0.22)',
              pointBackgroundColor: '#ef4444',
              borderWidth: 2
            },
            {
              label: 'Response Capacity',
              data: [72, 68, 64, 74, 82, 91],
              borderColor: '#38bdf8',
              backgroundColor: 'rgba(56, 189, 248, 0.16)',
              pointBackgroundColor: '#38bdf8',
              borderWidth: 2
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'top',
              labels: { color: '#cbd5e1' }
            }
          },
          scales: {
            r: {
              min: 0,
              max: 100,
              ticks: { display: false },
              grid: { color: 'rgba(148, 163, 184, 0.15)' },
              angleLines: { color: 'rgba(148, 163, 184, 0.15)' },
              pointLabels: { color: '#cbd5e1', font: { size: 11, weight: '600' } }
            }
          }
        }
      });
    }
  }

  function updateCharts(rainfall, wind, river, seismic, riskScore) {
    if (telemetryChart) {
      const tData = window.RakshakData.telemetry;
      telemetryChart.data.datasets[0].data = [...tData.rainfallHistory];
      telemetryChart.data.datasets[1].data = [...tData.windHistory];
      telemetryChart.data.datasets[2].data = tData.riverHistory.map((v) => +(v * 10).toFixed(1));
      telemetryChart.update('none');
    }

    if (radarChart) {
      const floodExp = Math.min(100, Math.round((rainfall / 120) * 55 + (river / 8) * 45));
      const windStress = Math.min(100, Math.round((wind / 180) * 90 + seismic * 4));
      const gridFrag = Math.min(100, Math.round(riskScore * 0.98));
      const msmeRisk = Math.min(100, Math.round(riskScore * 0.88 + seismic * 5));
      const evacLoad = Math.min(100, Math.round(riskScore * 0.84));
      const readiness = Math.max(40, Math.min(96, 88 - Math.round(riskScore * 0.12)));

      radarChart.data.datasets[0].data = [floodExp, windStress, gridFrag, msmeRisk, evacLoad, readiness];
      radarChart.update('none');
    }
  }

  return {
    init,
    updateRiskAssessment
  };
})();
