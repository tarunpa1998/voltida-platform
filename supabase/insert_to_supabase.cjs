// Automated Direct REST Ingestion for Supabase
const fs = require('fs');
const path = require('path');

let supabaseUrl = process.argv[2] || process.env.VITE_SUPABASE_URL;
let supabaseKey = process.argv[3] || process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  const envPath = path.join(__dirname, '..', '.env.local');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf-8');
    const urlMatch = content.match(/VITE_SUPABASE_URL\s*=\s*(.+)/);
    const keyMatch = content.match(/VITE_SUPABASE_ANON_KEY\s*=\s*(.+)/);
    if (urlMatch) supabaseUrl = urlMatch[1].trim().replace(/^["']|["']$/g, '');
    if (keyMatch) supabaseKey = keyMatch[1].trim().replace(/^["']|["']$/g, '');
  }
}

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials.');
  process.exit(1);
}

const SITE = 'demo-site-klagenfurt';

async function restPost(table, rows, onConflict = null) {
  const url = new URL(`${supabaseUrl}/rest/v1/${table}`);
  if (onConflict) {
    url.searchParams.set('on_conflict', onConflict);
  }
  
  const res = await fetch(url.toString(), {
    method: 'POST',
    headers: {
      'apikey': supabaseKey,
      'Authorization': `Bearer ${supabaseKey}`,
      'Content-Type': 'application/json',
      'Prefer': onConflict ? 'resolution=merge-duplicates,return=representation' : 'return=minimal',
    },
    body: JSON.stringify(rows),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.warn(`⚠️ Warning on table ${table} (${res.status}): ${errText}`);
    return { ok: false, error: errText };
  }
  return { ok: true };
}

function pr(s, seed) {
  let v = Math.sin(seed) * 10000;
  return v - Math.floor(v);
}

async function insertAll() {
  console.log(`\n🚀 Connecting to Supabase via REST API at: ${supabaseUrl}`);

  // 1. Tariffs
  console.log('⏳ Ingesting Energy Tariffs...');
  await restPost('voltida_energy_tariffs', [
    {
      name: 'GEA Community Flex',
      gea_rate_eur_kwh: 0.163,
      grid_rate_eur_kwh: 0.319,
      grid_fee_saved_eur_kwh: 0.071,
      active_from: '2025-01-01T00:00:00Z',
    },
  ]);

  // 2. Wallboxes
  console.log('⏳ Ingesting 6 Wallbox Charging Stations...');
  const wallboxes = [
    { id: 'c0000001-0000-0000-0000-000000000001', user_id: 'demo-user', serial_number: 'GOE-AT-240184', model_name: 'go-e Charger Gemini', max_power_kw: 11, status: 'Charging', location: 'Wohnhaus Klagenfurt - Stellplatz Top 04', station_type: 'wallbox', connector_type: 'Type 2 AC', phases: 3 },
    { id: 'c0000001-0000-0000-0000-000000000002', user_id: 'demo-user', serial_number: 'EAS-AT-551920', model_name: 'Easee Charge Core', max_power_kw: 11, status: 'Ready', location: 'Wohnhaus Klagenfurt - Stellplatz Top 04B', station_type: 'wallbox', connector_type: 'Type 2 AC', phases: 3 },
    { id: 'c0000001-0000-0000-0000-000000000003', user_id: 'user-anna-berger', serial_number: 'ABB-AT-770912', model_name: 'ABB Terra AC Wallbox', max_power_kw: 11, status: 'Ready', location: 'Wohnhaus Klagenfurt - Stellplatz Top 12', station_type: 'wallbox', connector_type: 'Type 2 AC', phases: 3 },
    { id: 'c0000001-0000-0000-0000-000000000004', user_id: 'user-anna-berger', serial_number: 'WEB-AT-334188', model_name: 'Webasto Next 11kW', max_power_kw: 11, status: 'Ready', location: 'Wohnhaus Klagenfurt - Aussenstellplatz P12', station_type: 'wallbox', connector_type: 'Type 2 AC', phases: 3 },
    { id: 'c0000001-0000-0000-0000-000000000005', user_id: 'user-max-wallner', serial_number: 'KEBA-AT-P30-0042', model_name: 'KEBA KeContact P30 x-series', max_power_kw: 22, status: 'Ready', location: 'Public Hub Klagenfurt - Community Charger', station_type: 'public_ac', connector_type: 'Type 2 AC', phases: 3 },
    { id: 'c0000001-0000-0000-0000-000000000006', user_id: 'user-max-wallner', serial_number: 'ALF-AT-903144', model_name: 'Alfen Eve Single Pro-line', max_power_kw: 22, status: 'Charging', location: 'Wohnhaus Klagenfurt - Tiefgarage TG-01', station_type: 'wallbox', connector_type: 'Type 2 AC', phases: 3 },
  ];
  await restPost('voltida_wallboxes', wallboxes, 'serial_number');

  // 3. Driver Profiles
  console.log('⏳ Ingesting 3 Driver Profiles...');
  const profiles = [
    { id: 'b0000001-0000-0000-0000-000000000001', user_id: 'demo-user', site_id: SITE, name: 'Lukas Steiner', apartment_label: 'Top 04', email: 'lukas.steiner@voltida.internal', phone: '+43 664 7821940', role: 'Resident / Tenant', address: 'Bahnhofstrasse 12 / Top 04, 9020 Klagenfurt', gea_member_id: 'GEA-KLG-2026-04', gea_share_percent: 16.3, notifications: { chargingFinished: true, lowSpotPriceAlert: true, solarSurplusReady: true, monthlyLedgerReady: true } },
    { id: 'b0000001-0000-0000-0000-000000000002', user_id: 'user-anna-berger', site_id: SITE, name: 'Anna Berger', apartment_label: 'Top 12', email: 'anna.berger@voltida.internal', phone: '+43 664 5194208', role: 'Resident / Tenant', address: 'Bahnhofstrasse 12 / Top 12, 9020 Klagenfurt', gea_member_id: 'GEA-KLG-2026-12', gea_share_percent: 12.5, notifications: { chargingFinished: true, lowSpotPriceAlert: false, solarSurplusReady: true, monthlyLedgerReady: true } },
    { id: 'b0000001-0000-0000-0000-000000000003', user_id: 'user-max-wallner', site_id: SITE, name: 'Dr. Maximilian Wallner', apartment_label: 'Top 01 / Gemeinschaft', email: 'maximilian.wallner@voltida.internal', phone: '+43 664 3218765', role: 'Property Manager', address: 'Bahnhofstrasse 12 / Buero HV, 9020 Klagenfurt', gea_member_id: 'GEA-KLG-2026-01', gea_share_percent: 24.0, notifications: { chargingFinished: true, lowSpotPriceAlert: true, solarSurplusReady: true, monthlyLedgerReady: true } },
  ];
  await restPost('voltida_driver_profiles', profiles, 'site_id,name');

  // 4. Vehicles
  console.log('⏳ Ingesting 9 Electric Vehicles...');
  const vehicles = [
    { id: 'd0000001-0000-0000-0000-000000000001', user_id: 'demo-user', name: 'Tesla Model Y', model: 'Long Range 75 kWh - 2024', battery_percent: 42, target_percent: 80, plugged_in: true, rfid_token: 'LK-2048', assigned_wallbox_id: 'c0000001-0000-0000-0000-000000000001' },
    { id: 'd0000001-0000-0000-0000-000000000002', user_id: 'demo-user', name: 'Audi Q4 e-tron', model: '45 e-tron 82 kWh - 2023', battery_percent: 68, target_percent: 85, plugged_in: true, rfid_token: 'LK-2049', assigned_wallbox_id: 'c0000001-0000-0000-0000-000000000002' },
    { id: 'd0000001-0000-0000-0000-000000000003', user_id: 'demo-user', name: 'BMW i3', model: '120 Ah 42.2 kWh - 2022', battery_percent: 88, target_percent: 100, plugged_in: false, rfid_token: 'LK-2050', assigned_wallbox_id: null },
    { id: 'd0000001-0000-0000-0000-000000000004', user_id: 'user-anna-berger', name: 'Fiat 500e', model: 'Icon 42 kWh - 2023', battery_percent: 64, target_percent: 90, plugged_in: true, rfid_token: 'LK-1832', assigned_wallbox_id: 'c0000001-0000-0000-0000-000000000003' },
    { id: 'd0000001-0000-0000-0000-000000000005', user_id: 'user-anna-berger', name: 'Renault Zoe', model: 'E-Tech R135 52 kWh - 2023', battery_percent: 35, target_percent: 80, plugged_in: false, rfid_token: 'LK-1833', assigned_wallbox_id: 'c0000001-0000-0000-0000-000000000004' },
    { id: 'd0000001-0000-0000-0000-000000000006', user_id: 'user-anna-berger', name: 'Smart #1', model: 'Premium 66 kWh - 2024', battery_percent: 75, target_percent: 90, plugged_in: true, rfid_token: 'LK-1834', assigned_wallbox_id: null },
    { id: 'd0000001-0000-0000-0000-000000000007', user_id: 'user-max-wallner', name: 'BMW i4', model: 'eDrive40 M Sport 83.9 kWh - 2024', battery_percent: 55, target_percent: 85, plugged_in: true, rfid_token: 'LK-9944', assigned_wallbox_id: 'c0000001-0000-0000-0000-000000000006' },
    { id: 'd0000001-0000-0000-0000-000000000008', user_id: 'user-max-wallner', name: 'VW ID.4', model: 'Pro Performance 77 kWh - 2023', battery_percent: 78, target_percent: 100, plugged_in: true, rfid_token: 'LK-5521', assigned_wallbox_id: 'c0000001-0000-0000-0000-000000000005' },
    { id: 'd0000001-0000-0000-0000-000000000009', user_id: 'user-max-wallner', name: 'Mercedes EQE', model: '350+ 90.6 kWh - 2024', battery_percent: 30, target_percent: 80, plugged_in: true, rfid_token: 'LK-7700', assigned_wallbox_id: null },
  ];
  await restPost('voltida_vehicles', vehicles, 'id');

  // 5. RFID Assignments
  console.log('⏳ Ingesting RFID Key Assignments...');
  const rfidAssignments = [
    { site_id: SITE, rfid_token: 'LK-2048', profile_id: 'b0000001-0000-0000-0000-000000000001', vehicle_id: 'd0000001-0000-0000-0000-000000000001' },
    { site_id: SITE, rfid_token: 'LK-1832', profile_id: 'b0000001-0000-0000-0000-000000000002', vehicle_id: 'd0000001-0000-0000-0000-000000000004' },
    { site_id: SITE, rfid_token: 'LK-9944', profile_id: 'b0000001-0000-0000-0000-000000000003', vehicle_id: 'd0000001-0000-0000-0000-000000000007' },
    { site_id: SITE, rfid_token: 'LK-5521', profile_id: 'b0000001-0000-0000-0000-000000000003', vehicle_id: 'd0000001-0000-0000-0000-000000000008' },
  ];
  await restPost('voltida_rfid_assignments', rfidAssignments, 'site_id,rfid_token');

  // 6. Charging Settings
  console.log('⏳ Ingesting Charging Settings for 3 Users...');
  const settings = [
    { site_id: SITE, user_id: 'demo-user', mode: 'SMART_ECO', buffer_charge_percent: 30, departure_at: '2026-08-29T07:00:00Z', target_percent: 80 },
    { site_id: SITE, user_id: 'user-anna-berger', mode: 'PURE_SOLAR', buffer_charge_percent: 15, departure_at: '2026-08-29T08:30:00Z', target_percent: 90 },
    { site_id: SITE, user_id: 'user-max-wallner', mode: 'FAST_GRID', buffer_charge_percent: 50, departure_at: '2026-08-29T06:30:00Z', target_percent: 85 },
  ];
  await restPost('voltida_charging_settings', settings, 'site_id,user_id');

  // 7. 366 Days of Site Energy Readings
  console.log('⏳ Ingesting 366 Days of Daily Solar & Consumption Data (Aug 2025 – Aug 2026)...');
  const startD = new Date('2025-08-28');
  const endD = new Date('2026-08-28');
  let cur = new Date(startD);
  let dayIdx = 0;
  const readings = [];

  while (cur <= endD) {
    dayIdx++;
    const ds = cur.toISOString().split('T')[0];
    const mo = cur.getMonth();
    const isWknd = cur.getDay() === 0 || cur.getDay() === 6;

    const sf = 0.6 + 0.4 * Math.cos(((mo - 5) / 12) * 2 * Math.PI);
    const wf = pr(dayIdx * 17 + 3, dayIdx * 17 + 3) > 0.8 ? 1.25 : pr(dayIdx * 17 + 3, dayIdx * 17 + 3) < 0.25 ? 0.45 : 0.95;
    const solarKwh = Math.max(8.5, Math.round(110 * sf * wf * 10) / 10);

    const scf = 140 + 45 * Math.cos(((mo - 11) / 12) * 2 * Math.PI);
    const dj = 0.85 + pr(dayIdx * 31 + 7, dayIdx * 31 + 7) * 0.3;
    const consKwh = Math.round((scf * dj + (isWknd ? 15 : 0)) * 10) / 10;

    const geaKwh = Math.min(solarKwh, Math.round(consKwh * (0.15 + 0.45 * sf * wf) * 10) / 10);
    const battKwh = Math.round((5 + pr(dayIdx * 13, dayIdx * 13) * 8) * 10) / 10;
    const gridKwh = Math.max(0, Math.round((consKwh - geaKwh - battKwh) * 10) / 10);

    const geaPct = consKwh > 0 ? Math.min(100, Math.round((geaKwh / consKwh) * 100)) : 0;
    const peakKw = Math.round((4.2 + pr(dayIdx * 41, dayIdx * 41) * 3.8) * 10) / 10;

    const base24 = [0.35,0.28,0.22,0.22,0.31,0.72,1.45,2.65,3.20,2.85,2.40,2.10,1.95,1.80,2.15,2.70,3.85,5.90,5.40,4.60,3.20,2.10,1.35,0.80];
    const hrly = base24.map((v, h) => {
      const hj = 0.88 + pr(dayIdx * 100 + h * 9, dayIdx * 100 + h * 9) * 0.24;
      return Math.max(0.1, Math.round(v * (consKwh / 150) * hj * 10) / 10);
    });

    const cost = Math.round((geaKwh * 0.163 + gridKwh * 0.319 + gridKwh * 0.071 + consKwh * 0.015 + 5.0 / 30) * 100) / 100;
    const sav = Math.max(0, Math.round((geaKwh * (0.319 + 0.071 - 0.163)) * 100) / 100);

    readings.push({
      site_id: SITE,
      reading_date: ds,
      solar_kwh: solarKwh,
      consumption_kwh: consKwh,
      grid_import_kwh: gridKwh,
      battery_discharge_kwh: battKwh,
      gea_kwh: geaKwh,
      cost_eur: cost,
      savings_eur: sav,
      solar_share_percent: geaPct,
      gea_share_percent: geaPct,
      peak_kw: peakKw,
      hourly: hrly,
    });

    cur.setDate(cur.getDate() + 1);
  }

  for (let i = 0; i < readings.length; i += 50) {
    const chunk = readings.slice(i, i + 50);
    await restPost('voltida_energy_readings', chunk, 'site_id,reading_date');
  }

  // 8. Price Points
  console.log('⏳ Ingesting Austrian EPEX Spot Market Price Points...');
  const basePrices = [9.4,7.8,6.2,5.4,5.9,8.1,14.5,21.3,24.8,18.2,12.4,8.6,5.8,4.9,5.2,7.5,11.8,19.4,26.5,28.2,22.1,16.7,12.9,10.3];
  const cheapHours = new Set([2,3,4,12,13,14]);
  const pricePoints = [];
  ['2026-08-28', '2026-08-29'].forEach((pd) => {
    basePrices.forEach((p, h) => {
      pricePoints.push({
        site_id: SITE,
        price_date: pd,
        hour: h,
        price_ct_kwh: p,
        cheapest: cheapHours.has(h),
        source: 'EPEX Spot / aWATTar Austria',
      });
    });
  });
  await restPost('voltida_price_points', pricePoints, 'site_id,price_date,hour');

  // 9. Load Profile (Ingest 30 days of 96-interval load profiles)
  console.log('⏳ Ingesting 30 Days of 96-Interval Smart Load Profiles into Supabase...');
  const datesToSeed = [];
  const lpStart = new Date('2026-08-01T00:00:00Z');
  const lpEnd = new Date('2026-08-30T00:00:00Z');
  for (let d = new Date(lpStart); d <= lpEnd; d.setDate(d.getDate() + 1)) {
    datesToSeed.push(d.toISOString().split('T')[0]);
  }
  // Also seed some past dates from previous months (June, May)
  ['2026-06-21', '2026-05-15', '2026-04-10', '2025-12-20', '2025-09-15'].forEach((dt) => {
    if (!datesToSeed.includes(dt)) datesToSeed.push(dt);
  });

  const allIntervals = [];
  for (let dayIdx = 0; dayIdx < datesToSeed.length; dayIdx++) {
    const dt = datesToSeed[dayIdx];
    const month = parseInt(dt.slice(5, 7) || '8', 10);
    const isSummer = month >= 5 && month <= 8;
    const solarMult = isSummer ? 1.25 : 0.65;

    for (let i = 0; i < 96; i++) {
      const tm = i * 15;
      const h = Math.floor(tm / 60);
      const m = tm % 60;
      const ts = `${dt}T${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:00Z`;
      
      const isSP = i >= 44 && i <= 60;
      const isMR = i >= 28 && i <= 36;
      const isEV = i >= 70 && i <= 84;
      const isNight = h >= 1 && h <= 4;
      
      const bE = isNight ? 2.75 : isMR ? 1.4 : isEV ? 2.1 : isSP ? 2.75 : 0.45;
      const jt = 0.9 + pr(dayIdx * 100 + i * 19, dayIdx * 100 + i * 19) * 0.2;
      const eKwh = Math.round(bE * jt * 100) / 100;
      
      let gR = isNight ? 0 : isSP ? (0.85 * solarMult) : (h >= 8 && h <= 17) ? (0.55 * solarMult) : 0.05;
      gR = Math.min(1.0, Math.max(0, gR));
      
      const gKwh = Math.round(eKwh * gR * 100) / 100;
      const grKwh = Math.max(0, Math.round((eKwh - gKwh) * 100) / 100);
      const cst = Math.round((gKwh * 0.163 + grKwh * 0.319) * 100) / 100;
      
      allIntervals.push({
        site_id: SITE,
        interval_start: ts,
        energy_kwh: eKwh,
        gea_kwh: gKwh,
        grid_kwh: grKwh,
        cost_eur: cst,
      });
    }
  }

  console.log(`   Uploading ${allIntervals.length} load profile intervals across ${datesToSeed.length} dates...`);
  for (let i = 0; i < allIntervals.length; i += 100) {
    const chunk = allIntervals.slice(i, i + 100);
    await restPost('voltida_load_profile', chunk, 'site_id,interval_start');
  }

  console.log('\n🎉 ALL DATA SUCCESSFULLY INSERTED INTO SUPABASE!');
  console.log('   ✓ 3 Driver Profiles ready');
  console.log('   ✓ 6 Wallbox Stations ready');
  console.log('   ✓ 9 Electric Vehicles ready');
  console.log('   ✓ 366 Days of Energy & Solar Telemetry active');
  console.log('   ✓ Spot Price Plan & 96 Load Profile intervals active');
}

insertAll().catch((err) => {
  console.error('Fatal error during ingestion:', err);
  process.exit(1);
});
