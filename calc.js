'use strict';

// Australian FY2025-26 State & Territory Transfer Duty (Stamp Duty) + FHOG Engine.
// Supports NSW, VIC, QLD, WA, SA, TAS, ACT, NT.
const AU_STATES = [
  { code: 'NSW', name: 'New South Wales', authority: 'Revenue NSW' },
  { code: 'VIC', name: 'Victoria', authority: 'SRO Victoria' },
  { code: 'QLD', name: 'Queensland', authority: 'Queensland Revenue Office' },
  { code: 'WA', name: 'Western Australia', authority: 'RevenueWA' },
  { code: 'SA', name: 'South Australia', authority: 'RevenueSA' },
  { code: 'TAS', name: 'Tasmania', authority: 'SRO Tasmania' },
  { code: 'ACT', name: 'Australian Capital Territory', authority: 'ACT Revenue Office' },
  { code: 'NT', name: 'Northern Territory', authority: 'Territory Revenue Office' }
];

function roundCents(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function clampValue(raw) {
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(20000000, Math.round(n));
}

function per100(amount) {
  return Math.ceil(Math.max(0, amount) / 100);
}

// --- NSW (FY2025-26 indexed brackets) ---
function nswStandardDuty(v) {
  if (v <= 0) return 0;
  if (v <= 18000) return Math.max(20, roundCents(per100(v) * 1.25));
  if (v <= 38000) return roundCents(225 + per100(v - 18000) * 1.5);
  if (v <= 103000) return roundCents(525 + per100(v - 38000) * 1.75);
  if (v <= 387000) return roundCents(1662 + per100(v - 103000) * 3.5);
  if (v <= 1290000) return roundCents(11602 + per100(v - 387000) * 4.5);
  if (v <= 3870000) return roundCents(52237 + per100(v - 1290000) * 5.5);
  return roundCents(194137 + per100(v - 3870000) * 7.0);
}

function calcNSW(v, buyerType, propertyType) {
  const std = nswStandardDuty(v);
  let duty = std;
  let status = 'standard';
  let fhog = 0;

  if (buyerType === 'fhb' && v > 0) {
    if (propertyType === 'land') {
      if (v <= 350000) {
        duty = 0;
        status = 'exempt';
      } else if (v < 450000) {
        duty = roundCents(nswStandardDuty(450000) * ((v - 350000) / 100000));
        status = 'concession';
      }
    } else {
      if (v <= 800000) {
        duty = 0;
        status = 'exempt';
      } else if (v < 1000000) {
        duty = roundCents(nswStandardDuty(1000000) * ((v - 800000) / 200000));
        status = 'concession';
      }
    }
    if (propertyType === 'new' && v <= 600000) {
      fhog = 10000;
    }
  }
  return { standardDuty: std, duty, fhog, status, foreignRate: 0.09 };
}

// --- VIC (FY2025-26) ---
function vicGeneralDuty(v) {
  if (v <= 0) return 0;
  if (v <= 25000) return roundCents(v * 0.014);
  if (v <= 130000) return roundCents(350 + (v - 25000) * 0.024);
  if (v <= 960000) return roundCents(2870 + (v - 130000) * 0.06);
  if (v <= 2000000) return roundCents(v * 0.055);
  return roundCents(110000 + (v - 2000000) * 0.065);
}

function vicPprDuty(v) {
  if (v <= 0) return 0;
  if (v <= 130000) return vicGeneralDuty(v);
  if (v <= 440000) return roundCents(2870 + (v - 130000) * 0.05);
  if (v <= 550000) return roundCents(18370 + (v - 440000) * 0.06);
  return vicGeneralDuty(v);
}

function calcVIC(v, buyerType, propertyType) {
  const std = vicGeneralDuty(v);
  let duty = std;
  let status = 'standard';
  let fhog = 0;

  if (buyerType === 'ppr' && v > 0 && v <= 550000) {
    duty = vicPprDuty(v);
    if (duty < std) status = 'concession';
  } else if (buyerType === 'fhb' && v > 0) {
    if (v <= 600000) {
      duty = 0;
      status = 'exempt';
    } else if (v <= 750000) {
      duty = roundCents(std * ((v - 600000) / 150000));
      status = 'concession';
    }
    if (propertyType === 'new' && v <= 750000) {
      fhog = 10000;
    }
  }
  return { standardDuty: std, duty, fhog, status, foreignRate: 0.08 };
}

// --- QLD (FY2025-26) ---
function qldGeneralDuty(v) {
  if (v <= 5000) return 0;
  if (v <= 75000) return roundCents(per100(v - 5000) * 1.5);
  if (v <= 540000) return roundCents(1050 + per100(v - 75000) * 3.5);
  if (v <= 1000000) return roundCents(17325 + per100(v - 540000) * 4.5);
  return roundCents(38025 + per100(v - 1000000) * 5.75);
}

function qldHomeConcession(v) {
  if (v <= 0) return 0;
  if (v <= 350000) return roundCents(per100(v) * 1.0);
  if (v <= 540000) return roundCents(3500 + per100(v - 350000) * 3.5);
  if (v <= 1000000) return roundCents(10150 + per100(v - 540000) * 4.5);
  return roundCents(30850 + per100(v - 1000000) * 5.75);
}

function calcQLD(v, buyerType, propertyType) {
  const std = qldGeneralDuty(v);
  let duty = std;
  let status = 'standard';
  let fhog = 0;

  if (buyerType === 'ppr' && v > 0 && propertyType !== 'land') {
    duty = qldHomeConcession(v);
    if (duty < std) status = 'concession';
  } else if (buyerType === 'fhb' && v > 0) {
    if (propertyType === 'new' || propertyType === 'land') {
      // Contracts on/after 1 May 2025: 100% exemption with no price cap.
      duty = 0;
      status = 'exempt';
    } else {
      const homeDuty = qldHomeConcession(v);
      if (v <= 700000) {
        duty = 0;
        status = 'exempt';
      } else if (v < 800000) {
        const step = Math.floor((v - 700000) / 10000);
        const rebate = Math.max(0, 17350 - step * 1735);
        duty = roundCents(Math.max(0, homeDuty - rebate));
        status = 'concession';
      } else {
        duty = homeDuty;
        if (duty < std) status = 'concession';
      }
    }
    if (propertyType === 'new' && v < 750000) {
      fhog = 30000;
    }
  }
  return { standardDuty: std, duty, fhog, status, foreignRate: 0.08 };
}

// --- WA (FY2025-26, updated 7 May 2026 unified thresholds) ---
function waGeneralDuty(v) {
  if (v <= 0) return 0;
  if (v <= 120000) return roundCents(per100(v) * 1.9);
  if (v <= 150000) return roundCents(2280 + per100(v - 120000) * 2.85);
  if (v <= 360000) return roundCents(3135 + per100(v - 150000) * 3.8);
  if (v <= 725000) return roundCents(11115 + per100(v - 360000) * 4.75);
  return roundCents(28453 + per100(v - 725000) * 5.15);
}

function calcWA(v, buyerType, propertyType) {
  const std = waGeneralDuty(v);
  let duty = std;
  let status = 'standard';
  let fhog = 0;

  if (buyerType === 'fhb' && v > 0) {
    if (propertyType === 'land') {
      if (v <= 450000) {
        duty = 0;
        status = 'exempt';
      } else if (v <= 550000) {
        duty = roundCents(Math.min(std, per100(v - 450000) * 20.14));
        status = 'concession';
      }
    } else {
      if (v <= 600000) {
        duty = 0;
        status = 'exempt';
      } else if (v <= 800000) {
        duty = roundCents(Math.min(std, per100(v - 600000) * 16.15));
        status = 'concession';
      }
    }
    if (propertyType === 'new' && v <= 750000) {
      fhog = 10000;
    }
  }
  return { standardDuty: std, duty, fhog, status, foreignRate: 0.07 };
}

// --- SA (FY2025-26) ---
function saGeneralDuty(v) {
  if (v <= 0) return 0;
  if (v <= 12000) return roundCents(per100(v) * 1.0);
  if (v <= 30000) return roundCents(120 + per100(v - 12000) * 2.0);
  if (v <= 50000) return roundCents(480 + per100(v - 30000) * 3.0);
  if (v <= 100000) return roundCents(1080 + per100(v - 50000) * 3.5);
  if (v <= 200000) return roundCents(2830 + per100(v - 100000) * 4.0);
  if (v <= 250000) return roundCents(6830 + per100(v - 200000) * 4.25);
  if (v <= 300000) return roundCents(8955 + per100(v - 250000) * 4.75);
  if (v <= 500000) return roundCents(11330 + per100(v - 300000) * 5.0);
  return roundCents(21330 + per100(v - 500000) * 5.5);
}

function calcSA(v, buyerType, propertyType) {
  const std = saGeneralDuty(v);
  let duty = std;
  let status = 'standard';
  let fhog = 0;

  if (buyerType === 'fhb' && v > 0) {
    if (propertyType === 'new' || propertyType === 'land') {
      duty = 0;
      status = 'exempt';
    }
    if (propertyType === 'new') {
      fhog = 15000;
    }
  }
  return { standardDuty: std, duty, fhog, status, foreignRate: 0.07 };
}

// --- TAS (FY2025-26) ---
function tasGeneralDuty(v) {
  if (v <= 0) return 0;
  if (v <= 3000) return 50;
  if (v <= 25000) return roundCents(50 + per100(v - 3000) * 1.75);
  if (v <= 75000) return roundCents(435 + per100(v - 25000) * 2.25);
  if (v <= 200000) return roundCents(1560 + per100(v - 75000) * 3.5);
  if (v <= 375000) return roundCents(5935 + per100(v - 200000) * 4.0);
  if (v <= 725000) return roundCents(12935 + per100(v - 375000) * 4.25);
  return roundCents(27810 + per100(v - 725000) * 4.5);
}

function calcTAS(v, buyerType, propertyType) {
  const std = tasGeneralDuty(v);
  let duty = std;
  let status = 'standard';
  let fhog = 0;

  if (buyerType === 'fhb' && v > 0) {
    if (propertyType === 'established' && v <= 750000) {
      duty = 0;
      status = 'exempt';
    }
    if (propertyType === 'new') {
      fhog = 30000; // FY2025-26 TAS FHOG (no price cap)
    }
  }
  return { standardDuty: std, duty, fhog, status, foreignRate: 0.08 };
}

// --- ACT (FY2025-26) ---
function actInvestorDuty(v) {
  if (v <= 0) return 0;
  if (v <= 200000) return roundCents(per100(v) * 1.2);
  if (v <= 300000) return roundCents(2400 + per100(v - 200000) * 2.2);
  if (v <= 500000) return roundCents(4600 + per100(v - 300000) * 3.4);
  if (v <= 750000) return roundCents(11400 + per100(v - 500000) * 4.32);
  if (v <= 1000000) return roundCents(22200 + per100(v - 750000) * 5.9);
  if (v <= 1455000) return roundCents(36950 + per100(v - 1000000) * 6.4);
  return roundCents(per100(v) * 4.54);
}

function actPprDuty(v) {
  if (v <= 0) return 0;
  if (v <= 260000) return roundCents(per100(v) * 0.28);
  if (v <= 300000) return roundCents(728 + per100(v - 260000) * 2.2);
  if (v <= 500000) return roundCents(1608 + per100(v - 300000) * 3.4);
  if (v <= 750000) return roundCents(8408 + per100(v - 500000) * 4.32);
  if (v <= 1000000) return roundCents(19208 + per100(v - 750000) * 5.9);
  if (v <= 1455000) return roundCents(33958 + per100(v - 1000000) * 6.4);
  return roundCents(per100(v) * 4.54);
}

function calcACT(v, buyerType) {
  const std = actInvestorDuty(v);
  const ppr = actPprDuty(v);
  let duty = std;
  let status = 'standard';

  if (buyerType === 'ppr' && v > 0) {
    duty = ppr;
    if (duty < std) status = 'concession';
  } else if (buyerType === 'fhb' && v > 0) {
    if (v <= 1000000) {
      duty = 0;
      status = 'exempt';
    } else if (v <= 1455000) {
      duty = roundCents(Math.max(0, ppr - 33958));
      status = 'concession';
    } else {
      duty = roundCents(Math.max(0, ppr - 33958));
      status = 'concession';
    }
  }
  return { standardDuty: std, duty, fhog: 0, status, foreignRate: 0 };
}

// --- NT (FY2025-26) ---
function ntGeneralDuty(v) {
  if (v <= 0) return 0;
  if (v <= 525000) {
    const k = v / 1000;
    return roundCents(0.06571441 * k * k + 15 * k);
  }
  if (v <= 3000000) return roundCents(v * 0.0495);
  if (v <= 5000000) return roundCents(v * 0.0575);
  return roundCents(v * 0.0595);
}

function calcNT(v, buyerType, propertyType) {
  const std = ntGeneralDuty(v);
  let fhog = 0;
  if (buyerType === 'fhb' && propertyType === 'new' && v > 0) {
    fhog = 50000; // HomeGrown Territory Grant (no price cap)
  }
  return { standardDuty: std, duty: std, fhog, status: 'standard', foreignRate: 0 };
}

const STATE_HANDLERS = {
  NSW: calcNSW,
  VIC: calcVIC,
  QLD: calcQLD,
  WA: calcWA,
  SA: calcSA,
  TAS: calcTAS,
  ACT: calcACT,
  NT: calcNT
};

function calculateState(options) {
  const state = STATE_HANDLERS[options?.state] ? options.state : 'NSW';
  const value = clampValue(options?.value ?? 700000);
  const buyerType = ['fhb', 'ppr', 'investor'].includes(options?.buyerType) ? options.buyerType : 'fhb';
  const propertyType = ['established', 'new', 'land'].includes(options?.propertyType) ? options.propertyType : 'established';
  const foreignBuyer = Boolean(options?.foreignBuyer);

  const raw = STATE_HANDLERS[state](value, buyerType, propertyType);
  const foreignSurcharge = foreignBuyer && value > 0 ? roundCents(value * raw.foreignRate) : 0;
  // Foreign purchasers generally do not receive domestic FHB exemptions/FHOG; show surcharge explicitly while keeping base calculation transparent.
  const baseDuty = foreignBuyer ? raw.standardDuty : raw.duty;
  const effectiveFhog = foreignBuyer ? 0 : raw.fhog;
  const totalDuty = roundCents(baseDuty + foreignSurcharge);
  const fhbSaving = roundCents(Math.max(0, raw.standardDuty - baseDuty));
  const netCost = roundCents(totalDuty - effectiveFhog);
  const effectiveRatePct = value > 0 ? roundCents((totalDuty / value) * 100) : 0;
  const status = foreignBuyer && value > 0 ? 'foreign' : raw.status;

  return {
    state,
    value,
    buyerType,
    propertyType,
    foreignBuyer,
    standardDuty: raw.standardDuty,
    baseDuty,
    foreignSurcharge,
    foreignRate: raw.foreignRate,
    totalDuty,
    fhbSaving,
    fhog: effectiveFhog,
    netCost,
    effectiveRatePct,
    status
  };
}

function compareAllStates(options) {
  const rows = AU_STATES.map(s => ({
    ...s,
    ...calculateState({ ...options, state: s.code })
  }));
  const sorted = [...rows].sort((a, b) => a.netCost - b.netCost || a.totalDuty - b.totalDuty);
  const bestCode = sorted[0]?.code || 'NSW';
  return { rows, bestCode };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    AU_STATES,
    clampValue,
    calculateState,
    compareAllStates,
    nswStandardDuty,
    vicGeneralDuty,
    qldGeneralDuty,
    waGeneralDuty,
    saGeneralDuty,
    tasGeneralDuty,
    actPprDuty,
    actInvestorDuty,
    ntGeneralDuty
  };
}
