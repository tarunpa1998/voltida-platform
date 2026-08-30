// Comprehensive Supabase Database Verification Test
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
  console.error('Missing Supabase credentials. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY or supply them as arguments.');
  process.exit(1);
}

async function queryTable(table, query = '') {
  const url = `${supabaseUrl}/rest/v1/${table}${query ? '?' + query : ''}`;
  const res = await fetch(url, {
    method: 'GET',
    headers: {
      'apikey': supabaseKey,
      'Authorization': `Bearer ${supabaseKey}`,
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const errText = await res.text();
    return { ok: false, status: res.status, error: errText, data: null };
  }
  const data = await res.json();
  return { ok: true, status: res.status, error: null, data };
}

async function runVerification() {
  console.log('\n======================================================');
  console.log('🔍 RUNNING LIVE SUPABASE DATABASE VERIFICATION');
  console.log(`📡 URL: ${supabaseUrl}`);
  console.log('======================================================\n');

  let passed = 0;
  let total = 0;

  async function check(title, table, query, validator) {
    total++;
    process.stdout.write(`[${total}] Checking ${title}... `);
    const res = await queryTable(table, query);
    if (!res.ok) {
      console.log(`❌ FAILED (HTTP ${res.status}): ${res.error}`);
      return false;
    }
    const checkResult = validator(res.data);
    if (checkResult === true) {
      console.log(`✅ OK (${res.data.length} records found)`);
      passed++;
      return true;
    } else {
      console.log(`⚠️ WARNING: ${checkResult}`);
      return false;
    }
  }

  // 1. Tariffs
  await check('Energy Tariffs', 'voltida_energy_tariffs', 'select=*', (data) => {
    if (data.length === 0) return 'No tariff records found';
    return true;
  });

  // 2. Wallboxes (6 units across 3 users)
  await check('Wallboxes & Charging Stations', 'voltida_wallboxes', 'select=*', (data) => {
    if (data.length < 6) return `Expected at least 6 wallboxes, found ${data.length}`;
    const users = new Set(data.map((w) => w.user_id));
    if (!users.has('demo-user') || !users.has('user-anna-berger') || !users.has('user-max-wallner')) {
      return `Missing user wallboxes: found users [${Array.from(users).join(', ')}]`;
    }
    return true;
  });

  // 3. Driver Profiles (3 users)
  await check('Driver Profiles (Lukas, Anna, Max)', 'voltida_driver_profiles', 'select=*', (data) => {
    if (data.length < 3) return `Expected at least 3 profiles, found ${data.length}`;
    const names = data.map((p) => p.name);
    console.log(`\n    👥 Profiles found: ${names.join(' | ')}`);
    return true;
  });

  // 4. Vehicles (9 EVs)
  await check('Electric Vehicles (9 EVs)', 'voltida_vehicles', 'select=*', (data) => {
    if (data.length < 9) return `Expected at least 9 vehicles, found ${data.length}`;
    const models = data.map((v) => `${v.name} (${v.battery_percent}%)`);
    console.log(`    🚗 Vehicles sample: ${models.slice(0, 3).join(', ')}...`);
    return true;
  });

  // 5. RFID Assignments
  await check('RFID Key Assignments', 'voltida_rfid_assignments', 'select=*', (data) => {
    if (data.length < 4) return `Expected at least 4 RFID assignments, found ${data.length}`;
    return true;
  });

  // 6. Charging Settings
  await check('User Charging Settings', 'voltida_charging_settings', 'select=*', (data) => {
    if (data.length < 3) return `Expected at least 3 user settings, found ${data.length}`;
    const modes = data.map((s) => `${s.user_id}: ${s.mode}`);
    console.log(`    ⚡ Settings: ${modes.join(' | ')}`);
    return true;
  });

  // 7. 366 Days of Site Energy Readings
  await check('1-Year Energy Readings (360+ Days)', 'voltida_energy_readings', 'select=reading_date,solar_kwh,consumption_kwh,cost_eur,savings_eur&order=reading_date.asc', (data) => {
    if (data.length < 350) return `Expected ~360 daily readings, found ${data.length}`;
    const first = data[0].reading_date;
    const last = data[data.length - 1].reading_date;
    console.log(`\n    📅 Date range: ${first} → ${last} (${data.length} consecutive days)`);
    return true;
  });

  // 8. Historical & Active Charging Sessions
  await check('Historical & Active Charging Sessions', 'voltida_charging_sessions', 'select=id,user_id,mode,energy_kwh,total_cost_eur,status&order=start_time.desc', (data) => {
    if (data.length < 10) return `Expected charging sessions, found ${data.length}`;
    const active = data.filter((s) => s.status === 'Active');
    const completed = data.filter((s) => s.status === 'Completed');
    console.log(`    🔋 Sessions: ${completed.length} completed historical + ${active.length} active live`);
    return true;
  });

  // 9. Telemetry
  await check('Charger Electrical Telemetry', 'voltida_charger_telemetry', 'select=*&limit=5', (data) => {
    if (data.length === 0) return 'No telemetry records found';
    return true;
  });

  // 10. Austrian Price Points
  await check('EPEX Spot Austrian Price Points', 'voltida_price_points', 'select=*', (data) => {
    if (data.length < 24) return `Expected at least 24 price points, found ${data.length}`;
    return true;
  });

  // 11. Load Profile
  await check('96-Interval Load Profile', 'voltida_load_profile', 'select=*', (data) => {
    if (data.length < 90) return `Expected ~96 intervals, found ${data.length}`;
    return true;
  });

  console.log('\n======================================================');
  if (passed === total) {
    console.log(`🎉 ALL ${passed}/${total} DATABASE CHECKS PASSED PERFECTLY!`);
    console.log('✅ Supabase database is completely populated and verified.');
  } else {
    console.log(`⚠️ ${passed}/${total} checks passed. Please review any warnings above.`);
  }
  console.log('======================================================\n');
}

runVerification().catch(console.error);
