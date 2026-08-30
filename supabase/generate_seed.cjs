// Generate seed.sql for Voltida Supabase
const fs = require('fs');
const path = require('path');

const SITE = 'demo-site-klagenfurt';
const sql = [];

function pr(s, seed) {
  let v = Math.sin(seed) * 10000;
  return v - Math.floor(v);
}

sql.push(`-- ==========================================================================`);
sql.push(`-- VOLTIDA SUPABASE SEED DATA (3 Users · 1 Year · Aug 2025 – Aug 2026)`);
sql.push(`-- Generated: ${new Date().toISOString()}`);
sql.push(`-- Run this AFTER schema.sql in the Supabase SQL Editor`);
sql.push(`-- ==========================================================================`);
sql.push(``);

// Schema fixes
sql.push(`-- 0. Schema Fixes`);
sql.push(`alter table if exists voltida_vehicles add column if not exists assigned_wallbox_id uuid;`);
sql.push(`alter table if exists voltida_driver_profiles add column if not exists user_id text;`);
sql.push(``);

// Delete existing seed data to allow re-run
sql.push(`-- 0b. Clean existing demo data for idempotent re-runs`);
sql.push(`delete from voltida_charger_telemetry where wallbox_id in (select id from voltida_wallboxes where user_id in ('demo-user','user-anna-berger','user-max-wallner'));`);
sql.push(`delete from voltida_charging_sessions where user_id in ('demo-user','user-anna-berger','user-max-wallner');`);
sql.push(`delete from voltida_rfid_assignments where site_id = '${SITE}';`);
sql.push(`delete from voltida_charging_settings where site_id = '${SITE}';`);
sql.push(`delete from voltida_vehicles where user_id in ('demo-user','user-anna-berger','user-max-wallner');`);
sql.push(`delete from voltida_wallboxes where user_id in ('demo-user','user-anna-berger','user-max-wallner');`);
sql.push(`delete from voltida_driver_profiles where site_id = '${SITE}';`);
sql.push(`delete from voltida_energy_readings where site_id = '${SITE}';`);
sql.push(`delete from voltida_price_points where site_id = '${SITE}';`);
sql.push(`delete from voltida_load_profile where site_id = '${SITE}';`);
sql.push(``);

// 1. Tariffs
sql.push(`-- 1. Energy Tariffs`);
sql.push(`insert into voltida_energy_tariffs (name, gea_rate_eur_kwh, grid_rate_eur_kwh, grid_fee_saved_eur_kwh, active_from)
select 'GEA Community Flex', 0.163, 0.319, 0.071, '2025-01-01T00:00:00Z'
where not exists (select 1 from voltida_energy_tariffs where name = 'GEA Community Flex');`);
sql.push(``);

// 2. Wallboxes (6)
const WB = [
  { id:'c0000001-0000-0000-0000-000000000001', uid:'demo-user', sn:'GOE-AT-240184', mn:'go-e Charger Gemini', kw:11, st:'Charging', loc:'Wohnhaus Klagenfurt - Stellplatz Top 04', tp:'wallbox' },
  { id:'c0000001-0000-0000-0000-000000000002', uid:'demo-user', sn:'EAS-AT-551920', mn:'Easee Charge Core', kw:11, st:'Ready', loc:'Wohnhaus Klagenfurt - Stellplatz Top 04B', tp:'wallbox' },
  { id:'c0000001-0000-0000-0000-000000000003', uid:'user-anna-berger', sn:'ABB-AT-770912', mn:'ABB Terra AC Wallbox', kw:11, st:'Ready', loc:'Wohnhaus Klagenfurt - Stellplatz Top 12', tp:'wallbox' },
  { id:'c0000001-0000-0000-0000-000000000004', uid:'user-anna-berger', sn:'WEB-AT-334188', mn:'Webasto Next 11kW', kw:11, st:'Ready', loc:'Wohnhaus Klagenfurt - Aussenstellplatz P12', tp:'wallbox' },
  { id:'c0000001-0000-0000-0000-000000000005', uid:'user-max-wallner', sn:'KEBA-AT-P30-0042', mn:'KEBA KeContact P30 x-series', kw:22, st:'Ready', loc:'Public Hub Klagenfurt - Community Charger', tp:'public_ac' },
  { id:'c0000001-0000-0000-0000-000000000006', uid:'user-max-wallner', sn:'ALF-AT-903144', mn:'Alfen Eve Single Pro-line', kw:22, st:'Charging', loc:'Wohnhaus Klagenfurt - Tiefgarage TG-01', tp:'wallbox' },
];

sql.push(`-- 2. Wallboxes (6 Charging Stations)`);
WB.forEach(w => {
  sql.push(`insert into voltida_wallboxes (id, user_id, serial_number, model_name, max_power_kw, status, location, station_type, connector_type, phases)
values ('${w.id}', '${w.uid}', '${w.sn}', '${w.mn}', ${w.kw}, '${w.st}', '${w.loc}', '${w.tp}', 'Type 2 AC', 3);`);
});
sql.push(``);

// 3. Driver Profiles (3)
const DP = [
  { id:'b0000001-0000-0000-0000-000000000001', uid:'demo-user', sid:SITE, nm:'Lukas Steiner', apt:'Top 04', em:'lukas.steiner@voltida.internal', ph:'+43 664 7821940', rl:'Resident / Tenant', ad:'Bahnhofstrasse 12 / Top 04, 9020 Klagenfurt', gid:'GEA-KLG-2026-04', gpc:16.3 },
  { id:'b0000001-0000-0000-0000-000000000002', uid:'user-anna-berger', sid:SITE, nm:'Anna Berger', apt:'Top 12', em:'anna.berger@voltida.internal', ph:'+43 664 5194208', rl:'Resident / Tenant', ad:'Bahnhofstrasse 12 / Top 12, 9020 Klagenfurt', gid:'GEA-KLG-2026-12', gpc:12.5 },
  { id:'b0000001-0000-0000-0000-000000000003', uid:'user-max-wallner', sid:SITE, nm:'Dr. Maximilian Wallner', apt:'Top 01 / Gemeinschaft', em:'maximilian.wallner@voltida.internal', ph:'+43 664 3218765', rl:'Property Manager', ad:'Bahnhofstrasse 12 / Buero HV, 9020 Klagenfurt', gid:'GEA-KLG-2026-01', gpc:24.0 },
];

sql.push(`-- 3. Driver Profiles (3 Users)`);
DP.forEach(p => {
  const notif = '{"chargingFinished":true,"lowSpotPriceAlert":true,"solarSurplusReady":true,"monthlyLedgerReady":true}';
  sql.push(`insert into voltida_driver_profiles (id, user_id, site_id, name, apartment_label, email, phone, role, address, gea_member_id, gea_share_percent, notifications, updated_at)
values ('${p.id}', '${p.uid}', '${p.sid}', '${p.nm}', '${p.apt}', '${p.em}', '${p.ph}', '${p.rl}', '${p.ad}', '${p.gid}', ${p.gpc}, '${notif}'::jsonb, now());`);
});
sql.push(``);

// 4. Vehicles (9)
const VH = [
  { id:'d0000001-0000-0000-0000-000000000001', uid:'demo-user', nm:'Tesla Model Y', md:'Long Range 75 kWh - 2024', bp:42, tp:80, pi:true, rf:'LK-2048', wb:'c0000001-0000-0000-0000-000000000001' },
  { id:'d0000001-0000-0000-0000-000000000002', uid:'demo-user', nm:'Audi Q4 e-tron', md:'45 e-tron 82 kWh - 2023', bp:68, tp:85, pi:true, rf:'LK-2049', wb:'c0000001-0000-0000-0000-000000000002' },
  { id:'d0000001-0000-0000-0000-000000000003', uid:'demo-user', nm:'BMW i3', md:'120 Ah 42.2 kWh - 2022', bp:88, tp:100, pi:false, rf:'LK-2050', wb:null },
  { id:'d0000001-0000-0000-0000-000000000004', uid:'user-anna-berger', nm:'Fiat 500e', md:'Icon 42 kWh - 2023', bp:64, tp:90, pi:true, rf:'LK-1832', wb:'c0000001-0000-0000-0000-000000000003' },
  { id:'d0000001-0000-0000-0000-000000000005', uid:'user-anna-berger', nm:'Renault Zoe', md:'E-Tech R135 52 kWh - 2023', bp:35, tp:80, pi:false, rf:'LK-1833', wb:'c0000001-0000-0000-0000-000000000004' },
  { id:'d0000001-0000-0000-0000-000000000006', uid:'user-anna-berger', nm:'Smart #1', md:'Premium 66 kWh - 2024', bp:75, tp:90, pi:true, rf:'LK-1834', wb:null },
  { id:'d0000001-0000-0000-0000-000000000007', uid:'user-max-wallner', nm:'BMW i4', md:'eDrive40 M Sport 83.9 kWh - 2024', bp:55, tp:85, pi:true, rf:'LK-9944', wb:'c0000001-0000-0000-0000-000000000006' },
  { id:'d0000001-0000-0000-0000-000000000008', uid:'user-max-wallner', nm:'VW ID.4', md:'Pro Performance 77 kWh - 2023', bp:78, tp:100, pi:true, rf:'LK-5521', wb:'c0000001-0000-0000-0000-000000000005' },
  { id:'d0000001-0000-0000-0000-000000000009', uid:'user-max-wallner', nm:'Mercedes EQE', md:'350+ 90.6 kWh - 2024', bp:30, tp:80, pi:true, rf:'LK-7700', wb:null },
];

sql.push(`-- 4. Vehicles (9 EVs)`);
VH.forEach(v => {
  const wbVal = v.wb ? `'${v.wb}'` : 'null';
  sql.push(`insert into voltida_vehicles (id, user_id, name, model, battery_percent, target_percent, plugged_in, rfid_token, assigned_wallbox_id)
values ('${v.id}', '${v.uid}', '${v.nm}', '${v.md}', ${v.bp}, ${v.tp}, ${v.pi}, '${v.rf}', ${wbVal});`);
});
sql.push(``);

// 5. RFID Assignments (4)
sql.push(`-- 5. RFID Assignments`);
const RA = [
  { rf:'LK-2048', pid:'b0000001-0000-0000-0000-000000000001', vid:'d0000001-0000-0000-0000-000000000001' },
  { rf:'LK-1832', pid:'b0000001-0000-0000-0000-000000000002', vid:'d0000001-0000-0000-0000-000000000004' },
  { rf:'LK-9944', pid:'b0000001-0000-0000-0000-000000000003', vid:'d0000001-0000-0000-0000-000000000007' },
  { rf:'LK-5521', pid:'b0000001-0000-0000-0000-000000000003', vid:'d0000001-0000-0000-0000-000000000008' },
];
RA.forEach(r => {
  sql.push(`insert into voltida_rfid_assignments (site_id, rfid_token, profile_id, vehicle_id)
values ('${SITE}', '${r.rf}', '${r.pid}', '${r.vid}');`);
});
sql.push(``);

// 6. Charging Settings
sql.push(`-- 6. Charging Settings`);
const CS = [
  { uid:'demo-user', mode:'SMART_ECO', buf:30, dep:'2026-08-29T07:00:00Z', tgt:80 },
  { uid:'user-anna-berger', mode:'PURE_SOLAR', buf:15, dep:'2026-08-29T08:30:00Z', tgt:90 },
  { uid:'user-max-wallner', mode:'FAST_GRID', buf:50, dep:'2026-08-29T06:30:00Z', tgt:85 },
];
CS.forEach(s => {
  sql.push(`insert into voltida_charging_settings (site_id, user_id, mode, buffer_charge_percent, departure_at, target_percent, updated_at)
values ('${SITE}', '${s.uid}', '${s.mode}', ${s.buf}, '${s.dep}', ${s.tgt}, now());`);
});
sql.push(``);

// 7. 366 Days Energy Readings (Aug 28, 2025 → Aug 28, 2026)
sql.push(`-- 7. Energy Readings (366 days: 2025-08-28 → 2026-08-28)`);
const startD = new Date('2025-08-28T00:00:00.000Z');
const endD = new Date('2026-08-28T23:59:59.999Z');
let cur = new Date(startD);
let dayIdx = 0;
let batchVals = [];

while (cur.getTime() <= endD.getTime()) {
  dayIdx++;
  const ds = cur.toISOString().split('T')[0];
  const mo = cur.getMonth();
  const isWknd = cur.getDay() === 0 || cur.getDay() === 6;

  // Seasonal solar: peak June (mo=5), trough Dec/Jan (mo=11/0)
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

  batchVals.push(`('${SITE}','${ds}',${solarKwh},${consKwh},${gridKwh},${battKwh},${geaKwh},${cost},${sav},${geaPct},${geaPct},${peakKw},'[${hrly.join(',')}]'::jsonb,now())`);

  if (batchVals.length >= 30) {
    sql.push(`insert into voltida_energy_readings (site_id,reading_date,solar_kwh,consumption_kwh,grid_import_kwh,battery_discharge_kwh,gea_kwh,cost_eur,savings_eur,solar_share_percent,gea_share_percent,peak_kw,hourly,created_at)
values
${batchVals.join(',\n')}
on conflict (site_id, reading_date) do update set solar_kwh=excluded.solar_kwh, consumption_kwh=excluded.consumption_kwh, grid_import_kwh=excluded.grid_import_kwh, battery_discharge_kwh=excluded.battery_discharge_kwh, gea_kwh=excluded.gea_kwh, cost_eur=excluded.cost_eur, savings_eur=excluded.savings_eur, solar_share_percent=excluded.solar_share_percent, gea_share_percent=excluded.gea_share_percent, peak_kw=excluded.peak_kw, hourly=excluded.hourly;`);
    sql.push(``);
    batchVals = [];
  }

  cur = new Date(cur.getTime() + 24 * 3600 * 1000);
}

if (batchVals.length > 0) {
  sql.push(`insert into voltida_energy_readings (site_id,reading_date,solar_kwh,consumption_kwh,grid_import_kwh,battery_discharge_kwh,gea_kwh,cost_eur,savings_eur,solar_share_percent,gea_share_percent,peak_kw,hourly,created_at)
values
${batchVals.join(',\n')}
on conflict (site_id, reading_date) do update set solar_kwh=excluded.solar_kwh, consumption_kwh=excluded.consumption_kwh, grid_import_kwh=excluded.grid_import_kwh, battery_discharge_kwh=excluded.battery_discharge_kwh, gea_kwh=excluded.gea_kwh, cost_eur=excluded.cost_eur, savings_eur=excluded.savings_eur, solar_share_percent=excluded.solar_share_percent, gea_share_percent=excluded.gea_share_percent, peak_kw=excluded.peak_kw, hourly=excluded.hourly;`);
  sql.push(``);
}

// 8. Charging Sessions
sql.push(`-- 8. Charging Sessions (370+)`);
const userCfg = [
  { uid:'demo-user', pid:'b0000001-0000-0000-0000-000000000001', wid:'c0000001-0000-0000-0000-000000000001', rf:'LK-2048', mode:'SMART_ECO', kw:11, freq:2.6, avgE:34, pvB:65 },
  { uid:'user-anna-berger', pid:'b0000001-0000-0000-0000-000000000002', wid:'c0000001-0000-0000-0000-000000000003', rf:'LK-1832', mode:'PURE_SOLAR', kw:11, freq:3.8, avgE:22, pvB:94 },
  { uid:'user-max-wallner', pid:'b0000001-0000-0000-0000-000000000003', wid:'c0000001-0000-0000-0000-000000000006', rf:'LK-9944', mode:'FAST_GRID', kw:22, freq:2.1, avgE:48, pvB:35 },
];

let sc = 0;
let sessBatch = [];
userCfg.forEach((cfg, ui) => {
  let c = new Date('2025-08-28T08:00:00Z');
  c.setHours(c.getHours() + ui * 8);
  const eD = new Date('2026-08-27T18:00:00Z');

  while (c <= eD) {
    sc++;
    const r1 = pr(sc * 29 + ui * 101, sc * 29 + ui * 101);
    const r2 = pr(sc * 47 + 5, sc * 47 + 5);
    const durH = 1.5 + r1 * 3.5;
    const eKwh = Math.round((cfg.avgE * (0.75 + r1 * 0.5)) * 10) / 10;
    const sTime = new Date(c);
    const eTime = new Date(c.getTime() + durH * 3600 * 1000);
    const sMo = sTime.getMonth();
    const sPvB = (sMo >= 4 && sMo <= 8) ? 15 : (sMo >= 10 || sMo <= 1) ? -20 : 0;
    let gPct;
    if (cfg.mode === 'PURE_SOLAR') gPct = 100;
    else if (cfg.mode === 'FAST_GRID') gPct = Math.max(5, Math.min(40, Math.round(cfg.pvB + sPvB * 0.5 + r2 * 10)));
    else gPct = Math.max(20, Math.min(95, Math.round(cfg.pvB + sPvB + (r2 - 0.5) * 20)));
    const eRate = (gPct / 100) * 0.163 + ((100 - gPct) / 100) * 0.319;
    const tCost = Math.round((eKwh * eRate) * 100) / 100;

    sessBatch.push(`('${cfg.wid}','${cfg.uid}','${cfg.pid}','${cfg.rf}','${cfg.mode}','${sTime.toISOString()}','${eTime.toISOString()}',${eKwh},0,${gPct},${tCost},'Completed')`);

    if (sessBatch.length >= 30) {
      sql.push(`insert into voltida_charging_sessions (wallbox_id,user_id,profile_id,rfid_token,mode,start_time,end_time,energy_kwh,current_power_kw,gea_share_percent,total_cost_eur,status)
values
${sessBatch.join(',\n')};`);
      sql.push(``);
      sessBatch = [];
    }

    const nj = cfg.freq * (0.8 + r2 * 0.4);
    c = new Date(c.getTime() + nj * 24 * 3600 * 1000);
  }
});

// Flush remaining sessions
if (sessBatch.length > 0) {
  sql.push(`insert into voltida_charging_sessions (wallbox_id,user_id,profile_id,rfid_token,mode,start_time,end_time,energy_kwh,current_power_kw,gea_share_percent,total_cost_eur,status)
values
${sessBatch.join(',\n')};`);
  sql.push(``);
}

// Active sessions for live demo
sql.push(`-- Active sessions for live demonstration`);
sql.push(`insert into voltida_charging_sessions (wallbox_id,user_id,profile_id,rfid_token,mode,start_time,end_time,energy_kwh,current_power_kw,gea_share_percent,total_cost_eur,status)
values
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-08-28T13:45:00Z',null,5.4,7.4,65,0.88,'Active'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-08-28T14:10:00Z',null,12.8,16.5,30,3.52,'Active');`);
sql.push(``);

// 9. Telemetry
sql.push(`-- 9. Charger Telemetry`);
const TM = [
  { wid:'c0000001-0000-0000-0000-000000000001', pw:7.4, l1:10.7, l2:10.7, l3:10.8, pv:65, gk:2.6, pk:4.8 },
  { wid:'c0000001-0000-0000-0000-000000000002', pw:0.0, l1:0.0, l2:0.0, l3:0.0, pv:100, gk:0.0, pk:5.2 },
  { wid:'c0000001-0000-0000-0000-000000000003', pw:0.0, l1:0.0, l2:0.0, l3:0.0, pv:100, gk:0.0, pk:6.0 },
  { wid:'c0000001-0000-0000-0000-000000000005', pw:0.0, l1:0.0, l2:0.0, l3:0.0, pv:50, gk:0.0, pk:4.5 },
  { wid:'c0000001-0000-0000-0000-000000000006', pw:16.5, l1:24.0, l2:24.0, l3:24.0, pv:30, gk:11.55, pk:4.95 },
];
TM.forEach(t => {
  sql.push(`insert into voltida_charger_telemetry (wallbox_id,recorded_at,current_power_kw,l1_amp,l2_amp,l3_amp,pv_percent,grid_kw,pv_kw)
values ('${t.wid}','2026-08-28T14:30:00Z',${t.pw},${t.l1},${t.l2},${t.l3},${t.pv},${t.gk},${t.pk});`);
});
sql.push(``);

// 10. Price Points (2 days)
sql.push(`-- 10. EPEX Spot Price Points`);
const basePrices = [9.4,7.8,6.2,5.4,5.9,8.1,14.5,21.3,24.8,18.2,12.4,8.6,5.8,4.9,5.2,7.5,11.8,19.4,26.5,28.2,22.1,16.7,12.9,10.3];
const cheapHours = new Set([2,3,4,12,13,14]);
['2026-08-28','2026-08-29'].forEach(pd => {
  const ppRows = basePrices.map((p, h) => `('${SITE}','${pd}',${h},${p},${cheapHours.has(h)},'EPEX Spot / aWATTar')`);
  sql.push(`insert into voltida_price_points (site_id,price_date,hour,price_ct_kwh,cheapest,source)
values
${ppRows.join(',\n')}
on conflict (site_id,price_date,hour) do update set price_ct_kwh=excluded.price_ct_kwh, cheapest=excluded.cheapest;`);
  sql.push(``);
});

// 11. Load Profile (96 intervals)
sql.push(`-- 11. Load Profile (96 quarter-hour intervals)`);
const lpRows = [];
for (let i = 0; i < 96; i++) {
  const tm = i * 15;
  const h = Math.floor(tm / 60);
  const m = tm % 60;
  const ts = `2026-08-28T${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:00Z`;
  const isSP = i >= 44 && i <= 60;
  const isMR = i >= 28 && i <= 36;
  const isEV = i >= 70 && i <= 84;
  const bE = isMR ? 1.4 : isEV ? 2.1 : isSP ? 1.8 : 0.45;
  const jt = 0.9 + pr(i * 19, i * 19) * 0.2;
  const eKwh = Math.round(bE * jt * 100) / 100;
  const gR = isSP ? 0.85 : (h >= 8 && h <= 17) ? 0.55 : 0.12;
  const gKwh = Math.round(eKwh * gR * 100) / 100;
  const grKwh = Math.max(0, Math.round((eKwh - gKwh) * 100) / 100);
  const cst = Math.round((gKwh * 0.163 + grKwh * 0.319) * 100) / 100;
  lpRows.push(`('${SITE}','${ts}',${eKwh},${gKwh},${grKwh},${cst})`);
}
sql.push(`insert into voltida_load_profile (site_id,interval_start,energy_kwh,gea_kwh,grid_kwh,cost_eur)
values
${lpRows.join(',\n')}
on conflict (site_id,interval_start) do update set energy_kwh=excluded.energy_kwh, gea_kwh=excluded.gea_kwh, grid_kwh=excluded.grid_kwh, cost_eur=excluded.cost_eur;`);
sql.push(``);

sql.push(`-- Done! Total: 3 profiles, 6 wallboxes, 9 vehicles, 4 RFID, 3 settings, 366 energy days, 370+ sessions, telemetry, prices, load profile`);

const out = path.join(__dirname, 'seed.sql');
fs.writeFileSync(out, sql.join('\n'), 'utf-8');
console.log('Generated seed.sql (' + (sql.join('\n').length / 1024).toFixed(1) + ' KB) at ' + out);
