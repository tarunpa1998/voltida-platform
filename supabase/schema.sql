create extension if not exists pgcrypto;

create table if not exists voltida_wallboxes (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  serial_number text unique not null,
  model_name text not null,
  max_power_kw numeric not null default 11,
  status text not null default 'Ready' check (status in ('Disconnected', 'Ready', 'Charging', 'Suspended')),
  location text,
  created_at timestamptz not null default now()
);

create table if not exists voltida_charging_sessions (
  id uuid primary key default gen_random_uuid(),
  wallbox_id uuid references voltida_wallboxes(id) on delete set null,
  user_id text not null,
  mode text not null default 'SMART_ECO' check (mode in ('SMART_ECO', 'PURE_SOLAR', 'FAST_GRID')),
  start_time timestamptz not null default now(),
  end_time timestamptz,
  energy_kwh numeric not null default 0,
  current_power_kw numeric not null default 0,
  gea_share_percent numeric not null default 0,
  total_cost_eur numeric not null default 0,
  status text not null default 'Active' check (status in ('Active', 'Completed', 'Cancelled'))
);

create table if not exists voltida_energy_tariffs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  gea_rate_eur_kwh numeric not null,
  grid_rate_eur_kwh numeric not null,
  grid_fee_saved_eur_kwh numeric not null,
  active_from timestamptz not null default now()
);

create table if not exists voltida_energy_readings (
  id uuid primary key default gen_random_uuid(),
  site_id text not null default 'demo-site-klagenfurt',
  reading_date date not null,
  solar_kwh numeric not null default 0,
  consumption_kwh numeric not null default 0,
  grid_import_kwh numeric not null default 0,
  battery_discharge_kwh numeric not null default 0,
  gea_kwh numeric not null default 0,
  cost_eur numeric not null default 0,
  savings_eur numeric not null default 0,
  solar_share_percent numeric not null default 0,
  gea_share_percent numeric not null default 0,
  peak_kw numeric not null default 0,
  hourly jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  unique (site_id, reading_date)
);

alter table voltida_charging_sessions drop constraint if exists voltida_charging_sessions_mode_check;
alter table voltida_charging_sessions add constraint voltida_charging_sessions_mode_check check (mode in ('SMART_ECO', 'PURE_SOLAR', 'FAST_GRID'));
alter table voltida_charging_sessions add column if not exists profile_id uuid;
alter table voltida_charging_sessions add column if not exists rfid_token text;

create table if not exists voltida_vehicles (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  name text not null,
  model text not null,
  battery_percent numeric not null default 0 check (battery_percent between 0 and 100),
  target_percent numeric not null default 80 check (target_percent between 0 and 100),
  plugged_in boolean not null default false,
  rfid_token text,
  created_at timestamptz not null default now()
);

create table if not exists voltida_driver_profiles (
  id uuid primary key default gen_random_uuid(),
  site_id text not null,
  name text not null,
  apartment_label text,
  created_at timestamptz not null default now(),
  unique (site_id, name)
);

create table if not exists voltida_rfid_assignments (
  id uuid primary key default gen_random_uuid(),
  site_id text not null,
  rfid_token text not null,
  profile_id uuid not null references voltida_driver_profiles(id) on delete cascade,
  vehicle_id uuid references voltida_vehicles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (site_id, rfid_token),
  unique (site_id, vehicle_id)
);

create table if not exists voltida_charging_settings (
  id uuid primary key default gen_random_uuid(),
  site_id text not null,
  user_id text not null,
  mode text not null default 'SMART_ECO' check (mode in ('SMART_ECO', 'PURE_SOLAR', 'FAST_GRID')),
  buffer_charge_percent numeric not null default 30 check (buffer_charge_percent between 0 and 100),
  departure_at timestamptz not null,
  target_percent numeric not null default 80 check (target_percent between 0 and 100),
  updated_at timestamptz not null default now(),
  unique (site_id, user_id)
);

alter table voltida_charging_sessions drop constraint if exists voltida_charging_sessions_profile_id_fkey;
alter table voltida_charging_sessions add constraint voltida_charging_sessions_profile_id_fkey foreign key (profile_id) references voltida_driver_profiles(id) on delete set null;

create table if not exists voltida_charger_telemetry (
  id uuid primary key default gen_random_uuid(),
  wallbox_id uuid not null references voltida_wallboxes(id) on delete cascade,
  recorded_at timestamptz not null default now(),
  current_power_kw numeric not null default 0,
  l1_amp numeric not null default 0,
  l2_amp numeric not null default 0,
  l3_amp numeric not null default 0,
  pv_percent numeric not null default 0 check (pv_percent between 0 and 100),
  grid_kw numeric not null default 0,
  pv_kw numeric not null default 0
);

create table if not exists voltida_price_points (
  id uuid primary key default gen_random_uuid(),
  site_id text not null,
  price_date date not null default current_date,
  hour smallint not null check (hour between 0 and 23),
  price_ct_kwh numeric not null,
  cheapest boolean not null default false,
  source text not null default 'EPEX Spot / aWATTar',
  unique (site_id, price_date, hour)
);

create table if not exists voltida_load_profile (
  id uuid primary key default gen_random_uuid(),
  site_id text not null,
  interval_start timestamptz not null,
  energy_kwh numeric not null default 0,
  gea_kwh numeric not null default 0,
  grid_kwh numeric not null default 0,
  cost_eur numeric not null default 0,
  unique (site_id, interval_start)
);

create index if not exists voltida_wallboxes_user_idx on voltida_wallboxes(user_id);
create index if not exists voltida_sessions_user_idx on voltida_charging_sessions(user_id);
create index if not exists voltida_readings_date_idx on voltida_energy_readings(reading_date);
create index if not exists voltida_vehicles_user_idx on voltida_vehicles(user_id);
create index if not exists voltida_driver_profiles_site_idx on voltida_driver_profiles(site_id, name);
create index if not exists voltida_rfid_assignments_site_idx on voltida_rfid_assignments(site_id, rfid_token);
create index if not exists voltida_charging_settings_user_idx on voltida_charging_settings(site_id, user_id);
create index if not exists voltida_telemetry_wallbox_idx on voltida_charger_telemetry(wallbox_id, recorded_at desc);
create index if not exists voltida_prices_site_idx on voltida_price_points(site_id, price_date, hour);
create index if not exists voltida_load_profile_site_idx on voltida_load_profile(site_id, interval_start);

-- Station type, connector, and phase columns for multi-type charging station support
alter table voltida_wallboxes add column if not exists station_type text not null default 'wallbox';
alter table voltida_wallboxes drop constraint if exists voltida_wallboxes_station_type_check;
alter table voltida_wallboxes add constraint voltida_wallboxes_station_type_check check (station_type in ('wallbox', 'public_ac'));
alter table voltida_wallboxes add column if not exists connector_type text not null default 'Type 2 AC';
alter table voltida_wallboxes add column if not exists phases smallint not null default 3;

-- User Profile extended attributes for multi-tenant and community operations
alter table voltida_driver_profiles add column if not exists user_id text;
alter table voltida_driver_profiles add column if not exists email text default 'operator@voltida.internal';
alter table voltida_driver_profiles add column if not exists phone text default '+43 664 7821940';
alter table voltida_driver_profiles add column if not exists role text default 'Community Operator';
alter table voltida_driver_profiles add column if not exists address text default 'Bahnhofstraße 12, 9020 Klagenfurt am Wörthersee, Austria';
alter table voltida_driver_profiles add column if not exists gea_member_id text default 'GEA-KLG-2026-04';
alter table voltida_driver_profiles add column if not exists gea_share_percent numeric default 16.3;
alter table voltida_driver_profiles add column if not exists notifications jsonb default '{"chargingFinished":true,"lowSpotPriceAlert":true,"solarSurplusReady":true,"monthlyLedgerReady":true}'::jsonb;
alter table voltida_driver_profiles add column if not exists updated_at timestamptz default now();

-- Vehicle wallbox assignment column (read by supabaseAdapter.ts)
alter table voltida_vehicles add column if not exists assigned_wallbox_id uuid;

insert into voltida_energy_tariffs (name, gea_rate_eur_kwh, grid_rate_eur_kwh, grid_fee_saved_eur_kwh, active_from)
select 'GEA Community Flex', 0.163, 0.319, 0.071, '2026-02-01T00:00:00Z'
where not exists (select 1 from voltida_energy_tariffs where name = 'GEA Community Flex');

insert into voltida_wallboxes (user_id, serial_number, model_name, max_power_kw, status, location, station_type, connector_type, phases)
select 'demo-user', 'GOE-AT-240184', 'go-e Charger Gemini', 11, 'Ready', 'Wohnhaus Klagenfurt', 'wallbox', 'Type 2 AC', 3
where not exists (select 1 from voltida_wallboxes where serial_number = 'GOE-AT-240184');

insert into voltida_wallboxes (user_id, serial_number, model_name, max_power_kw, status, location, station_type, connector_type, phases)
select 'demo-user', 'KEBA-AT-P30-0042', 'KEBA KeContact P30 x-series', 22, 'Ready', 'Public Hub Klagenfurt', 'public_ac', 'Type 2 AC', 3
where not exists (select 1 from voltida_wallboxes where serial_number = 'KEBA-AT-P30-0042');

insert into voltida_vehicles (user_id, name, model, battery_percent, target_percent, plugged_in, rfid_token)
select 'demo-user', 'Tesla Model Y', 'Long Range · 2024', 20, 80, true, 'RFID · LK-2048'
where not exists (select 1 from voltida_vehicles where user_id = 'demo-user' and name = 'Tesla Model Y');
insert into voltida_vehicles (user_id, name, model, battery_percent, target_percent, plugged_in, rfid_token)
select 'demo-user', 'Fiat 500e', 'Icon · 2023', 64, 90, false, 'RFID · LK-1832'
where not exists (select 1 from voltida_vehicles where user_id = 'demo-user' and name = 'Fiat 500e');

insert into voltida_driver_profiles (site_id, name, apartment_label)
select 'demo-site-klagenfurt', 'Lukas Steiner', 'Top 04'
where not exists (select 1 from voltida_driver_profiles where site_id = 'demo-site-klagenfurt' and name = 'Lukas Steiner');
insert into voltida_driver_profiles (site_id, name, apartment_label)
select 'demo-site-klagenfurt', 'Anna Berger', 'Top 12'
where not exists (select 1 from voltida_driver_profiles where site_id = 'demo-site-klagenfurt' and name = 'Anna Berger');
insert into voltida_driver_profiles (site_id, name, apartment_label)
select 'demo-site-klagenfurt', 'Hausverwaltung', 'Gemeinschaft'
where not exists (select 1 from voltida_driver_profiles where site_id = 'demo-site-klagenfurt' and name = 'Hausverwaltung');

insert into voltida_charging_settings (site_id, user_id, mode, buffer_charge_percent, departure_at, target_percent)
select 'demo-site-klagenfurt', 'demo-user', 'SMART_ECO', 30, '2026-05-01T07:00:00Z', 80
where not exists (select 1 from voltida_charging_settings where site_id = 'demo-site-klagenfurt' and user_id = 'demo-user');

insert into voltida_rfid_assignments (site_id, rfid_token, profile_id, vehicle_id)
select 'demo-site-klagenfurt', 'LK-2048', profile.id, vehicle.id
from voltida_driver_profiles profile, voltida_vehicles vehicle
where profile.site_id = 'demo-site-klagenfurt' and profile.name = 'Lukas Steiner'
  and vehicle.id = (select id from voltida_vehicles where name = 'Tesla Model Y' limit 1)
  and not exists (select 1 from voltida_rfid_assignments where site_id = 'demo-site-klagenfurt' and rfid_token = 'LK-2048');

insert into voltida_rfid_assignments (site_id, rfid_token, profile_id, vehicle_id)
select 'demo-site-klagenfurt', 'LK-1832', profile.id, vehicle.id
from voltida_driver_profiles profile, voltida_vehicles vehicle
where profile.site_id = 'demo-site-klagenfurt' and profile.name = 'Anna Berger'
  and vehicle.id = (select id from voltida_vehicles where name = 'Fiat 500e' limit 1)
  and not exists (select 1 from voltida_rfid_assignments where site_id = 'demo-site-klagenfurt' and rfid_token = 'LK-1832');

insert into voltida_energy_readings (
  site_id, reading_date, solar_kwh, consumption_kwh, grid_import_kwh, battery_discharge_kwh,
  gea_kwh, cost_eur, savings_eur, solar_share_percent, gea_share_percent, peak_kw, hourly
)
select
  'demo-site-klagenfurt', '2026-04-30', 24.1, 153.2, 129.1, 8.7,
  24.1, 51.85, 2.06, 16, 16, 5.8,
  '[0.4,0.3,0.2,0.2,0.3,0.7,1.2,2.4,3.1,2.5,1.9,1.6,1.5,1.4,1.7,2.3,3.5,5.8,5.1,4.2,2.8,1.9,1.2,0.7]'::jsonb
where not exists (select 1 from voltida_energy_readings where site_id = 'demo-site-klagenfurt' and reading_date = '2026-04-30');

alter table voltida_wallboxes enable row level security;
alter table voltida_charging_sessions enable row level security;
alter table voltida_energy_tariffs enable row level security;
alter table voltida_energy_readings enable row level security;
alter table voltida_vehicles enable row level security;
alter table voltida_driver_profiles enable row level security;
alter table voltida_rfid_assignments enable row level security;
alter table voltida_charging_settings enable row level security;
alter table voltida_charger_telemetry enable row level security;
alter table voltida_price_points enable row level security;
alter table voltida_load_profile enable row level security;

drop policy if exists "voltida wallboxes access" on voltida_wallboxes;
create policy "voltida wallboxes access" on voltida_wallboxes for all using (true) with check (true);
drop policy if exists "voltida sessions access" on voltida_charging_sessions;
create policy "voltida sessions access" on voltida_charging_sessions for all using (true) with check (true);
drop policy if exists "voltida tariffs read" on voltida_energy_tariffs;
create policy "voltida tariffs read" on voltida_energy_tariffs for select using (true);
drop policy if exists "voltida readings read" on voltida_energy_readings;
create policy "voltida readings read" on voltida_energy_readings for select using (true);
drop policy if exists "voltida vehicles access" on voltida_vehicles;
create policy "voltida vehicles access" on voltida_vehicles for all using (true) with check (true);
drop policy if exists "voltida driver profiles access" on voltida_driver_profiles;
create policy "voltida driver profiles access" on voltida_driver_profiles for all using (true) with check (true);
drop policy if exists "voltida rfid assignments access" on voltida_rfid_assignments;
create policy "voltida rfid assignments access" on voltida_rfid_assignments for all using (true) with check (true);
drop policy if exists "voltida charging settings access" on voltida_charging_settings;
create policy "voltida charging settings access" on voltida_charging_settings for all using (true) with check (true);
drop policy if exists "voltida telemetry read" on voltida_charger_telemetry;
create policy "voltida telemetry read" on voltida_charger_telemetry for select using (true);
drop policy if exists "voltida prices read" on voltida_price_points;
create policy "voltida prices read" on voltida_price_points for select using (true);
drop policy if exists "voltida load profile read" on voltida_load_profile;
create policy "voltida load profile read" on voltida_load_profile for select using (true);
