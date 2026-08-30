-- ==========================================================================
-- VOLTIDA SUPABASE SEED DATA (3 Users · 1 Year · Aug 2025 – Aug 2026)
-- Generated: 2026-08-27T22:07:21.345Z
-- Run this AFTER schema.sql in the Supabase SQL Editor
-- ==========================================================================

-- 0. Schema Fixes
alter table if exists voltida_vehicles add column if not exists assigned_wallbox_id uuid;
alter table if exists voltida_driver_profiles add column if not exists user_id text;

-- 0b. Clean existing demo data for idempotent re-runs
delete from voltida_charger_telemetry where wallbox_id in (select id from voltida_wallboxes where user_id in ('demo-user','user-anna-berger','user-max-wallner'));
delete from voltida_charging_sessions where user_id in ('demo-user','user-anna-berger','user-max-wallner');
delete from voltida_rfid_assignments where site_id = 'demo-site-klagenfurt';
delete from voltida_charging_settings where site_id = 'demo-site-klagenfurt';
delete from voltida_vehicles where user_id in ('demo-user','user-anna-berger','user-max-wallner');
delete from voltida_wallboxes where user_id in ('demo-user','user-anna-berger','user-max-wallner');
delete from voltida_driver_profiles where site_id = 'demo-site-klagenfurt';
delete from voltida_energy_readings where site_id = 'demo-site-klagenfurt';
delete from voltida_price_points where site_id = 'demo-site-klagenfurt';
delete from voltida_load_profile where site_id = 'demo-site-klagenfurt';

-- 1. Energy Tariffs
insert into voltida_energy_tariffs (name, gea_rate_eur_kwh, grid_rate_eur_kwh, grid_fee_saved_eur_kwh, active_from)
select 'GEA Community Flex', 0.163, 0.319, 0.071, '2025-01-01T00:00:00Z'
where not exists (select 1 from voltida_energy_tariffs where name = 'GEA Community Flex');

-- 2. Wallboxes (6 Charging Stations)
insert into voltida_wallboxes (id, user_id, serial_number, model_name, max_power_kw, status, location, station_type, connector_type, phases)
values ('c0000001-0000-0000-0000-000000000001', 'demo-user', 'GOE-AT-240184', 'go-e Charger Gemini', 11, 'Charging', 'Wohnhaus Klagenfurt - Stellplatz Top 04', 'wallbox', 'Type 2 AC', 3);
insert into voltida_wallboxes (id, user_id, serial_number, model_name, max_power_kw, status, location, station_type, connector_type, phases)
values ('c0000001-0000-0000-0000-000000000002', 'demo-user', 'EAS-AT-551920', 'Easee Charge Core', 11, 'Ready', 'Wohnhaus Klagenfurt - Stellplatz Top 04B', 'wallbox', 'Type 2 AC', 3);
insert into voltida_wallboxes (id, user_id, serial_number, model_name, max_power_kw, status, location, station_type, connector_type, phases)
values ('c0000001-0000-0000-0000-000000000003', 'user-anna-berger', 'ABB-AT-770912', 'ABB Terra AC Wallbox', 11, 'Ready', 'Wohnhaus Klagenfurt - Stellplatz Top 12', 'wallbox', 'Type 2 AC', 3);
insert into voltida_wallboxes (id, user_id, serial_number, model_name, max_power_kw, status, location, station_type, connector_type, phases)
values ('c0000001-0000-0000-0000-000000000004', 'user-anna-berger', 'WEB-AT-334188', 'Webasto Next 11kW', 11, 'Ready', 'Wohnhaus Klagenfurt - Aussenstellplatz P12', 'wallbox', 'Type 2 AC', 3);
insert into voltida_wallboxes (id, user_id, serial_number, model_name, max_power_kw, status, location, station_type, connector_type, phases)
values ('c0000001-0000-0000-0000-000000000005', 'user-max-wallner', 'KEBA-AT-P30-0042', 'KEBA KeContact P30 x-series', 22, 'Ready', 'Public Hub Klagenfurt - Community Charger', 'public_ac', 'Type 2 AC', 3);
insert into voltida_wallboxes (id, user_id, serial_number, model_name, max_power_kw, status, location, station_type, connector_type, phases)
values ('c0000001-0000-0000-0000-000000000006', 'user-max-wallner', 'ALF-AT-903144', 'Alfen Eve Single Pro-line', 22, 'Charging', 'Wohnhaus Klagenfurt - Tiefgarage TG-01', 'wallbox', 'Type 2 AC', 3);

-- 3. Driver Profiles (3 Users)
insert into voltida_driver_profiles (id, user_id, site_id, name, apartment_label, email, phone, role, address, gea_member_id, gea_share_percent, notifications, updated_at)
values ('b0000001-0000-0000-0000-000000000001', 'demo-user', 'demo-site-klagenfurt', 'Lukas Steiner', 'Top 04', 'lukas.steiner@voltida.internal', '+43 664 7821940', 'Resident / Tenant', 'Bahnhofstrasse 12 / Top 04, 9020 Klagenfurt', 'GEA-KLG-2026-04', 16.3, '{"chargingFinished":true,"lowSpotPriceAlert":true,"solarSurplusReady":true,"monthlyLedgerReady":true}'::jsonb, now());
insert into voltida_driver_profiles (id, user_id, site_id, name, apartment_label, email, phone, role, address, gea_member_id, gea_share_percent, notifications, updated_at)
values ('b0000001-0000-0000-0000-000000000002', 'user-anna-berger', 'demo-site-klagenfurt', 'Anna Berger', 'Top 12', 'anna.berger@voltida.internal', '+43 664 5194208', 'Resident / Tenant', 'Bahnhofstrasse 12 / Top 12, 9020 Klagenfurt', 'GEA-KLG-2026-12', 12.5, '{"chargingFinished":true,"lowSpotPriceAlert":true,"solarSurplusReady":true,"monthlyLedgerReady":true}'::jsonb, now());
insert into voltida_driver_profiles (id, user_id, site_id, name, apartment_label, email, phone, role, address, gea_member_id, gea_share_percent, notifications, updated_at)
values ('b0000001-0000-0000-0000-000000000003', 'user-max-wallner', 'demo-site-klagenfurt', 'Dr. Maximilian Wallner', 'Top 01 / Gemeinschaft', 'maximilian.wallner@voltida.internal', '+43 664 3218765', 'Property Manager', 'Bahnhofstrasse 12 / Buero HV, 9020 Klagenfurt', 'GEA-KLG-2026-01', 24, '{"chargingFinished":true,"lowSpotPriceAlert":true,"solarSurplusReady":true,"monthlyLedgerReady":true}'::jsonb, now());

-- 4. Vehicles (9 EVs)
insert into voltida_vehicles (id, user_id, name, model, battery_percent, target_percent, plugged_in, rfid_token, assigned_wallbox_id)
values ('d0000001-0000-0000-0000-000000000001', 'demo-user', 'Tesla Model Y', 'Long Range 75 kWh - 2024', 42, 80, true, 'LK-2048', 'c0000001-0000-0000-0000-000000000001');
insert into voltida_vehicles (id, user_id, name, model, battery_percent, target_percent, plugged_in, rfid_token, assigned_wallbox_id)
values ('d0000001-0000-0000-0000-000000000002', 'demo-user', 'Audi Q4 e-tron', '45 e-tron 82 kWh - 2023', 68, 85, true, 'LK-2049', 'c0000001-0000-0000-0000-000000000002');
insert into voltida_vehicles (id, user_id, name, model, battery_percent, target_percent, plugged_in, rfid_token, assigned_wallbox_id)
values ('d0000001-0000-0000-0000-000000000003', 'demo-user', 'BMW i3', '120 Ah 42.2 kWh - 2022', 88, 100, false, 'LK-2050', null);
insert into voltida_vehicles (id, user_id, name, model, battery_percent, target_percent, plugged_in, rfid_token, assigned_wallbox_id)
values ('d0000001-0000-0000-0000-000000000004', 'user-anna-berger', 'Fiat 500e', 'Icon 42 kWh - 2023', 64, 90, true, 'LK-1832', 'c0000001-0000-0000-0000-000000000003');
insert into voltida_vehicles (id, user_id, name, model, battery_percent, target_percent, plugged_in, rfid_token, assigned_wallbox_id)
values ('d0000001-0000-0000-0000-000000000005', 'user-anna-berger', 'Renault Zoe', 'E-Tech R135 52 kWh - 2023', 35, 80, false, 'LK-1833', 'c0000001-0000-0000-0000-000000000004');
insert into voltida_vehicles (id, user_id, name, model, battery_percent, target_percent, plugged_in, rfid_token, assigned_wallbox_id)
values ('d0000001-0000-0000-0000-000000000006', 'user-anna-berger', 'Smart #1', 'Premium 66 kWh - 2024', 75, 90, true, 'LK-1834', null);
insert into voltida_vehicles (id, user_id, name, model, battery_percent, target_percent, plugged_in, rfid_token, assigned_wallbox_id)
values ('d0000001-0000-0000-0000-000000000007', 'user-max-wallner', 'BMW i4', 'eDrive40 M Sport 83.9 kWh - 2024', 55, 85, true, 'LK-9944', 'c0000001-0000-0000-0000-000000000006');
insert into voltida_vehicles (id, user_id, name, model, battery_percent, target_percent, plugged_in, rfid_token, assigned_wallbox_id)
values ('d0000001-0000-0000-0000-000000000008', 'user-max-wallner', 'VW ID.4', 'Pro Performance 77 kWh - 2023', 78, 100, true, 'LK-5521', 'c0000001-0000-0000-0000-000000000005');
insert into voltida_vehicles (id, user_id, name, model, battery_percent, target_percent, plugged_in, rfid_token, assigned_wallbox_id)
values ('d0000001-0000-0000-0000-000000000009', 'user-max-wallner', 'Mercedes EQE', '350+ 90.6 kWh - 2024', 30, 80, true, 'LK-7700', null);

-- 5. RFID Assignments
insert into voltida_rfid_assignments (site_id, rfid_token, profile_id, vehicle_id)
values ('demo-site-klagenfurt', 'LK-2048', 'b0000001-0000-0000-0000-000000000001', 'd0000001-0000-0000-0000-000000000001');
insert into voltida_rfid_assignments (site_id, rfid_token, profile_id, vehicle_id)
values ('demo-site-klagenfurt', 'LK-1832', 'b0000001-0000-0000-0000-000000000002', 'd0000001-0000-0000-0000-000000000004');
insert into voltida_rfid_assignments (site_id, rfid_token, profile_id, vehicle_id)
values ('demo-site-klagenfurt', 'LK-9944', 'b0000001-0000-0000-0000-000000000003', 'd0000001-0000-0000-0000-000000000007');
insert into voltida_rfid_assignments (site_id, rfid_token, profile_id, vehicle_id)
values ('demo-site-klagenfurt', 'LK-5521', 'b0000001-0000-0000-0000-000000000003', 'd0000001-0000-0000-0000-000000000008');

-- 6. Charging Settings
insert into voltida_charging_settings (site_id, user_id, mode, buffer_charge_percent, departure_at, target_percent, updated_at)
values ('demo-site-klagenfurt', 'demo-user', 'SMART_ECO', 30, '2026-08-29T07:00:00Z', 80, now());
insert into voltida_charging_settings (site_id, user_id, mode, buffer_charge_percent, departure_at, target_percent, updated_at)
values ('demo-site-klagenfurt', 'user-anna-berger', 'PURE_SOLAR', 15, '2026-08-29T08:30:00Z', 90, now());
insert into voltida_charging_settings (site_id, user_id, mode, buffer_charge_percent, departure_at, target_percent, updated_at)
values ('demo-site-klagenfurt', 'user-max-wallner', 'FAST_GRID', 50, '2026-08-29T06:30:00Z', 85, now());

-- 7. Energy Readings (366 days: 2025-08-28 → 2026-08-28)
insert into voltida_energy_readings (site_id,reading_date,solar_kwh,consumption_kwh,grid_import_kwh,battery_discharge_kwh,gea_kwh,cost_eur,savings_eur,solar_share_percent,gea_share_percent,peak_kw,hourly,created_at)
values
('demo-site-klagenfurt','2025-08-28',83.6,124,52.6,10.4,61,32.48,13.85,49,49,7.1,'[0.3,0.2,0.2,0.2,0.3,0.6,1.3,2.4,2.7,2.3,2.2,1.5,1.7,1.4,1.8,2.4,3.3,4.6,4,3.4,2.9,1.9,1.1,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2025-08-29',83.6,105.2,43.7,9.7,51.8,27.23,11.76,49,49,5.3,'[0.2,0.2,0.2,0.2,0.2,0.6,1.1,1.9,2.3,2,1.7,1.4,1.2,1.2,1.6,1.8,2.4,3.7,4.2,3.1,2.1,1.4,1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2025-08-30',39.6,127,74.8,12.6,39.6,37.7,8.99,31,31,7.9,'[0.3,0.2,0.2,0.2,0.3,0.5,1.2,2.2,2.4,2.3,1.8,1.9,1.5,1.6,1.8,2.5,3,4.5,5,4.1,2.5,1.9,1.1,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2025-08-31',83.6,148.9,68.4,7.2,73.3,41.02,16.64,49,49,5.4,'[0.4,0.3,0.2,0.2,0.3,0.7,1.3,2.8,2.9,3,2.4,2.3,1.8,1.8,1.9,2.8,3.9,5.3,5.7,4.7,3.4,2.2,1.3,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-01',82.5,139.9,64.4,7.3,68.2,38.5,15.48,49,49,4.3,'[0.3,0.3,0.2,0.2,0.3,0.8,1.2,2.2,2.7,2.4,2.2,1.8,1.9,1.5,2.1,2.4,3.9,6,4.6,4,2.9,1.8,1.2,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-02',62.7,137.2,70.1,11.3,55.8,38.66,12.67,41,41,6.5,'[0.3,0.2,0.2,0.2,0.3,0.6,1.2,2.5,3.2,2.8,2.3,2.1,1.9,1.6,1.9,2.2,3.4,5.5,4.6,4.4,2.8,1.8,1.3,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-03',29.7,152.2,110.5,12,29.7,50.39,6.74,20,20,6.4,'[0.4,0.3,0.2,0.2,0.4,0.8,1.5,2.8,3.3,2.8,2.2,1.9,2.1,1.8,1.9,2.5,4.3,6.1,5.4,4.7,2.9,2.2,1.3,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-04',82.5,122.5,51.6,11.2,59.7,31.86,13.55,49,49,7.4,'[0.3,0.3,0.2,0.2,0.3,0.5,1.1,2.2,2.7,2.1,1.8,1.8,1.6,1.5,1.6,2.1,2.9,5,4.5,3.8,2.4,1.6,1,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-05',29.7,154.8,119.9,5.2,29.7,54.09,6.74,19,19,7.6,'[0.3,0.3,0.2,0.2,0.3,0.7,1.7,2.5,3.6,3,2.4,2.1,2.2,1.6,2.3,2.8,3.5,6.1,5,4.5,3.5,2.1,1.5,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-06',82.5,150.7,64.7,12.5,73.5,39.64,16.68,49,49,6.3,'[0.4,0.3,0.2,0.2,0.3,0.7,1.3,2.6,3.2,3.1,2.5,2.3,1.8,2,2.1,2.7,4.3,5.4,5.8,5,3.6,2.3,1.5,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-07',82.5,160.8,73,9.4,78.4,43.83,17.8,49,49,4.9,'[0.4,0.3,0.2,0.2,0.4,0.9,1.7,2.9,3.3,2.9,2.7,2.1,2,1.9,2.4,3,4.3,6.2,5.8,4.6,3.3,2.4,1.6,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-08',82.5,146.5,68.9,6.2,71.4,40.87,16.21,49,49,4.4,'[0.3,0.3,0.2,0.2,0.3,0.6,1.3,2.7,2.9,2.5,2.4,2.2,1.9,1.6,2.2,2.7,4.1,5.9,5.2,4.9,2.8,2,1.3,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-09',62.7,141.9,79.2,5,57.7,42.59,13.1,41,41,5.7,'[0.4,0.3,0.2,0.2,0.3,0.8,1.3,2.5,3.2,2.6,2.3,2.1,2,1.7,1.8,2.8,3.8,5,4.9,4,3.2,1.9,1.4,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-10',62.7,148.4,81.6,6.5,60.3,44.05,13.69,41,41,7.9,'[0.3,0.3,0.2,0.2,0.3,0.7,1.5,2.9,2.8,2.8,2.5,2.2,1.8,2,2.1,3,3.4,5.5,4.8,4.7,2.8,2.3,1.2,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-11',62.7,127.3,66.2,9.4,51.7,36.32,11.74,41,41,7.3,'[0.3,0.2,0.2,0.2,0.3,0.6,1.3,2.3,2.8,2.2,2.1,1.6,1.8,1.5,2,2.4,2.9,4.9,4.8,3.6,2.7,2,1.1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-12',29.7,144.9,104.8,10.4,29.7,48.05,6.74,20,20,5.7,'[0.4,0.3,0.2,0.2,0.3,0.7,1.3,2.5,2.8,2.4,2.4,2.2,1.9,1.8,1.8,2.4,3.5,6.4,5,4.9,3.3,2.1,1.1,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-13',62.7,137.3,73.4,8.1,55.8,39.95,12.67,41,41,7.5,'[0.3,0.3,0.2,0.2,0.3,0.7,1.3,2.7,3.1,2.7,2.1,1.8,2,1.8,2,2.5,3.4,5.4,4.7,4.1,3.1,1.8,1.2,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-14',29.7,137.4,101.4,6.3,29.7,46.61,6.74,22,22,6,'[0.3,0.3,0.2,0.2,0.3,0.6,1.3,2.4,2.8,2.5,2,1.7,1.8,1.5,1.7,2.3,3.8,6,5.1,3.9,2.6,2,1.4,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-15',82.5,142.9,67.6,5.6,69.7,40.04,15.82,49,49,7.1,'[0.3,0.3,0.2,0.2,0.3,0.6,1.3,2.8,3.3,2.4,2.1,1.8,1.8,1.8,2.1,2.7,4,5.9,4.6,4.1,3,2,1.2,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-16',29.7,140.2,102.3,8.2,29.7,47.01,6.74,21,21,7.9,'[0.3,0.3,0.2,0.2,0.3,0.7,1.3,2.3,3,2.4,2.3,1.7,1.9,1.9,2.2,2.4,3.4,6,5.4,4.8,3.3,2.2,1.3,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-17',29.7,145.3,110.6,5,29.7,50.32,6.74,20,20,4.5,'[0.3,0.3,0.2,0.2,0.3,0.7,1.6,2.3,2.8,2.8,2.1,2.3,1.8,1.9,2.1,2.4,4.1,5.5,5.4,4,3.1,2.1,1.2,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-18',82.5,123.8,51.6,11.8,60.4,31.99,13.71,49,49,4.4,'[0.3,0.2,0.2,0.2,0.3,0.6,1.3,2.2,2.7,2.2,2,1.7,1.8,1.5,2,2.4,3.3,5.1,4.8,3.8,2.4,1.6,1.1,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-19',82.5,130.9,60.2,6.9,63.8,36.01,14.48,49,49,7.7,'[0.3,0.2,0.2,0.2,0.3,0.7,1.3,2.6,2.5,2.7,1.9,1.7,1.6,1.7,1.7,2.2,3.6,5.2,5.2,4.3,2.6,1.8,1.2,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-20',62.7,141.5,78.3,5.7,57.5,42.2,13.05,41,41,5.8,'[0.3,0.3,0.2,0.2,0.3,0.7,1.4,2.6,3.2,2.6,2.3,2,1.8,1.9,1.9,2.7,3.4,5.4,5.5,4.2,3.3,1.8,1.3,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-21',82.5,161.3,72.6,10.1,78.6,43.71,17.84,49,49,7,'[0.4,0.3,0.3,0.2,0.3,0.7,1.7,2.5,3.8,3.1,2.8,2.5,2.3,1.7,2.2,2.8,4.2,6.9,5.2,5.5,3.4,2.5,1.6,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-22',29.7,136.4,100.8,5.9,29.7,46.37,6.74,22,22,7.2,'[0.3,0.2,0.2,0.2,0.3,0.7,1.3,2.3,2.9,2.9,2.2,1.7,1.8,1.8,2,2.6,3.7,5.4,4.5,3.9,3.1,1.9,1.2,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-23',82.5,159.7,75.4,6.4,77.9,44.67,17.68,49,49,6.4,'[0.3,0.3,0.2,0.2,0.4,0.7,1.6,3,3.3,3.2,2.3,2.4,2.2,2.1,2.2,3.2,4,6.8,5.2,5.3,3.4,2.1,1.3,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-24',82.5,158.2,75.4,5.7,77.1,44.51,17.5,49,49,4.7,'[0.3,0.3,0.2,0.2,0.3,0.7,1.5,2.8,3.2,2.9,2.6,2.2,2.2,1.7,2.3,2.8,4.1,6.3,5.1,4.7,3.7,2.5,1.5,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-25',62.7,140.3,71.8,11.5,57,39.56,12.94,41,41,7.8,'[0.3,0.3,0.2,0.2,0.3,0.6,1.3,2.7,2.8,2.6,2.5,1.9,1.6,1.5,2.2,2.8,3.9,5.2,4.8,4.2,2.8,2.1,1.3,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-26',62.7,119.2,64.9,5.8,48.5,35.17,11.01,41,41,4.5,'[0.3,0.2,0.2,0.2,0.2,0.6,1.1,1.9,2.5,2.1,1.8,1.6,1.5,1.3,1.7,2.1,2.9,5.1,3.9,3.3,2.8,1.6,1.1,0.6]'::jsonb,now())
on conflict (site_id, reading_date) do update set solar_kwh=excluded.solar_kwh, consumption_kwh=excluded.consumption_kwh, grid_import_kwh=excluded.grid_import_kwh, battery_discharge_kwh=excluded.battery_discharge_kwh, gea_kwh=excluded.gea_kwh, cost_eur=excluded.cost_eur, savings_eur=excluded.savings_eur, solar_share_percent=excluded.solar_share_percent, gea_share_percent=excluded.gea_share_percent, peak_kw=excluded.peak_kw, hourly=excluded.hourly;

insert into voltida_energy_readings (site_id,reading_date,solar_kwh,consumption_kwh,grid_import_kwh,battery_discharge_kwh,gea_kwh,cost_eur,savings_eur,solar_share_percent,gea_share_percent,peak_kw,hourly,created_at)
values
('demo-site-klagenfurt','2025-09-27',29.7,172.4,131.8,10.9,29.7,59,6.74,17,17,5,'[0.4,0.3,0.2,0.3,0.4,0.9,1.6,2.7,3.4,3.4,3.1,2.6,2.4,1.9,2.7,3.2,4.6,7.5,6.4,5.5,3.6,2.6,1.5,1]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-28',62.7,150.5,82.3,7,61.2,44.5,13.89,41,41,5.2,'[0.3,0.3,0.2,0.2,0.3,0.7,1.5,2.4,3.5,2.9,2.4,2.3,1.8,1.7,2.1,2.5,3.5,5.4,5.9,4.9,3.1,2.3,1.5,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-29',62.7,160.6,89.6,8.3,62.7,47.74,14.23,39,39,6.4,'[0.3,0.3,0.2,0.2,0.4,0.8,1.6,3.1,3.7,3,2.8,2.2,2.1,2.1,2.4,3,4.1,5.8,5.1,4.8,3,2.2,1.4,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2025-09-30',29.7,142.8,108,5.1,29.7,49.27,6.74,21,21,4.9,'[0.4,0.3,0.2,0.2,0.3,0.7,1.4,2.8,3.1,2.9,2.1,2.2,1.6,1.9,1.8,2.8,3.3,5.2,5.5,4.8,2.8,2.1,1.3,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-01',19.8,162.7,134.7,8.2,19.8,58.37,4.49,12,12,7.9,'[0.4,0.3,0.2,0.2,0.3,0.7,1.4,2.8,3.4,3,2.4,2.2,1.9,1.8,2.4,2.8,4.1,6.4,5.7,4.4,3.7,2.5,1.6,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-02',55,146.2,82.2,9.2,54.8,43.35,12.44,37,37,6.2,'[0.3,0.2,0.2,0.2,0.3,0.8,1.6,2.4,3.1,2.9,2.5,2.2,1.7,1.9,2.1,2.6,3.6,5.1,5.1,4.8,3.5,2.2,1.3,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-03',41.8,179.3,126,11.5,41.8,58.81,9.49,23,23,7.9,'[0.4,0.3,0.2,0.3,0.4,0.9,1.6,3.3,3.4,3.4,2.8,2.4,2.1,2.2,2.8,3.5,4.8,7.6,6.3,5.7,3.5,2.3,1.6,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-04',19.8,160.5,127.8,12.9,19.8,55.64,4.49,12,12,6.7,'[0.4,0.3,0.3,0.2,0.4,0.7,1.7,2.6,3.1,3.3,2.5,2.3,1.9,2.1,2.2,3.1,3.8,6.6,5.6,5.3,3.6,2.2,1.5,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-05',41.8,183.1,130.8,10.5,41.8,60.74,9.49,23,23,4.3,'[0.5,0.3,0.3,0.3,0.4,0.8,1.8,3.5,4.3,3.2,2.6,2.4,2.5,2.2,2.3,3.1,5.1,7.1,6.1,6.3,3.8,2.8,1.5,1.1]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-06',19.8,183.3,158.1,5.4,19.8,67.8,4.49,11,11,4.9,'[0.5,0.3,0.3,0.3,0.3,0.8,1.7,3.4,3.8,3.2,3.2,2.6,2.2,2.3,2.4,3.1,5.1,7.6,7.2,5.2,3.9,2.5,1.5,1]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-07',41.8,185.6,135.7,8.1,41.8,62.69,9.49,23,23,4.3,'[0.4,0.3,0.2,0.2,0.4,0.9,2,3.3,4.1,3.9,2.9,2.4,2.2,2.4,2.4,3,4.8,7.9,6.6,5.2,4.4,2.9,1.5,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-08',41.8,182.4,134.3,6.3,41.8,62.09,9.49,23,23,6.6,'[0.4,0.3,0.3,0.3,0.4,0.8,1.8,3.3,3.7,3.5,2.7,2.8,2.2,2.4,2.8,3.3,4.6,6.9,6.8,5.8,3.5,2.7,1.8,1]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-09',41.8,174.9,127.4,5.7,41.8,59.29,9.49,24,24,8,'[0.4,0.3,0.2,0.3,0.3,0.9,1.9,2.8,3.9,3.7,2.9,2.4,2.1,1.9,2.7,3.4,4,7.2,6,5.2,3.8,2.3,1.7,1]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-10',19.8,181.5,155.8,5.9,19.8,66.88,4.49,11,11,6,'[0.4,0.4,0.3,0.3,0.3,0.9,1.8,3.4,3.7,3.1,2.9,2.5,2.6,2.1,2.7,3.3,4.9,7.2,7.1,5,4.1,2.3,1.5,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-11',41.8,185.7,131.9,12,41.8,61.21,9.49,23,23,4.7,'[0.4,0.4,0.3,0.2,0.4,0.9,1.9,3.6,3.6,3.2,3,2.7,2.7,2.3,2.9,3.7,4.5,7.4,6.1,5.2,4.4,2.8,1.6,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-12',41.8,190.4,141.8,6.8,41.8,65.14,9.49,22,22,5.2,'[0.5,0.3,0.3,0.3,0.4,1,1.6,3,4.4,3.6,2.8,2.8,2.5,2.2,2.7,3.6,5,7.9,7.1,6.5,3.9,3,1.7,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-13',55,149.1,88.4,5.7,55,45.84,12.49,37,37,5.2,'[0.4,0.3,0.2,0.2,0.3,0.7,1.4,2.3,3.2,2.8,2.1,2.3,1.9,1.8,2.3,2.4,3.4,6.5,5.2,4.3,2.9,1.9,1.4,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-14',19.8,152.5,124.9,7.8,19.8,54.39,4.49,13,13,7.5,'[0.4,0.3,0.2,0.2,0.3,0.8,1.4,2.6,3.1,2.9,2.4,2,2.1,2,2,2.4,3.6,6.4,5.9,5.2,3.1,2.4,1.5,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-15',41.8,157.8,108.8,7.2,41.8,51.78,9.49,26,26,7.1,'[0.4,0.3,0.2,0.2,0.3,0.8,1.7,2.7,3.1,2.7,2.3,2.2,2.2,1.9,2,3.1,3.8,6.5,5.9,4.3,3.3,2.4,1.4,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-16',41.8,150.7,99.6,9.3,41.8,48.08,9.49,28,28,6.8,'[0.3,0.3,0.2,0.2,0.3,0.6,1.3,2.7,3.4,2.8,2.4,1.9,2,1.6,2,2.8,4.2,6.3,5.6,4.4,3.2,2.1,1.3,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-17',41.8,146.7,94.5,10.4,41.8,46.04,9.49,28,28,6.2,'[0.3,0.3,0.2,0.2,0.3,0.7,1.6,2.6,3.3,3,2.2,2.1,1.8,1.8,2.2,3,3.9,5.9,4.8,4.9,3.2,2.2,1.2,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-18',19.8,174.7,144.6,10.3,19.8,62.41,4.49,11,11,5,'[0.4,0.3,0.2,0.3,0.4,0.9,1.9,2.8,3.6,3.3,2.6,2.5,2.1,2,2.7,2.8,4.8,6.5,6.9,4.8,3.7,2.7,1.4,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-19',41.8,173,125.3,5.9,41.8,58.44,9.49,24,24,5.2,'[0.4,0.3,0.3,0.3,0.4,0.9,1.8,3.4,3.9,3.4,2.6,2.5,2.1,2.1,2.6,3.4,4.8,7.2,6.4,5.9,3.5,2.2,1.6,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-20',55,139.1,79.3,7.6,52.2,41.69,11.85,38,38,6.8,'[0.3,0.2,0.2,0.2,0.3,0.6,1.2,2.2,2.7,2.8,2.1,1.8,1.6,1.7,1.9,2.7,3.5,5.9,4.9,4.6,3.2,1.9,1.2,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-21',19.8,141.6,109.4,12.4,19.8,48.18,4.49,14,14,4.3,'[0.3,0.2,0.2,0.2,0.3,0.7,1.4,2.5,3.1,2.5,2.5,2,1.7,1.6,2.2,2.5,3.3,6,4.6,4.3,3.3,2.1,1.2,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-22',41.8,138.6,87.6,9.2,41.8,43.22,9.49,30,30,5.5,'[0.3,0.3,0.2,0.2,0.3,0.7,1.4,2.5,3.1,2.5,2.3,2,1.8,1.6,2.1,2.5,3.3,5.8,5.4,3.8,3,2,1.2,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-23',55,181.8,120.4,6.4,55,58.81,12.49,30,30,6.7,'[0.4,0.3,0.3,0.3,0.4,0.9,1.7,3.5,3.7,3.5,3.1,2.5,2.1,2.2,2.4,3.3,4.3,6.6,7.2,5.2,3.8,2.4,1.5,1.1]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-24',41.8,142.2,90.4,10,41.8,44.37,9.49,29,29,7,'[0.3,0.3,0.2,0.2,0.3,0.7,1.4,2.3,2.7,3,2.5,2.1,1.7,1.7,2,2.8,4.1,5.5,4.6,4.1,2.9,1.8,1.3,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-25',19.8,180.7,154.4,6.5,19.8,66.32,4.49,11,11,6.5,'[0.5,0.3,0.3,0.2,0.4,0.8,1.6,3,3.9,3.3,2.8,2.8,2.2,2.3,2.8,3.5,4.6,7.1,6.9,5.5,3.6,2.3,1.6,1]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-26',19.8,182.6,155.5,7.3,19.8,66.78,4.49,11,11,5.7,'[0.5,0.3,0.3,0.3,0.4,0.9,1.6,3.5,3.9,3.3,2.9,2.7,2.4,2.4,2.4,3.1,4.7,7.3,6.6,5.6,3.4,2.4,1.6,0.9]'::jsonb,now())
on conflict (site_id, reading_date) do update set solar_kwh=excluded.solar_kwh, consumption_kwh=excluded.consumption_kwh, grid_import_kwh=excluded.grid_import_kwh, battery_discharge_kwh=excluded.battery_discharge_kwh, gea_kwh=excluded.gea_kwh, cost_eur=excluded.cost_eur, savings_eur=excluded.savings_eur, solar_share_percent=excluded.solar_share_percent, gea_share_percent=excluded.gea_share_percent, peak_kw=excluded.peak_kw, hourly=excluded.hourly;

insert into voltida_energy_readings (site_id,reading_date,solar_kwh,consumption_kwh,grid_import_kwh,battery_discharge_kwh,gea_kwh,cost_eur,savings_eur,solar_share_percent,gea_share_percent,peak_kw,hourly,created_at)
values
('demo-site-klagenfurt','2025-10-27',41.8,156.3,103.1,11.4,41.8,49.53,9.49,27,27,4.4,'[0.4,0.3,0.2,0.2,0.3,0.8,1.4,2.5,3.3,3.2,2.6,2.2,1.8,2,2,2.8,4.3,6.8,6.1,4.3,2.9,2.2,1.3,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-28',41.8,172.6,119.7,11.1,41.8,56.25,9.49,24,24,5.9,'[0.4,0.3,0.3,0.2,0.4,0.8,1.5,3.4,3.7,3.2,2.7,2.5,2.4,2.2,2.7,3.2,4.7,6.8,6.5,5.4,3.8,2.3,1.7,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-29',41.8,148,100.6,5.6,41.8,48.43,9.49,28,28,6.3,'[0.4,0.2,0.2,0.2,0.3,0.8,1.3,2.7,3.1,3.1,2.3,1.9,2,1.6,2.1,2.9,3.9,6.4,5.9,4.4,3.2,1.9,1.2,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-30',55,162.4,97.5,9.9,55,49.59,12.49,34,34,6.8,'[0.4,0.3,0.3,0.3,0.3,0.8,1.5,2.7,3.4,3.1,2.3,2.2,2.1,2,2.2,2.7,4,7.1,6.2,4.8,3.3,2.2,1.6,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-10-31',19.8,162.2,136.7,5.7,19.8,59.14,4.49,12,12,7.2,'[0.3,0.3,0.2,0.2,0.3,0.7,1.6,2.9,3.5,3.2,2.7,2.1,2.3,1.9,2.4,2.8,3.8,7,5.4,5,3.5,2.3,1.4,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-01',34.9,207,166.3,5.8,34.9,73.82,7.92,17,17,6.6,'[0.5,0.4,0.3,0.3,0.5,1,2,4,4.4,3.5,3.2,2.8,2.5,2.5,2.7,3.8,5.5,7.7,7.5,6.7,3.9,2.7,1.6,1.2]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-02',34.9,185.1,141.3,8.9,34.9,63.74,7.92,19,19,6.4,'[0.4,0.4,0.3,0.3,0.4,0.8,1.6,2.9,4.3,3.5,3.3,2.7,2.6,2.1,2.6,3.4,5.1,7.6,6.1,5.9,3.5,2.4,1.6,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-03',26.5,192.3,159.4,6.4,26.5,69.54,6.02,14,14,5.5,'[0.4,0.4,0.3,0.3,0.4,1,2,3.3,4,4,3.1,3,2.6,2.3,2.8,3.6,5.2,8.1,6.7,6.3,4.4,2.7,1.7,1.1]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-04',34.9,164.7,122.1,7.7,34.9,55.94,7.92,21,21,7.7,'[0.4,0.3,0.3,0.2,0.3,0.7,1.7,2.7,3.5,3.2,2.6,2.1,2.3,2.1,2.4,2.8,4.4,6.1,5.3,5.4,3.1,2.5,1.5,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-05',12.6,202.4,182.2,7.6,12.6,76.31,2.86,6,6,4.4,'[0.5,0.3,0.3,0.3,0.4,1,2,4,3.9,3.6,3,2.9,2.8,2.4,2.9,3.8,4.6,8.4,6.9,6.5,4.3,3,1.7,1.1]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-06',26.5,164.6,126.8,11.3,26.5,56.41,6.02,16,16,7.2,'[0.3,0.3,0.2,0.3,0.3,0.7,1.4,2.9,3.4,3.4,2.5,2.1,2.1,2,2.4,3.1,3.8,6.4,6.3,4.7,3.8,2.3,1.4,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-07',26.5,172.7,140,6.2,26.5,61.68,6.02,15,15,4.7,'[0.4,0.4,0.3,0.3,0.4,0.9,1.8,3.1,3.5,3.4,2.7,2.2,2.2,2,2.5,3.4,4.6,7,5.7,4.9,3.6,2.6,1.7,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-08',26.5,169.2,133.8,8.9,26.5,59.21,6.02,16,16,6.4,'[0.4,0.3,0.3,0.3,0.3,0.9,1.7,2.9,3.2,3.2,2.9,2.1,1.9,2.1,2.4,3.3,3.9,6.8,5.9,4.7,3.4,2.4,1.4,1]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-09',26.5,183.1,146.9,9.7,26.5,64.52,6.02,14,14,7.4,'[0.4,0.4,0.3,0.2,0.4,0.8,1.7,3.1,4.1,3.3,3,2.7,2.4,2.2,2.6,3.4,4.2,6.3,7.3,5.7,3.8,2.7,1.5,1]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-10',34.9,165.7,122.8,8,34.9,56.23,7.92,21,21,7.6,'[0.4,0.3,0.2,0.3,0.4,0.9,1.7,2.9,3.6,2.9,2.7,2.4,2.3,1.8,2.5,2.8,4,5.9,5.4,5.6,3.6,2.3,1.7,1]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-11',26.5,203.7,170.4,6.8,26.5,74,6.02,13,13,5.4,'[0.5,0.4,0.3,0.3,0.4,1,2.2,3.4,4.8,3.6,3.1,2.6,2.6,2.7,3,4,5.7,7.7,7,6.7,4.2,3.1,1.8,1]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-12',26.5,204.4,165.7,12.2,26.5,72.18,6.02,13,13,4.6,'[0.5,0.4,0.3,0.3,0.4,1.1,1.8,3.8,4.5,3.8,3.1,3.2,2.5,2.7,3,3.3,4.9,8.9,6.8,5.7,3.9,3.2,1.9,1.2]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-13',34.9,200.6,155.7,10,34.9,69.59,7.92,17,17,6,'[0.5,0.4,0.3,0.3,0.5,0.9,2,3.3,4.4,3.8,3.1,2.5,2.8,2.3,2.6,3.9,4.7,8.7,7.4,5.7,4.5,2.9,1.8,1]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-14',26.5,165,126.9,11.6,26.5,56.45,6.02,16,16,5.2,'[0.4,0.3,0.3,0.2,0.3,0.7,1.6,2.6,3.8,3,2.6,2.6,2.2,1.8,2.5,3,4.2,7.1,5.7,5.4,3.2,2.2,1.4,1]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-15',26.5,215.7,179.5,9.7,26.5,77.73,6.02,12,12,5.8,'[0.5,0.4,0.3,0.3,0.4,1,2.3,3.9,5.1,4.2,3.7,3,2.7,2.8,2.8,4,5.3,8.3,7,6.6,4.5,3.3,2.2,1.3]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-16',12.6,216,194.3,9.1,12.6,81.24,2.86,6,6,6.2,'[0.5,0.4,0.3,0.3,0.5,1.1,1.9,4.1,5.1,4.3,3.6,2.7,3.1,2.8,3.4,4.1,5.3,7.7,7.5,6.9,5.1,3,2.1,1.2]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-17',26.5,201.1,163.2,11.4,26.5,71.15,6.02,13,13,7.6,'[0.4,0.3,0.3,0.3,0.4,1,2.1,3.6,4.2,3.5,3.6,3.1,2.3,2.3,2.5,3.2,5.4,7.2,6.6,6.7,4,2.7,1.9,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-18',26.5,197.3,159.4,11.4,26.5,69.61,6.02,13,13,4.8,'[0.4,0.3,0.3,0.3,0.4,1,2,3.7,4.2,3.7,3.1,2.8,2.4,2.3,2.9,3.7,5.5,7.7,6.5,6.3,3.7,3.1,1.7,1.2]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-19',12.6,157.5,135.9,9,12.6,57.58,2.86,8,8,6.1,'[0.4,0.3,0.2,0.2,0.3,0.8,1.4,3,3.7,3.3,2.5,2.2,2.2,2,2.4,2.8,3.8,5.5,6.2,5,3,2.1,1.4,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-20',34.9,172.6,128.9,8.8,34.9,58.72,7.92,20,20,4.3,'[0.4,0.4,0.2,0.2,0.3,0.9,1.7,2.9,3.3,3.6,2.8,2.4,2.1,2,2.5,3.5,4.4,6.4,5.8,5.4,3.4,2.6,1.5,1]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-21',26.5,172.5,136.4,9.6,26.5,60.27,6.02,15,15,4.4,'[0.4,0.3,0.2,0.3,0.4,0.8,1.8,3.4,3.9,3.5,2.6,2.1,2,2.2,2.3,3.4,4.5,7,6.5,5.8,3.3,2.3,1.5,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-22',12.6,213,192.1,8.3,12.6,80.33,2.86,6,6,4.9,'[0.5,0.4,0.3,0.3,0.4,1.1,2.1,3.9,4.8,3.7,3.5,3.2,2.9,2.8,2.8,3.5,5.8,7.4,8.3,7.2,4.1,3.3,1.8,1.1]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-23',26.5,208.5,169.5,12.5,26.5,73.72,6.02,13,13,4.5,'[0.5,0.3,0.3,0.3,0.5,1,2.1,4,4.6,4.4,3.6,3,3,2.3,2.7,3.6,5.2,8.6,8.2,6.4,4.1,2.9,2,1.1]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-24',26.5,199.2,165.9,6.8,26.5,72.18,6.02,13,13,4.4,'[0.4,0.4,0.3,0.3,0.4,0.9,2.1,3.5,4.7,3.6,2.9,2.8,2.7,2.1,2.6,3.2,5.7,8.5,6.6,5.6,4,3.1,2,1]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-25',26.5,156.7,120.6,9.6,26.5,53.87,6.02,17,17,7.2,'[0.4,0.3,0.2,0.2,0.3,0.7,1.4,2.8,3.3,3.1,2.2,2.3,1.8,1.9,2.4,2.6,4.1,6.3,5.9,4.9,3.2,2.2,1.3,0.7]'::jsonb,now())
on conflict (site_id, reading_date) do update set solar_kwh=excluded.solar_kwh, consumption_kwh=excluded.consumption_kwh, grid_import_kwh=excluded.grid_import_kwh, battery_discharge_kwh=excluded.battery_discharge_kwh, gea_kwh=excluded.gea_kwh, cost_eur=excluded.cost_eur, savings_eur=excluded.savings_eur, solar_share_percent=excluded.solar_share_percent, gea_share_percent=excluded.gea_share_percent, peak_kw=excluded.peak_kw, hourly=excluded.hourly;

insert into voltida_energy_readings (site_id,reading_date,solar_kwh,consumption_kwh,grid_import_kwh,battery_discharge_kwh,gea_kwh,cost_eur,savings_eur,solar_share_percent,gea_share_percent,peak_kw,hourly,created_at)
values
('demo-site-klagenfurt','2025-11-26',26.5,193.1,158.8,7.8,26.5,69.31,6.02,14,14,6.3,'[0.4,0.4,0.3,0.3,0.4,0.8,1.8,3.1,3.8,4,3.2,2.7,2.6,2.3,3,3.9,4.5,7.8,7.5,5.3,4.4,2.6,1.6,1.1]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-27',26.5,160.5,125,9,26.5,55.64,6.02,17,17,4.3,'[0.4,0.3,0.2,0.2,0.3,0.8,1.6,2.5,3.5,2.8,2.5,2.5,1.9,1.8,2.3,3.1,4.3,5.6,6,4.8,3.6,2.3,1.5,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-28',26.5,183.2,148.3,8.4,26.5,65.07,6.02,14,14,5.8,'[0.5,0.4,0.3,0.3,0.4,0.9,1.7,3.3,4.1,3.2,3,2.4,2.7,2.4,2.9,3.3,4.5,7.6,6.1,6,4,2.5,1.5,1]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-29',34.9,220.5,175.9,9.7,34.9,77.76,7.92,16,16,7.4,'[0.6,0.4,0.3,0.3,0.4,0.9,2,3.6,4.2,4.2,3.7,3.1,2.8,2.4,3.3,3.9,6.1,8.6,7.2,7.5,4.6,3,2.2,1.2]'::jsonb,now()),
('demo-site-klagenfurt','2025-11-30',12.6,174.8,151.9,10.3,12.6,64.08,2.86,7,7,6.4,'[0.4,0.3,0.2,0.3,0.3,0.9,1.6,3.2,3.5,3.2,3.1,2.6,2.3,2.3,2.4,3.4,4.9,7.2,5.6,5.6,3.7,2.7,1.7,1]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-01',20.9,195.3,164.9,9.5,20.9,70.81,4.74,11,11,5.5,'[0.4,0.3,0.3,0.3,0.4,1,2,3.2,4.2,3.8,3,2.5,2.4,2.1,3,3.2,5.1,7.4,6.5,6.3,4.2,2.9,1.6,1]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-02',20.9,186.9,157.9,8.1,20.9,67.96,4.74,11,11,7.9,'[0.4,0.4,0.3,0.3,0.4,0.9,1.8,3,3.6,3.9,3.1,2.6,2.5,2.3,2.6,3.2,4.9,8.2,7.5,5.4,3.6,2.9,1.8,1.1]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-03',20.9,176.1,146.9,8.3,20.9,63.51,4.74,12,12,6.2,'[0.5,0.4,0.3,0.2,0.3,0.9,1.6,3.1,4.2,3,3.1,2.7,2.4,2.2,2.3,3.3,4.5,6.6,5.7,5.2,3.8,2.2,1.7,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-04',27.5,181.7,141.7,12.5,27.5,62.64,6.24,15,15,6.1,'[0.4,0.3,0.2,0.3,0.4,0.8,1.6,3.1,3.7,3.4,2.8,2.8,2.3,2.4,2.4,3.5,5,7.3,7,6.1,4.1,2.6,1.6,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-05',20.9,172.3,139.4,12,20.9,60.52,4.74,12,12,5,'[0.4,0.3,0.3,0.3,0.3,0.9,1.5,3,3.5,3.5,2.5,2.3,2.3,2.3,2.2,3.3,4.9,6.2,5.9,5.8,3.4,2.5,1.4,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-06',20.9,183.7,154.9,7.9,20.9,66.74,4.74,11,11,5.7,'[0.4,0.4,0.3,0.3,0.4,0.8,1.9,2.9,4.1,3.4,3.1,2.5,2.6,2.1,2.6,3.1,5.1,6.9,6.2,5.6,3.9,2.5,1.6,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-07',9.9,218.3,197.9,10.5,9.9,82.24,2.25,5,5,4.6,'[0.5,0.4,0.3,0.3,0.4,1.1,2.1,4.3,4.6,4.5,3.3,3.2,2.8,2.5,3,4.1,6.1,8,8.3,7,4.5,2.7,2.2,1.3]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-08',20.9,183.5,151.1,11.5,20.9,65.25,4.74,11,11,4.8,'[0.5,0.4,0.3,0.3,0.4,0.8,1.7,3.2,3.5,3.9,2.6,2.6,2.2,2.2,2.9,3.2,4.6,7.2,6.1,6,4.4,2.7,1.5,1.1]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-09',27.5,164.8,125.8,11.5,27.5,56.18,6.24,17,17,6.5,'[0.4,0.3,0.3,0.2,0.3,0.8,1.7,2.8,3.9,2.9,2.9,2.2,2.2,2.1,2.1,3.1,4.4,6.6,5.3,4.5,3.8,2.5,1.4,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-10',27.5,190.8,153.7,9.6,27.5,67.45,6.24,14,14,7.8,'[0.4,0.4,0.3,0.2,0.4,0.8,1.8,3.2,4,3.9,3,2.6,2.5,2.4,2.8,3.2,5.3,7,7.5,6,3.7,2.6,1.8,1.1]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-11',9.9,159.5,138.7,10.9,9.9,58.27,2.25,6,6,4.3,'[0.4,0.3,0.2,0.2,0.3,0.8,1.4,3.1,3.4,3.3,2.3,2.1,2.2,1.7,2.3,2.8,3.8,6.7,5.3,5.1,3.5,2.1,1.3,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-12',20.9,179.2,149.8,8.5,20.9,64.68,4.74,12,12,4.7,'[0.5,0.3,0.3,0.3,0.4,0.8,1.6,2.9,3.6,3.2,2.9,2.5,2.4,2.2,2.6,3.4,4.7,7.6,5.7,5.6,3.6,2.6,1.7,1]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-13',9.9,194.1,172.2,12,9.9,71.85,2.25,5,5,8,'[0.5,0.3,0.3,0.3,0.4,0.9,1.8,3.5,3.7,3.2,3,2.5,2.7,2.4,2.6,3.9,4.7,8.2,6.3,6.3,3.9,3,1.9,1.1]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-14',20.9,177.5,146.8,9.8,20.9,63.49,4.74,12,12,5.6,'[0.5,0.3,0.3,0.3,0.4,0.9,1.7,3.2,3.5,3.2,3.2,2.7,2.1,2.3,2.6,3.5,4.6,7,7.1,5.9,3.5,2.5,1.7,1]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-15',9.9,203.6,182.5,11.2,9.9,76.01,2.25,5,5,6.5,'[0.4,0.3,0.3,0.3,0.5,0.9,2.1,3.3,3.9,3.6,3.6,2.8,2.6,2.6,2.8,3.7,5.2,7.3,6.7,5.9,4.6,2.6,1.8,1]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-16',9.9,159.4,143.3,6.2,9.9,60.06,2.25,6,6,7,'[0.4,0.3,0.2,0.3,0.3,0.8,1.6,2.5,3.6,2.8,2.6,2.1,2,1.7,2.2,2.5,3.6,6.5,6.3,4.6,3.7,2.2,1.4,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-17',20.9,186.2,159.8,5.5,20.9,68.69,4.74,11,11,7.6,'[0.4,0.4,0.2,0.2,0.4,0.9,1.6,2.9,4.1,3.5,2.8,2.7,2.2,2,3,3,5.1,7.2,7.4,5.2,3.9,2.6,1.8,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-18',27.5,204.9,165.7,11.7,27.5,72.35,6.24,13,13,5.3,'[0.5,0.4,0.3,0.3,0.5,1.1,1.9,3.8,4.3,3.7,3,2.9,2.5,2.4,3.2,3.3,5.1,7.6,6.9,6.5,4.9,3.1,2,1.2]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-19',20.9,161.1,135.2,5,20.9,58.72,4.74,13,13,6.6,'[0.4,0.3,0.3,0.3,0.3,0.8,1.7,2.7,3.4,3.2,2.5,2.4,2.1,1.8,2.3,2.9,4.4,6.3,6.3,4.5,3.5,2.3,1.4,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-20',9.9,198.5,181.2,7.4,9.9,75.43,2.25,5,5,5.3,'[0.5,0.4,0.3,0.3,0.4,0.9,1.7,3.6,4.7,4.1,3.4,2.6,2.3,2.3,2.9,3.3,5.2,7.8,6.9,5.5,3.9,2.5,1.9,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-21',9.9,199.1,182.7,6.5,9.9,76.02,2.25,5,5,7.8,'[0.5,0.4,0.3,0.3,0.4,1,1.9,3.8,4.5,3.6,3.3,2.8,2.5,2.2,3.1,3.6,5.4,8.4,6.5,5.4,4.1,3,2,1.2]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-22',20.9,204.6,176,7.7,20.9,75.28,4.74,10,10,7.9,'[0.5,0.4,0.3,0.3,0.5,1,1.9,4,4.3,3.8,3.4,3.1,2.8,2.6,2.9,3.9,5.2,8.7,7.3,5.7,4.6,2.6,1.7,1.1]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-23',20.9,177.8,147.5,9.4,20.9,63.77,4.74,12,12,5.6,'[0.4,0.4,0.3,0.3,0.4,0.9,1.5,3.3,3.9,3.6,2.8,2.4,2.4,2.4,2.3,2.9,4.9,7.1,6.7,5.4,3.7,2.7,1.7,1]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-24',20.9,209.7,179.2,9.6,20.9,76.61,4.74,10,10,7.7,'[0.4,0.4,0.3,0.3,0.4,1,2,3.5,4.4,4,3.6,2.8,2.9,2.4,2.8,3.8,4.8,7.6,8.3,6,4.1,3.2,1.7,1.1]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-25',9.9,176.3,160.1,6.3,9.9,66.86,2.25,6,6,7.3,'[0.4,0.3,0.2,0.3,0.4,0.9,1.6,3.4,3.9,3.1,2.9,2.8,2.3,2.1,2.4,3.2,4.3,6.4,7,5.3,3.6,2.5,1.5,0.9]'::jsonb,now())
on conflict (site_id, reading_date) do update set solar_kwh=excluded.solar_kwh, consumption_kwh=excluded.consumption_kwh, grid_import_kwh=excluded.grid_import_kwh, battery_discharge_kwh=excluded.battery_discharge_kwh, gea_kwh=excluded.gea_kwh, cost_eur=excluded.cost_eur, savings_eur=excluded.savings_eur, solar_share_percent=excluded.solar_share_percent, gea_share_percent=excluded.gea_share_percent, peak_kw=excluded.peak_kw, hourly=excluded.hourly;

insert into voltida_energy_readings (site_id,reading_date,solar_kwh,consumption_kwh,grid_import_kwh,battery_discharge_kwh,gea_kwh,cost_eur,savings_eur,solar_share_percent,gea_share_percent,peak_kw,hourly,created_at)
values
('demo-site-klagenfurt','2025-12-26',9.9,161.1,143.9,7.3,9.9,60.32,2.25,6,6,7.9,'[0.4,0.3,0.3,0.3,0.3,0.8,1.7,2.8,3.3,2.9,2.5,2.1,2.1,1.8,2.6,2.8,4.4,5.6,5.2,4.7,3.1,2.1,1.6,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-27',9.9,218.6,196.8,11.9,9.9,81.81,2.25,5,5,7.2,'[0.5,0.4,0.3,0.3,0.5,1.1,2.2,3.7,4.4,4.2,3.2,3.4,3,2.4,3.1,4.1,6.2,8.5,7.2,7.3,4.7,3.1,2.1,1.1]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-28',20.9,200.4,174.3,5.2,20.9,74.56,4.74,10,10,4.9,'[0.4,0.4,0.3,0.3,0.4,0.9,2.1,3.2,4.7,3.8,3.4,3,2.9,2.2,2.9,3.2,5.5,7.1,6.9,6.4,4.1,2.9,1.8,1.1]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-29',9.9,205,186.2,8.9,9.9,77.47,2.25,5,5,5.8,'[0.4,0.3,0.3,0.3,0.5,0.9,1.9,3.4,4.6,3.9,3.4,3,2.8,2.3,2.8,4.1,4.9,8.9,7.6,6.2,4.1,2.7,1.8,1.1]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-30',20.9,188.5,161.1,6.5,20.9,69.23,4.74,11,11,7.3,'[0.4,0.3,0.3,0.3,0.4,0.9,1.6,3.1,4.4,3.9,3.2,2.5,2.6,2.1,2.6,3.1,5,6.9,6.9,5.5,3.5,2.5,1.5,1.1]'::jsonb,now()),
('demo-site-klagenfurt','2025-12-31',20.9,207.2,178.5,7.8,20.9,76.3,4.74,10,10,7,'[0.4,0.4,0.3,0.3,0.4,1,1.9,3.3,4.8,3.9,3.1,2.8,2.5,2.3,3.2,3.9,5.2,7.3,6.6,7,4.8,2.8,1.8,1.1]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-01',26.5,160.9,127.2,7.2,26.5,56.51,6.02,16,16,6.6,'[0.4,0.3,0.2,0.3,0.4,0.7,1.5,3.2,3.7,3.1,2.7,2.3,2.1,2.1,2.1,3,4.1,6,5.9,4.4,3.6,2.1,1.5,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-02',12.6,205.5,186,6.9,12.6,77.84,2.86,6,6,5.5,'[0.5,0.4,0.3,0.3,0.5,0.9,1.9,3.5,4.4,4.3,3.5,2.6,2.9,2.5,3,3.8,4.7,7.7,7.9,6.1,4.2,3,1.7,1]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-03',26.5,209.3,174.5,8.3,26.5,75.68,6.02,13,13,7.2,'[0.5,0.4,0.3,0.3,0.4,0.9,2.1,3.7,4.4,4.4,3.4,2.9,2.9,2.4,3.3,4,6,8.6,7.5,7,4.2,3.1,1.7,1.2]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-04',12.6,212.9,189.5,10.8,12.6,79.32,2.86,6,6,7.8,'[0.5,0.4,0.3,0.3,0.4,1.1,2,3.3,4.6,3.9,3.1,3.1,2.4,2.7,2.9,4.2,6.1,8.4,7.7,6.1,4.1,2.7,1.9,1.2]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-05',34.9,152.2,106.8,10.5,34.9,49.79,7.92,23,23,4.5,'[0.3,0.3,0.2,0.2,0.3,0.7,1.4,2.8,3.5,3.2,2.3,2.1,2.2,1.7,2,2.4,3.5,5.9,5,4.3,3.4,2,1.4,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-06',26.5,179.1,143.3,9.3,26.5,63.06,6.02,15,15,6.5,'[0.5,0.3,0.3,0.3,0.4,0.9,1.8,3.1,3.7,3.3,2.9,2.6,2.1,2.4,2.8,3.2,4.4,7.8,6.7,5.7,4.3,2.8,1.6,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-07',26.5,191.3,155.5,9.3,26.5,68,6.02,14,14,7.1,'[0.5,0.4,0.3,0.3,0.4,1,1.8,3.3,4.3,4,3.1,2.8,2.5,2.2,2.6,3.7,4.5,6.9,7.6,5.9,4.2,2.7,1.9,1.1]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-08',26.5,163.5,130.9,6.1,26.5,57.99,6.02,16,16,5.7,'[0.4,0.3,0.3,0.3,0.3,0.9,1.5,3.2,3.4,3,2.6,2.4,2.2,1.9,2.5,2.6,4.3,7,5.4,4.4,3.8,2.2,1.5,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-09',12.6,198.7,174.4,11.7,12.6,73.22,2.86,6,6,7.3,'[0.4,0.3,0.3,0.3,0.5,1,2,3.8,3.9,3.8,3,3,2.7,2.6,3,3.6,4.9,8,7.2,6.1,4.5,2.9,1.9,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-10',26.5,175.2,137.9,10.8,26.5,60.9,6.02,15,15,6.7,'[0.4,0.3,0.3,0.3,0.4,0.8,1.7,3.2,3.6,3.6,2.9,2.6,2.5,2.1,2.2,3,4.8,7.2,6.6,5.4,4.1,2.4,1.5,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-11',26.5,200.8,163.6,10.7,26.5,71.3,6.02,13,13,5,'[0.4,0.4,0.3,0.3,0.4,0.9,2,3.2,4.7,4,3,3.1,2.7,2.3,2.6,3.8,5,7.2,6.7,6.6,4.2,2.6,1.8,1.2]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-12',34.9,155.8,110,10.9,34.9,51.09,7.92,22,22,6.8,'[0.4,0.3,0.2,0.2,0.4,0.7,1.5,2.5,3.5,2.8,2.7,2.3,2.2,1.7,2.4,2.7,4.1,6,5.6,5.3,2.9,2.4,1.6,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-13',34.9,183.1,139.4,8.8,34.9,62.97,7.92,19,19,6.3,'[0.4,0.3,0.3,0.3,0.4,0.9,1.7,3.1,4.4,3.5,2.7,2.8,2.2,2.3,2.6,3.1,4.7,6.3,6.2,6.2,4.1,2.5,1.8,1]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-14',12.6,199.5,180.5,6.4,12.6,75.61,2.86,6,6,5.3,'[0.5,0.3,0.3,0.3,0.4,0.9,1.8,3.2,4,3.5,3.1,2.8,2.3,2.3,2.9,4,5.5,7.5,7.8,5.8,4.2,3.1,1.6,1.2]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-15',26.5,160.9,128.6,5.8,26.5,57.05,6.02,16,16,6.3,'[0.3,0.3,0.2,0.3,0.3,0.8,1.7,2.9,3.3,2.8,2.3,2.4,2.3,2,2.2,2.7,3.7,5.8,5.5,5.3,3.7,2.4,1.4,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-16',26.5,190,151.1,12.4,26.5,66.27,6.02,14,14,4.8,'[0.4,0.3,0.3,0.3,0.4,0.9,1.7,3.3,4.1,3.6,3.1,2.6,2.6,2.2,2.6,3.6,4.6,8.1,7.6,5.8,3.8,2.8,1.6,1]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-17',26.5,183.7,151.2,6,26.5,66.21,6.02,14,14,5,'[0.5,0.3,0.3,0.2,0.4,0.8,1.9,3,3.5,3.7,3.1,2.5,2.2,2.2,2.6,2.9,4.9,6.4,6.2,5.4,4.2,2.8,1.7,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-18',26.5,187,153,7.5,26.5,66.96,6.02,14,14,7.9,'[0.5,0.4,0.3,0.3,0.4,1,1.7,3,4,3.5,2.8,2.9,2.7,2.4,2.9,3.3,4.3,6.7,7.3,6.2,3.8,2.7,1.8,1.1]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-19',26.5,167.2,128.2,12.5,26.5,56.99,6.02,16,16,5.2,'[0.4,0.3,0.2,0.3,0.3,0.7,1.4,2.8,3.5,3.1,3,2.4,2,2,2.3,2.8,3.8,7.3,5.4,5,3.7,2.3,1.6,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-20',34.9,182.5,139.6,8,34.9,63.04,7.92,19,19,7.8,'[0.4,0.3,0.3,0.3,0.4,0.9,1.8,3,4.3,3.4,3,2.5,2.3,2.4,2.6,3.6,4.1,6.5,6.4,5.3,3.8,2.4,1.7,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-21',26.5,172.7,139.2,7,26.5,61.36,6.02,15,15,5.4,'[0.4,0.3,0.3,0.2,0.3,0.8,1.8,3.1,4,3.1,2.6,2.2,2,2.2,2.5,3.1,4.8,7.2,6.1,5.2,3.5,2.4,1.5,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-22',34.9,197.9,151.4,11.6,34.9,67.87,7.92,18,18,7.8,'[0.5,0.3,0.3,0.3,0.4,1,1.8,3.7,4.1,4.1,3.3,3.1,2.7,2.3,3.1,3.2,4.6,7.4,6.6,6.2,4.6,2.8,1.8,1]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-23',12.6,199.6,180.5,6.5,12.6,75.61,2.86,6,6,6.4,'[0.5,0.3,0.3,0.3,0.4,1,2,3.6,4.5,3.9,3.4,2.6,2.8,2.3,2.7,3.7,5,7.4,7.6,6.7,4.1,2.9,2,1]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-24',26.5,209.1,174,8.6,26.5,75.48,6.02,13,13,5.4,'[0.5,0.4,0.3,0.3,0.5,0.9,2.2,3.7,4.1,4.1,3.7,2.8,2.8,2.7,3,4,5.7,7.5,6.7,7.1,3.9,2.8,1.9,1]'::jsonb,now())
on conflict (site_id, reading_date) do update set solar_kwh=excluded.solar_kwh, consumption_kwh=excluded.consumption_kwh, grid_import_kwh=excluded.grid_import_kwh, battery_discharge_kwh=excluded.battery_discharge_kwh, gea_kwh=excluded.gea_kwh, cost_eur=excluded.cost_eur, savings_eur=excluded.savings_eur, solar_share_percent=excluded.solar_share_percent, gea_share_percent=excluded.gea_share_percent, peak_kw=excluded.peak_kw, hourly=excluded.hourly;

insert into voltida_energy_readings (site_id,reading_date,solar_kwh,consumption_kwh,grid_import_kwh,battery_discharge_kwh,gea_kwh,cost_eur,savings_eur,solar_share_percent,gea_share_percent,peak_kw,hourly,created_at)
values
('demo-site-klagenfurt','2026-01-25',34.9,199.6,152.4,12.3,34.9,68.29,7.92,17,17,5.8,'[0.5,0.3,0.3,0.3,0.5,1,1.7,3.9,3.8,4,3,2.8,2.9,2.5,2.9,3.8,5.3,7.5,6.4,6.4,4.7,2.6,1.6,1]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-26',26.5,202.3,167.6,8.2,26.5,72.88,6.02,13,13,4.4,'[0.5,0.4,0.3,0.3,0.4,0.9,1.7,3.5,4.2,3.8,3.4,2.6,2.7,2.6,2.9,4,5.5,7.1,8,6.2,4.7,2.5,2,1.1]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-27',12.6,163.8,141.4,9.8,12.6,59.82,2.86,8,8,4.4,'[0.4,0.3,0.2,0.2,0.3,0.8,1.7,2.8,3.4,3.5,2.4,2.4,2.2,1.8,2.2,2.8,4.4,7,6.3,5,3.9,2.4,1.4,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-28',26.5,179.8,145.3,8,26.5,63.85,6.02,15,15,5.7,'[0.4,0.4,0.3,0.3,0.4,0.8,1.7,3.3,4.2,3.6,2.7,2.3,2.6,2.3,2.5,3.4,5,6.8,7,5.5,3.4,2.5,1.5,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-29',12.6,169,150.9,5.5,12.6,63.61,2.86,7,7,7.7,'[0.4,0.3,0.2,0.2,0.3,0.7,1.5,2.8,3.2,3.3,2.6,2.2,2.4,2.1,2.5,3.3,4.7,7.3,6.1,4.7,3.4,2.3,1.5,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-30',26.5,188.7,149.9,12.3,26.5,65.78,6.02,14,14,4.4,'[0.5,0.4,0.3,0.3,0.4,0.9,1.9,3.4,3.6,3.5,2.9,3,2.3,2.4,2.8,3,5.3,6.9,6.5,5.8,3.8,2.7,1.7,1]'::jsonb,now()),
('demo-site-klagenfurt','2026-01-31',26.5,186.6,153.3,6.8,26.5,67.07,6.02,14,14,5.5,'[0.5,0.3,0.3,0.3,0.4,0.8,1.6,3.2,4.4,3.5,3.3,2.9,2.4,2,2.7,3,4.3,8,7,5.9,4.2,2.7,1.7,1.1]'::jsonb,now()),
('demo-site-klagenfurt','2026-02-01',55,169.7,106.4,8.3,55,53.17,12.49,32,32,5.7,'[0.4,0.3,0.3,0.2,0.3,0.9,1.8,3.3,3.6,3.1,2.8,2.6,2.4,1.8,2.4,2.8,4.1,6,5.9,5.6,3.5,2.1,1.5,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2026-02-02',41.8,167,118.4,6.8,41.8,55.66,9.49,25,25,7.8,'[0.4,0.3,0.2,0.2,0.3,0.8,1.8,3.2,3.7,2.9,2.6,2.1,1.9,2.1,2.5,2.7,4.2,7.1,5.9,5.2,3.7,2.5,1.4,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2026-02-03',19.8,168.5,139.7,9,19.8,60.4,4.49,12,12,6.4,'[0.4,0.3,0.2,0.3,0.4,0.8,1.5,2.9,3.6,2.9,2.4,2.1,2.3,2.2,2.3,3.4,4,7,6.3,4.6,3.6,2.3,1.3,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2026-02-04',41.8,186.6,133.7,11.1,41.8,61.92,9.49,22,22,7.2,'[0.5,0.3,0.3,0.3,0.4,1,1.7,3.1,3.7,3.4,3.3,2.4,2.6,2.3,2.4,3.4,4.5,7.1,6.5,6.3,3.6,2.6,1.6,1.1]'::jsonb,now()),
('demo-site-klagenfurt','2026-02-05',55,144.2,80.7,9.4,54.1,42.62,12.28,38,38,5.6,'[0.4,0.2,0.2,0.2,0.3,0.6,1.3,2.2,3.4,2.9,2.4,1.8,1.9,1.9,2.3,2.7,4.1,5.6,5.6,4,3.2,2.1,1.4,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2026-02-06',19.8,141.8,109.7,12.3,19.8,48.3,4.49,14,14,5.5,'[0.3,0.3,0.2,0.2,0.3,0.7,1.2,2.8,2.8,2.7,2.4,2.2,2,1.8,2,2.4,3.5,5.8,5.3,4.7,3.3,2,1.2,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2026-02-07',41.8,199.2,150.6,6.8,41.8,68.7,9.49,21,21,6.8,'[0.5,0.4,0.3,0.3,0.4,1,2.1,3.5,4.6,3.4,3.4,2.5,2.3,2.3,2.5,3.4,5.6,8.2,7.3,5.4,3.8,2.7,1.9,1.2]'::jsonb,now()),
('demo-site-klagenfurt','2026-02-08',41.8,188.2,137.4,9,41.8,63.39,9.49,22,22,5,'[0.4,0.3,0.3,0.3,0.4,0.8,1.9,3.3,3.6,3.3,2.8,2.9,2.5,2.3,2.6,3.5,5.1,7.3,6.5,5.3,4.3,2.5,1.7,1]'::jsonb,now()),
('demo-site-klagenfurt','2026-02-09',41.8,176.2,126.9,7.5,41.8,59.11,9.49,24,24,6.7,'[0.4,0.3,0.2,0.2,0.3,0.9,1.8,3.2,4,3.1,2.6,2.8,2.4,2.3,2.4,2.8,4.6,6.2,6,4.8,3.3,2.5,1.7,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2026-02-10',55,183.3,115.4,12.9,55,56.89,12.49,30,30,4.8,'[0.5,0.4,0.2,0.3,0.4,0.9,1.9,3.1,3.5,3.6,3.1,2.5,2.4,1.9,2.6,3.6,4.9,7.7,6.3,5.7,4,2.7,1.5,1]'::jsonb,now()),
('demo-site-klagenfurt','2026-02-11',19.8,142.5,112.8,9.9,19.8,49.52,4.49,14,14,4.7,'[0.3,0.2,0.2,0.2,0.3,0.7,1.4,2.2,3.1,2.9,2.5,2.1,1.9,1.6,1.9,2.8,3.7,5.5,5.5,4.1,2.9,2,1.3,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2026-02-12',55,183.2,116.3,11.9,55,57.24,12.49,30,30,5.7,'[0.5,0.3,0.3,0.3,0.4,1,1.6,3.1,4,3.5,3.1,2.8,2.6,2.2,2.9,3.2,4.7,7.7,5.8,6.1,3.9,2.8,1.6,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2026-02-13',19.8,155.1,123,12.3,19.8,53.69,4.49,13,13,7.4,'[0.3,0.3,0.2,0.2,0.3,0.8,1.3,2.5,3.2,2.9,2.3,2,1.8,2,2.4,2.6,3.6,6.2,5.7,4.7,3.3,2.1,1.6,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2026-02-14',41.8,166.3,113.5,11,41.8,53.74,9.49,25,25,5.7,'[0.4,0.3,0.2,0.2,0.3,0.7,1.7,2.7,3.4,3,2.6,2.2,2,2.2,2.2,3.1,3.8,5.8,5.8,5.1,3.3,2.3,1.6,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2026-02-15',19.8,168.2,136.9,11.5,19.8,59.31,4.49,12,12,6.8,'[0.4,0.3,0.3,0.2,0.3,0.9,1.6,2.7,3.2,3.3,2.5,2.4,2.1,2,2.4,3.4,4.1,6.9,5.8,5.7,3.2,2.4,1.5,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2026-02-16',41.8,166.9,115,10.1,41.8,54.33,9.49,25,25,6.8,'[0.4,0.3,0.3,0.2,0.4,0.7,1.6,3.3,3.7,2.8,2.7,2.4,2.4,1.9,2.6,3.2,3.8,6.6,6.5,5.4,3.4,2.2,1.6,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2026-02-17',19.8,147.7,117.8,10.1,19.8,51.55,4.49,13,13,6.9,'[0.3,0.3,0.2,0.2,0.3,0.7,1.3,2.8,3,2.6,2.4,1.9,1.7,1.8,2.1,2.7,4,6.3,5.3,4.8,3.3,2,1.2,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2026-02-18',55,174.1,113.7,5.4,55,56.09,12.49,32,32,7,'[0.4,0.3,0.2,0.3,0.3,0.8,1.8,3.3,3.3,2.9,2.5,2.3,2.4,2.2,2.5,3.3,4.8,7.6,5.6,5.5,3.8,2.3,1.5,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2026-02-19',41.8,144,94.5,7.7,41.8,46,9.49,29,29,7.1,'[0.3,0.3,0.2,0.2,0.3,0.7,1.4,2.7,2.9,2.9,2.4,2.2,1.7,1.8,1.9,2.7,3.8,5.4,5.8,4.2,2.7,2.2,1.4,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-02-20',55,157,94.6,7.4,55,48.38,12.49,35,35,6.2,'[0.3,0.3,0.2,0.2,0.4,0.8,1.4,2.7,3.3,2.9,2.3,1.9,2,1.7,2.2,2.8,3.6,5.6,6.2,4.7,3.3,2.3,1.4,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2026-02-21',41.8,190.6,140.2,8.6,41.8,64.52,9.49,22,22,5,'[0.5,0.4,0.3,0.3,0.4,0.9,1.8,3.1,3.6,3.9,3,2.4,2.4,2.1,2.8,3.1,5.3,7.8,7.1,5.7,4.1,2.7,1.8,1.1]'::jsonb,now()),
('demo-site-klagenfurt','2026-02-22',19.8,173.7,141.2,12.7,19.8,61.07,4.49,11,11,7.1,'[0.4,0.3,0.2,0.2,0.4,0.8,1.7,3.1,3.3,3.4,2.7,2.2,2.1,2.1,2.6,2.9,4.8,7.3,6.6,5.8,3.5,2.5,1.5,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2026-02-23',19.8,155.3,125.8,9.7,19.8,54.79,4.49,13,13,5.5,'[0.4,0.3,0.2,0.3,0.4,0.8,1.6,3,3.2,3.1,2.5,2,1.8,2,2.4,3.1,4.4,5.9,5.6,5.2,3.4,2.2,1.5,0.8]'::jsonb,now())
on conflict (site_id, reading_date) do update set solar_kwh=excluded.solar_kwh, consumption_kwh=excluded.consumption_kwh, grid_import_kwh=excluded.grid_import_kwh, battery_discharge_kwh=excluded.battery_discharge_kwh, gea_kwh=excluded.gea_kwh, cost_eur=excluded.cost_eur, savings_eur=excluded.savings_eur, solar_share_percent=excluded.solar_share_percent, gea_share_percent=excluded.gea_share_percent, peak_kw=excluded.peak_kw, hourly=excluded.hourly;

insert into voltida_energy_readings (site_id,reading_date,solar_kwh,consumption_kwh,grid_import_kwh,battery_discharge_kwh,gea_kwh,cost_eur,savings_eur,solar_share_percent,gea_share_percent,peak_kw,hourly,created_at)
values
('demo-site-klagenfurt','2026-02-24',19.8,140.8,110.2,10.8,19.8,48.48,4.49,14,14,5,'[0.3,0.2,0.2,0.2,0.3,0.6,1.5,2.5,2.8,2.5,2.5,2,1.7,1.9,2.1,2.7,3.3,5.9,4.7,4.4,2.7,2,1.3,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2026-02-25',41.8,176.5,121.7,13,41.8,57.09,9.49,24,24,5.6,'[0.4,0.4,0.3,0.2,0.3,0.9,1.9,3.1,3.3,3.1,2.6,2.7,2.3,2,2.5,3.4,4.2,7.1,7.1,5.2,3.4,2.5,1.5,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2026-02-26',19.8,178.3,152.5,6,19.8,65.54,4.49,11,11,6.5,'[0.4,0.4,0.2,0.2,0.4,0.9,1.6,3.1,4,3,2.5,2.3,2.1,2.1,2.8,2.9,4,7.8,6.3,5,4.1,2.8,1.7,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2026-02-27',19.8,139.9,111,9.1,19.8,48.78,4.49,14,14,4.5,'[0.3,0.3,0.2,0.2,0.3,0.6,1.3,2.6,3,3,2,1.8,1.8,1.8,2.2,2.6,3.4,5.1,5.5,4.4,3.2,2.1,1.3,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-02-28',41.8,174.7,125.1,7.8,41.8,58.39,9.49,24,24,5.7,'[0.4,0.3,0.3,0.3,0.4,0.9,1.8,3.2,3.5,3.2,2.6,2.2,2.5,1.9,2.3,2.8,4.4,6.4,6.2,5.8,3.8,2.6,1.6,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-01',62.7,163.8,89,12.1,62.7,47.55,14.23,38,38,7,'[0.4,0.3,0.3,0.3,0.3,0.8,1.5,2.9,3.6,3.2,2.3,2.1,1.9,1.9,2.4,3.2,4.2,6.4,6.5,4.5,3.6,2.1,1.5,1]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-02',29.7,147.7,106.1,11.9,29.7,48.6,6.74,20,20,7.4,'[0.3,0.3,0.2,0.2,0.3,0.8,1.6,2.8,3.1,2.7,2.4,2,2.1,1.9,2.3,2.4,3.6,5.2,4.8,4.9,3.3,2.2,1.3,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-03',62.7,141.3,72,11.9,57.4,39.72,13.03,41,41,5.8,'[0.3,0.3,0.2,0.2,0.3,0.7,1.5,2.7,3.4,2.7,2,2.2,1.9,1.5,2,2.8,3.5,6.2,4.8,4.1,2.7,1.8,1.4,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-04',82.5,157.2,74.9,5.7,76.6,44.22,17.39,49,49,6,'[0.4,0.3,0.2,0.2,0.3,0.8,1.6,2.7,3.4,2.7,2.7,2.3,2.2,1.8,2.2,2.6,4,5.7,6.3,5.1,3.6,2.2,1.3,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-05',62.7,139.5,73.9,8.9,56.7,40.32,12.87,41,41,5.2,'[0.3,0.3,0.2,0.2,0.3,0.6,1.4,2.3,3,2.7,2,1.9,1.9,1.8,1.9,2.3,4,5.5,4.5,4.3,2.7,2.1,1.2,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-06',62.7,151.8,78.3,11.8,61.7,43.04,14.01,41,41,7.7,'[0.3,0.3,0.2,0.2,0.3,0.8,1.4,2.6,3,2.7,2.2,2.1,1.8,1.9,2.1,2.5,3.8,6.2,5,5,3.1,1.9,1.2,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-07',62.7,169.8,95,12.1,62.7,49.98,14.23,37,37,6.7,'[0.4,0.3,0.2,0.2,0.3,0.8,1.8,2.9,4,3.1,2.6,2.3,2.1,2,2.6,3.3,4.5,6.3,6,5,3.9,2.6,1.5,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-08',82.5,148.4,64,12.1,72.3,39.14,16.41,49,49,6.9,'[0.4,0.3,0.2,0.2,0.3,0.7,1.4,2.4,3.4,2.7,2.2,2,1.7,2,2,2.6,3.6,5.5,5,5,3,2,1.4,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-09',62.7,134.6,68.8,11.1,54.7,37.93,12.42,41,41,6.3,'[0.3,0.3,0.2,0.2,0.3,0.7,1.4,2.1,2.9,2.5,2,2,1.8,1.8,1.9,2.2,3.7,5.8,5.1,3.9,2.6,1.8,1.3,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-10',62.7,135.1,69.5,10.7,54.9,38.25,12.46,41,41,8,'[0.3,0.3,0.2,0.2,0.3,0.7,1.4,2.4,3,2.5,1.9,1.9,1.6,1.4,2.1,2.7,3.6,4.8,5,4.6,2.7,1.8,1.2,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-11',29.7,153.7,116.1,7.9,29.7,52.59,6.74,19,19,4.5,'[0.4,0.3,0.2,0.2,0.3,0.7,1.7,2.6,3.5,2.6,2.2,2.1,2,2,2.1,2.8,4.4,6.2,5.8,5.1,3,2.1,1.5,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-12',62.7,149.1,82,6.5,60.6,44.26,13.76,41,41,4.4,'[0.3,0.3,0.2,0.2,0.3,0.7,1.3,2.8,2.9,3,2.4,2.3,1.9,1.6,2.3,2.9,3.9,5.6,4.7,4.5,3.5,2.2,1.3,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-13',62.7,141.9,77.4,6.8,57.7,41.89,13.1,41,41,6.5,'[0.3,0.2,0.2,0.2,0.3,0.7,1.3,2.4,3.4,2.9,2.3,2,2,1.7,2.1,2.8,4,6.1,4.9,3.9,3.3,2.1,1.3,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-14',29.7,136.6,97.8,9.1,29.7,45.2,6.74,22,22,4.9,'[0.3,0.2,0.2,0.2,0.3,0.7,1.3,2.6,3.1,2.5,2.3,2,1.8,1.6,1.8,2.6,3.8,5.2,5.1,4.2,2.7,1.8,1.1,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-15',29.7,135.1,97.7,7.7,29.7,45.14,6.74,22,22,4.5,'[0.3,0.3,0.2,0.2,0.3,0.7,1.3,2.5,3.1,2.8,2,1.8,1.7,1.5,1.9,2.5,3.8,5.9,5.4,4.2,2.6,1.8,1.2,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-16',82.5,150.3,71.3,5.7,73.3,42.18,16.64,49,49,5,'[0.4,0.3,0.2,0.2,0.3,0.7,1.6,2.9,3.3,2.8,2.7,2.1,2.1,1.9,2.3,2.9,3.8,5.9,5.1,5.1,3.6,1.9,1.4,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-17',82.5,143.6,66.6,7,70,39.7,15.89,49,49,8,'[0.4,0.3,0.2,0.2,0.3,0.7,1.3,2.5,2.9,2.8,2.1,1.8,1.8,1.7,1.9,2.8,3.7,5.3,5.4,4.8,3,1.9,1.1,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-18',62.7,144.3,78.1,7.5,58.7,42.36,13.32,41,41,6.3,'[0.3,0.3,0.2,0.2,0.3,0.7,1.3,2.6,3,3,2.3,2.2,2.1,1.5,2.2,2.7,4,6.3,5.2,4.2,3.4,1.9,1.4,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-19',62.7,137.4,73.6,7.9,55.9,40.04,12.69,41,41,5.2,'[0.3,0.3,0.2,0.2,0.3,0.6,1.4,2.6,3.2,2.6,2.3,2,1.7,1.8,2,2.7,3.6,5.7,4.5,4.2,3,2,1.1,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-20',82.5,149.2,65.2,11.3,72.7,39.68,16.5,49,49,5.3,'[0.3,0.3,0.2,0.2,0.3,0.7,1.5,2.4,3.1,3.1,2.4,2,2,1.8,2.4,2.5,3.9,6.3,5.1,4.8,2.9,2.2,1.4,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-21',62.7,168.8,101.1,5,62.7,52.35,14.23,37,37,6.9,'[0.4,0.3,0.2,0.2,0.3,0.9,1.5,2.9,3.9,3.2,2.7,2.3,2.4,2,2.7,3.3,4.2,6.2,5.7,5.3,3.3,2.5,1.5,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-22',29.7,143.3,101,12.6,29.7,46.55,6.74,21,21,7.2,'[0.3,0.2,0.2,0.2,0.3,0.7,1.3,2.7,2.9,2.4,2.3,1.9,2.1,1.8,2,2.5,3.6,5.6,4.8,4.4,2.9,1.9,1.3,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-23',82.5,128.8,54.2,11.8,62.8,33.47,14.26,49,49,6.2,'[0.3,0.2,0.2,0.2,0.3,0.5,1.3,2.2,2.7,2.3,1.8,1.8,1.5,1.4,1.7,2.4,3,4.5,5,4.3,3,1.7,1,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-24',62.7,156.7,81.9,12.1,62.7,44.68,14.23,40,40,6.7,'[0.4,0.3,0.3,0.2,0.3,0.7,1.3,2.5,3.3,2.7,2.6,2.3,2.2,2.1,2,2.5,3.9,5.6,6.1,4.6,3,2.3,1.4,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-25',29.7,142.5,107.7,5.1,29.7,49.15,6.74,21,21,6.9,'[0.3,0.3,0.2,0.2,0.3,0.7,1.5,2.3,3.1,2.5,2.5,2.2,1.8,1.9,1.9,2.8,3.5,5.2,4.7,4.9,3.1,2,1.3,0.8]'::jsonb,now())
on conflict (site_id, reading_date) do update set solar_kwh=excluded.solar_kwh, consumption_kwh=excluded.consumption_kwh, grid_import_kwh=excluded.grid_import_kwh, battery_discharge_kwh=excluded.battery_discharge_kwh, gea_kwh=excluded.gea_kwh, cost_eur=excluded.cost_eur, savings_eur=excluded.savings_eur, solar_share_percent=excluded.solar_share_percent, gea_share_percent=excluded.gea_share_percent, peak_kw=excluded.peak_kw, hourly=excluded.hourly;

insert into voltida_energy_readings (site_id,reading_date,solar_kwh,consumption_kwh,grid_import_kwh,battery_discharge_kwh,gea_kwh,cost_eur,savings_eur,solar_share_percent,gea_share_percent,peak_kw,hourly,created_at)
values
('demo-site-klagenfurt','2026-03-26',29.7,141.1,100.9,10.5,29.7,46.48,6.74,21,21,4.9,'[0.4,0.3,0.2,0.2,0.3,0.6,1.5,2.3,2.7,2.9,2.2,2.2,1.8,1.8,2,2.6,4,5.3,5.2,4.6,3.3,2.2,1.3,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-27',62.7,158,86.6,8.7,62.7,46.53,14.23,40,40,6,'[0.3,0.3,0.3,0.2,0.4,0.8,1.5,2.6,3.4,2.7,2.2,2,2.3,1.7,2.1,3.1,3.7,6.4,5.5,5.4,3.1,2.4,1.4,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-28',29.7,150.5,110.1,10.7,29.7,50.2,6.74,20,20,4.8,'[0.3,0.3,0.2,0.2,0.3,0.7,1.3,2.6,3.4,2.6,2.6,2.2,2.2,2,2.4,2.8,3.9,5.6,5.1,4.9,3.3,1.9,1.3,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-29',82.5,142.4,63.5,9.5,69.4,38.38,15.75,49,49,6.2,'[0.4,0.3,0.2,0.2,0.3,0.7,1.5,2.7,3.3,2.9,2.1,2,1.6,1.7,1.9,2.3,3.9,5.4,5,4.3,2.8,2.2,1.2,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-30',62.7,139.9,76.1,6.9,56.9,41.22,12.92,41,41,4.5,'[0.4,0.2,0.2,0.2,0.3,0.7,1.5,2.7,2.7,2.6,2.3,2.1,2,1.5,2,2.8,3.2,5.6,4.8,4.4,2.8,2.1,1.3,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2026-03-31',82.5,122.2,51.6,11,59.6,31.84,13.53,49,49,5.4,'[0.3,0.2,0.2,0.2,0.3,0.5,1.3,2,2.3,2.3,1.9,1.8,1.6,1.4,1.6,2.4,3.5,5.2,4,3.5,2.9,1.6,1.1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-01',83.6,102.5,42.2,9.9,50.4,26.38,11.44,49,49,4.4,'[0.2,0.2,0.1,0.2,0.2,0.5,0.9,2,2.1,2.1,1.7,1.3,1.5,1.3,1.3,1.9,2.8,3.7,3.9,3.2,2,1.6,0.9,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-02',39.6,107.3,65,8.8,33.5,32.59,7.6,31,31,4.3,'[0.2,0.2,0.2,0.2,0.2,0.6,1.1,2,2.4,2,1.6,1.4,1.4,1.4,1.5,1.7,3,3.9,3.9,2.9,2.1,1.4,1,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-03',83.6,116,48.4,10.5,57.1,30.09,12.96,49,49,5.6,'[0.3,0.2,0.2,0.2,0.2,0.5,1.1,2.2,2.3,2.1,1.7,1.8,1.4,1.5,1.5,1.8,3.3,4.7,3.9,3.1,2.6,1.5,1.1,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-04',110,124.5,41.3,8.5,74.7,30.32,16.96,60,60,7.6,'[0.3,0.2,0.2,0.2,0.3,0.6,1.3,2,2.8,2.5,1.8,1.6,1.8,1.4,1.8,2.1,3.2,5.1,4.9,3.9,2.3,1.8,1,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-05',83.6,119.1,54.8,5.7,58.6,32.88,13.3,49,49,5.2,'[0.3,0.2,0.2,0.2,0.2,0.5,1,2.3,2.5,2.5,1.8,1.7,1.6,1.4,1.6,2.4,2.7,4.6,4.5,3.3,2.8,1.6,1.1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-06',83.6,107.8,43.1,11.7,53,27.23,12.03,49,49,4.9,'[0.2,0.2,0.2,0.2,0.2,0.5,0.9,1.8,2.1,2.2,1.8,1.5,1.4,1.3,1.7,2.1,3.1,4,4.3,3.6,2.3,1.6,0.9,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-07',39.6,132.2,83.4,9.2,39.6,41.13,8.99,30,30,6.6,'[0.3,0.2,0.2,0.2,0.3,0.7,1.1,2.5,3,2.3,2.2,1.8,1.6,1.7,1.7,2.1,3.1,4.6,4.8,3.9,3.1,1.9,1.3,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-08',83.6,104.7,41,12.2,51.5,26.12,11.69,49,49,7,'[0.3,0.2,0.1,0.1,0.2,0.6,1,1.8,2.2,2.2,1.6,1.5,1.3,1.4,1.5,2,2.8,4.1,3.7,2.9,2.4,1.4,0.9,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-09',83.6,123.1,50.5,12,60.6,31.59,13.76,49,49,6,'[0.3,0.2,0.2,0.2,0.2,0.6,1.1,2.3,2.4,2.1,2.2,1.9,1.7,1.3,1.6,2.4,3.4,4.5,4.5,3.6,2.3,1.5,1,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-10',39.6,121.4,76.9,6.6,37.9,38.16,8.6,31,31,5,'[0.3,0.2,0.2,0.2,0.3,0.6,1.1,2.3,2.4,2.1,1.8,1.9,1.8,1.5,1.7,2,3.1,5.2,3.9,3.8,2.6,1.6,1,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-11',83.6,137.9,62.9,7.2,67.8,37.82,15.39,49,49,7.8,'[0.3,0.3,0.2,0.2,0.3,0.7,1.3,2.7,2.7,2.8,2,2,1.7,1.5,2.1,2.2,3.4,5,4.9,4.1,2.9,1.9,1.2,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-12',83.6,132.3,54.9,12.3,65.1,34.17,14.78,49,49,7.9,'[0.3,0.2,0.2,0.2,0.3,0.7,1.2,2.4,2.6,2.3,2.2,2.1,1.8,1.5,2.1,2.2,3.4,4.7,5,3.9,2.7,2.1,1.3,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-13',39.6,122.2,73.8,10.3,38.1,36.99,8.65,31,31,6.1,'[0.3,0.2,0.2,0.2,0.3,0.5,1.1,2,2.4,2.3,2,1.9,1.8,1.4,1.8,2,3.3,4.3,4.8,4,2.7,1.6,1.1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-14',110,108.1,30.8,12.4,64.9,24.38,14.73,60,60,7.4,'[0.2,0.2,0.1,0.1,0.2,0.5,1,2,2.4,2,1.5,1.5,1.3,1.2,1.4,2.1,2.7,3.8,4.4,3.5,2.1,1.4,1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-15',39.6,113.2,71.7,6.2,35.3,35.58,8.01,31,31,7.1,'[0.2,0.2,0.2,0.2,0.2,0.6,1.1,2,2.2,2.4,1.6,1.6,1.5,1.5,1.6,2.2,2.8,4.6,3.8,3.1,2.5,1.7,0.9,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-16',83.6,106,41.4,12.4,52.2,26.41,11.85,49,49,5.2,'[0.3,0.2,0.1,0.2,0.2,0.5,1,2.1,2.4,1.8,1.8,1.5,1.4,1.3,1.5,2.1,3,3.9,3.4,3.1,2.5,1.5,0.9,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-17',39.6,125.5,79,7.3,39.2,39.25,8.9,31,31,6,'[0.3,0.3,0.2,0.2,0.3,0.6,1.2,2.4,2.8,2.4,2.1,1.8,1.7,1.5,1.6,2.2,3.4,4.6,4.9,3.5,2.6,1.6,1.1,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-18',39.6,137.2,87.7,9.9,39.6,42.88,8.99,29,29,5.1,'[0.3,0.3,0.2,0.2,0.3,0.7,1.4,2.6,3.2,2.3,2.4,2.1,1.9,1.5,1.9,2.7,3.2,5.1,5.2,3.9,2.7,1.9,1.3,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-19',83.6,149.4,63.4,12.5,73.5,39.11,16.68,49,49,7.6,'[0.3,0.2,0.2,0.2,0.3,0.8,1.4,2.6,3.5,3.2,2.6,2.3,1.8,1.9,1.9,2.4,3.9,6.1,5.9,4.3,3.2,2.1,1.3,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-20',83.6,118,49.5,10.4,58.1,30.71,13.19,49,49,5,'[0.3,0.2,0.2,0.2,0.2,0.5,1.1,2.1,2.3,2.5,2,1.5,1.6,1.5,1.9,2.3,3.2,4.5,4.3,3.4,2.2,1.5,0.9,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-21',110,121.4,42.6,6,72.8,30.47,16.53,60,60,4.3,'[0.3,0.2,0.2,0.2,0.2,0.6,1.1,2.2,2.5,2.1,1.9,1.6,1.7,1.6,1.6,2.1,2.9,4.6,4.3,3.6,2.7,1.6,1.1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-22',83.6,131.5,55.1,11.7,64.7,34.17,14.69,49,49,4.4,'[0.3,0.2,0.2,0.2,0.3,0.6,1.4,2.4,2.9,2.7,2,1.9,1.9,1.8,1.7,2.4,3.6,4.8,4.7,3.9,3,1.9,1.1,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-23',83.6,109.2,48.3,7.2,53.7,29.39,12.19,49,49,5.8,'[0.2,0.2,0.2,0.2,0.2,0.5,1.1,2.1,2.1,2.2,1.6,1.4,1.5,1.4,1.7,1.9,2.8,4.6,4.1,3.1,2.4,1.7,1.1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-24',110,117.6,36.5,10.5,70.6,27.67,16.03,60,60,7.7,'[0.3,0.2,0.2,0.2,0.3,0.5,1.2,1.9,2.4,2.4,1.9,1.8,1.7,1.3,1.8,1.9,3.1,4.4,4.7,3.5,2.5,1.7,1,0.6]'::jsonb,now())
on conflict (site_id, reading_date) do update set solar_kwh=excluded.solar_kwh, consumption_kwh=excluded.consumption_kwh, grid_import_kwh=excluded.grid_import_kwh, battery_discharge_kwh=excluded.battery_discharge_kwh, gea_kwh=excluded.gea_kwh, cost_eur=excluded.cost_eur, savings_eur=excluded.savings_eur, solar_share_percent=excluded.solar_share_percent, gea_share_percent=excluded.gea_share_percent, peak_kw=excluded.peak_kw, hourly=excluded.hourly;

insert into voltida_energy_readings (site_id,reading_date,solar_kwh,consumption_kwh,grid_import_kwh,battery_discharge_kwh,gea_kwh,cost_eur,savings_eur,solar_share_percent,gea_share_percent,peak_kw,hourly,created_at)
values
('demo-site-klagenfurt','2026-04-25',39.6,135.2,87.7,7.9,39.6,42.85,8.99,29,29,4.6,'[0.3,0.2,0.2,0.2,0.3,0.7,1.4,2.6,2.8,2.6,1.9,1.9,1.9,1.6,2,2.5,3.4,5.4,4.7,4.6,2.8,2.1,1.3,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-26',83.6,119.8,50.6,10.3,58.9,31.3,13.37,49,49,5.9,'[0.3,0.2,0.2,0.2,0.2,0.6,1.2,2.3,2.4,2.3,2,1.5,1.7,1.5,1.7,2.2,2.8,5.2,4.2,3.3,2.3,1.6,1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-27',83.6,134.7,58.9,9.5,66.3,35.97,15.05,49,49,5.3,'[0.3,0.2,0.2,0.2,0.3,0.7,1.2,2.1,2.8,2.8,2.2,1.9,2,1.7,1.9,2.5,3.7,4.8,4.7,4,3,2.1,1.2,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-28',83.6,118.8,53.5,6.9,58.4,32.33,13.26,49,49,6.3,'[0.3,0.2,0.2,0.2,0.2,0.5,1.1,2.3,2.8,2.1,2.1,1.7,1.5,1.4,1.6,2.3,2.9,5,4.7,3.9,2.4,1.6,1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-29',83.6,120.4,55.7,5.5,59.2,33.35,13.44,49,49,6.5,'[0.3,0.2,0.2,0.2,0.3,0.6,1.2,1.9,2.5,2.3,1.8,1.9,1.4,1.6,1.9,2.3,2.8,4.4,4.6,3.9,2.4,1.5,1.1,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-04-30',39.6,109.9,66.7,8.9,34.3,33.42,7.79,31,31,5.7,'[0.2,0.2,0.2,0.2,0.2,0.5,1.2,1.8,2.1,2.3,1.6,1.4,1.6,1.4,1.7,2.1,3.1,4.2,3.6,3.1,2.3,1.6,0.9,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-01',98.9,112.2,40,10,62.2,27.59,14.12,55,55,7.7,'[0.3,0.2,0.2,0.2,0.2,0.5,1,1.8,2.2,2.3,1.6,1.5,1.5,1.4,1.7,1.8,2.8,4.2,3.6,3.8,2.7,1.6,1.1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-02',98.9,115.7,43.6,7.9,64.2,29.37,14.57,55,55,5.2,'[0.2,0.2,0.2,0.2,0.3,0.5,1,2.2,2.4,2.4,1.6,1.8,1.4,1.5,1.6,2.1,3.3,4.4,4.4,3.2,2.3,1.8,1.1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-03',98.9,118.7,45.5,7.4,65.8,30.42,14.94,55,55,7.1,'[0.3,0.2,0.2,0.2,0.2,0.5,1.2,1.9,2.7,2.2,1.8,1.8,1.4,1.6,1.7,2.1,2.8,4.7,4.1,3.3,2.7,1.6,1.1,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-04',130.1,105.9,24.7,8.9,72.3,23.17,16.41,68,68,5.9,'[0.2,0.2,0.2,0.2,0.2,0.5,1,1.8,2,1.8,1.6,1.6,1.5,1.3,1.4,1.8,2.6,4.4,3.7,3.6,2.1,1.5,1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-05',98.9,112.6,44.5,5.7,62.4,29.38,14.16,55,55,6.8,'[0.3,0.2,0.2,0.2,0.3,0.5,1.1,1.9,2.3,2,1.6,1.5,1.6,1.4,1.5,2.3,2.8,4.1,3.7,3.8,2.2,1.6,0.9,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-06',98.9,90.2,29,11.2,50,20.98,11.35,55,55,6.8,'[0.2,0.2,0.1,0.1,0.2,0.4,0.8,1.7,1.8,1.6,1.6,1.3,1.3,1,1.4,1.8,2.5,3.5,3,3,1.9,1.3,0.9,0.4]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-07',98.9,107.3,35.7,12.1,59.5,25.4,13.51,55,55,6.9,'[0.3,0.2,0.2,0.2,0.2,0.6,1,2,2.2,1.9,1.9,1.5,1.4,1.3,1.6,1.9,2.6,4.2,3.4,3.2,2.3,1.6,0.9,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-08',130.1,100.9,23,9.1,68.8,21.86,15.62,68,68,7.7,'[0.2,0.2,0.1,0.1,0.2,0.5,0.9,1.9,2.3,2,1.8,1.4,1.2,1.3,1.5,1.6,2.4,4,4,2.9,2,1.4,0.9,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-09',98.9,129.3,47.2,10.4,71.7,32.2,16.28,55,55,5.3,'[0.3,0.3,0.2,0.2,0.3,0.6,1.4,2.4,2.8,2.5,1.8,1.9,1.7,1.4,2,2.2,3,4.6,4.6,4.1,2.9,2,1.2,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-10',98.9,129.3,52.6,5,71.7,34.31,16.28,55,55,4.9,'[0.3,0.2,0.2,0.2,0.3,0.7,1.3,2.5,3.1,2.2,2.3,1.8,1.6,1.4,2,2.4,3,5.7,5.2,4.1,2.8,1.6,1.3,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-11',98.9,105.8,41.5,5.6,58.7,27.51,13.32,55,55,7.3,'[0.2,0.2,0.2,0.2,0.2,0.5,1,1.8,2.2,2,1.6,1.7,1.3,1.2,1.5,1.9,2.6,4.1,3.8,2.9,2,1.4,0.9,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-12',98.9,86.4,27.6,10.9,47.9,20.03,10.87,55,55,4.3,'[0.2,0.2,0.1,0.1,0.2,0.5,0.8,1.7,1.6,1.6,1.4,1.1,1.1,1,1.3,1.6,2.4,3.2,2.8,2.8,1.7,1.3,0.8,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-13',130.1,88,20.4,7.6,60,19.22,13.62,68,68,6.7,'[0.2,0.2,0.1,0.1,0.2,0.5,0.8,1.6,1.9,1.7,1.4,1.1,1.2,1.1,1.3,1.8,2.2,3.1,2.8,2.7,1.9,1.2,0.8,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-14',98.9,112,42.2,7.7,62.1,28.43,14.1,55,55,5,'[0.3,0.2,0.2,0.2,0.3,0.5,1.1,1.8,2.4,2.1,1.6,1.7,1.3,1.4,1.7,1.8,2.6,4.7,3.8,3.8,2.1,1.5,0.9,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-15',98.9,97.8,34.7,8.9,54.2,24,12.3,55,55,4.2,'[0.2,0.2,0.2,0.2,0.2,0.5,1,1.6,2.1,2,1.5,1.4,1.4,1.1,1.3,1.8,2.7,4.1,3.3,3.2,1.9,1.5,0.9,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-16',130.1,103.9,21.3,11.7,70.9,21.59,16.09,68,68,6.8,'[0.2,0.2,0.1,0.1,0.2,0.5,1,2,2.3,1.8,1.7,1.6,1.5,1.3,1.5,2,2.6,3.8,3.6,2.9,2.1,1.5,1,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-17',98.9,124.9,44.2,11.4,69.3,30.57,15.73,55,55,4.7,'[0.3,0.3,0.2,0.2,0.2,0.6,1.3,2.1,2.7,2.3,1.9,1.7,1.5,1.6,1.9,2.2,3.3,4.9,4.8,3.7,2.6,1.8,1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-18',98.9,114.1,45.1,5.7,63.3,29.79,14.37,55,55,5,'[0.3,0.2,0.2,0.2,0.2,0.5,1,2.2,2.3,2,1.7,1.6,1.5,1.4,1.5,1.8,3,4.1,3.9,3.8,2.2,1.5,1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-19',130.1,89.3,18.4,10,60.9,18.61,13.82,68,68,5.1,'[0.2,0.2,0.1,0.1,0.2,0.4,0.9,1.8,1.7,1.7,1.5,1.4,1.1,1.2,1.2,1.5,2.5,3.7,2.9,3,1.7,1.4,0.8,0.4]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-20',98.9,88.5,28.2,11.2,49.1,20.5,11.15,55,55,6.3,'[0.2,0.2,0.1,0.1,0.2,0.4,0.8,1.6,2,1.6,1.4,1.3,1.2,1.1,1.3,1.4,2,3.3,3.2,2.7,1.7,1.2,0.7,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-21',46.8,104.1,60.1,8.4,35.6,30.97,8.08,34,34,6.5,'[0.3,0.2,0.2,0.2,0.2,0.5,1.1,1.8,2.2,1.8,1.7,1.5,1.3,1.3,1.4,2,2.5,3.7,4,3.1,2.2,1.4,0.9,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-22',46.8,113.6,65.8,9,38.8,33.86,8.81,34,34,6.5,'[0.3,0.2,0.2,0.2,0.2,0.5,1.2,1.9,2.4,2.4,1.9,1.7,1.5,1.2,1.8,1.8,3.1,4.5,4.6,3.9,2.7,1.5,1,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-23',130.1,103.3,20,12.8,70.5,21.01,16,68,68,7.3,'[0.2,0.2,0.1,0.2,0.2,0.4,0.9,1.9,2,1.8,1.7,1.4,1.5,1.1,1.6,2.1,2.5,4,3.3,2.9,2,1.3,1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-24',98.9,127.2,44.8,11.9,70.5,31.04,16,55,55,7.9,'[0.3,0.2,0.2,0.2,0.2,0.6,1.2,2.2,2.4,2.5,2.1,1.7,1.6,1.5,1.9,2.4,3.4,5,4.7,4,2.5,1.9,1,0.7]'::jsonb,now())
on conflict (site_id, reading_date) do update set solar_kwh=excluded.solar_kwh, consumption_kwh=excluded.consumption_kwh, grid_import_kwh=excluded.grid_import_kwh, battery_discharge_kwh=excluded.battery_discharge_kwh, gea_kwh=excluded.gea_kwh, cost_eur=excluded.cost_eur, savings_eur=excluded.savings_eur, solar_share_percent=excluded.solar_share_percent, gea_share_percent=excluded.gea_share_percent, peak_kw=excluded.peak_kw, hourly=excluded.hourly;

insert into voltida_energy_readings (site_id,reading_date,solar_kwh,consumption_kwh,grid_import_kwh,battery_discharge_kwh,gea_kwh,cost_eur,savings_eur,solar_share_percent,gea_share_percent,peak_kw,hourly,created_at)
values
('demo-site-klagenfurt','2026-05-25',98.9,93.5,33.7,7.9,51.9,23.17,11.78,56,56,4.2,'[0.2,0.2,0.1,0.1,0.2,0.4,0.9,1.8,1.9,2,1.6,1.4,1.3,1,1.4,1.6,2.7,3.4,3.3,2.6,2.2,1.4,0.9,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-26',98.9,100.9,37.2,7.7,56,25.32,12.71,56,56,7.9,'[0.3,0.2,0.2,0.1,0.2,0.5,0.9,1.9,2.2,1.9,1.7,1.3,1.3,1.3,1.4,1.9,2.9,4,3.2,3.3,2.3,1.3,0.9,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-27',98.9,108,35.7,12.4,59.9,25.47,13.6,55,55,4.3,'[0.2,0.2,0.2,0.2,0.2,0.5,1,1.8,2.4,1.9,1.5,1.6,1.5,1.4,1.4,2,3.1,3.8,3.7,3.3,2.1,1.5,0.9,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-28',130.1,97.4,19.4,11.5,66.5,20.03,15.1,68,68,5,'[0.2,0.2,0.1,0.1,0.2,0.5,0.9,1.8,2,1.8,1.5,1.2,1.4,1.1,1.4,1.8,2.4,4.3,3.4,3.2,2.3,1.4,1,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-29',98.9,97.3,34.5,8.8,54,23.88,12.26,55,55,5.2,'[0.2,0.2,0.2,0.1,0.2,0.4,1,1.6,2.3,1.6,1.7,1.4,1.1,1.1,1.6,1.6,2.8,3.7,3.3,3,2.1,1.2,0.8,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-30',98.9,109.1,39.1,9.5,60.5,26.91,13.73,55,55,6.6,'[0.3,0.2,0.1,0.2,0.2,0.5,1.1,1.9,2.3,2,1.8,1.6,1.5,1.4,1.5,1.9,2.9,4.5,3.9,3.3,2.3,1.7,1.1,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-05-31',98.9,124.6,46.3,9.2,69.1,31.36,15.69,55,55,5.2,'[0.3,0.2,0.2,0.2,0.3,0.7,1.2,2.5,2.7,2.4,2.1,1.9,1.8,1.6,1.7,2.1,3.1,5.4,5,4.1,2.7,1.9,1.1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-01',104.5,106.6,36.5,8.5,61.6,26.04,13.98,58,58,7.6,'[0.2,0.2,0.1,0.2,0.2,0.5,1,2.1,2.1,1.9,1.7,1.6,1.5,1.4,1.7,1.9,2.4,4,4,3.3,2.4,1.4,0.9,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-02',104.5,87.5,31.1,5.9,50.5,21.84,11.46,58,58,5.1,'[0.2,0.2,0.1,0.1,0.2,0.5,0.9,1.6,2,1.8,1.6,1.1,1.1,1.2,1.2,1.7,2.4,3.8,3.2,2.4,1.8,1.1,0.8,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-03',49.5,84.6,44.9,9.9,29.8,23.8,6.76,35,35,7.9,'[0.2,0.1,0.1,0.1,0.2,0.4,0.8,1.4,1.7,1.7,1.3,1.2,1.2,1.1,1.2,1.6,2,3.6,2.8,2.7,1.6,1.2,0.7,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-04',104.5,80.8,24.9,9.2,46.7,18.7,10.6,58,58,4.4,'[0.2,0.1,0.1,0.1,0.2,0.4,0.8,1.6,1.6,1.7,1.3,1.3,1.1,0.9,1.1,1.4,1.9,3.1,3.3,2.2,1.7,1.1,0.7,0.4]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-05',137.5,103.4,19.2,10.5,73.7,21.22,16.73,71,71,7.6,'[0.3,0.2,0.1,0.2,0.2,0.5,1,1.7,2.4,1.9,1.6,1.4,1.4,1.2,1.5,1.7,2.4,3.9,3.6,3,2.2,1.6,0.8,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-06',137.5,99,21,7.5,70.5,21.33,16,71,71,6.1,'[0.2,0.2,0.1,0.2,0.2,0.4,1,1.9,2.2,1.7,1.8,1.3,1.1,1.2,1.3,1.7,2.3,3.5,3.5,2.7,2.1,1.5,0.9,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-07',49.5,104.4,57.7,9.9,36.8,30.23,8.35,35,35,6.5,'[0.2,0.2,0.1,0.2,0.2,0.5,0.9,1.8,2.4,2.2,1.5,1.6,1.3,1.3,1.6,2,2.9,4.3,3.8,2.9,2,1.4,0.9,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-08',49.5,86.9,48,8.3,30.6,25.18,6.95,35,35,4.8,'[0.2,0.2,0.1,0.1,0.2,0.4,0.9,1.5,1.9,1.8,1.4,1.3,1.2,1.1,1.2,1.5,2.4,3.6,3.1,2.7,1.9,1.3,0.8,0.4]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-09',104.5,83.8,30.1,5.3,48.4,21.05,10.99,58,58,7.4,'[0.2,0.2,0.1,0.1,0.2,0.4,0.8,1.5,1.8,1.5,1.5,1.2,1.2,1,1.3,1.5,1.9,3,3.2,2.5,1.7,1.3,0.7,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-10',49.5,108.5,60.9,9.4,38.2,31.77,8.67,35,35,5.5,'[0.3,0.2,0.2,0.2,0.2,0.5,1,2.1,2.4,2.1,1.9,1.5,1.3,1.3,1.4,2,3,4.6,3.6,3,2.1,1.4,0.9,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-11',49.5,88.8,50.2,7.3,31.3,26.18,7.11,35,35,6.7,'[0.2,0.2,0.1,0.1,0.2,0.4,0.8,1.6,2,1.5,1.5,1.4,1.1,1,1.4,1.5,2.3,3.2,2.9,3,2.1,1.3,0.7,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-12',104.5,98.4,30.3,11.3,56.8,22.72,12.89,58,58,5.6,'[0.3,0.2,0.1,0.1,0.2,0.5,0.9,1.9,2.1,1.9,1.4,1.2,1.2,1.2,1.3,1.8,2.7,4,3.7,3.1,1.9,1.5,0.9,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-13',104.5,107.2,32.4,12.9,61.9,24.5,14.05,58,58,5.7,'[0.3,0.2,0.1,0.2,0.2,0.6,1.1,2,2.5,2.2,1.8,1.7,1.5,1.3,1.5,2.2,3,4.7,3.6,3.3,2.3,1.6,1,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-14',104.5,108.7,40.9,5,62.8,27.98,14.26,58,58,6.3,'[0.3,0.2,0.2,0.1,0.2,0.6,1.1,1.9,2.5,2.3,1.7,1.4,1.6,1.2,1.6,1.8,3,4.8,3.5,3.2,2.4,1.5,1,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-15',104.5,103,35.8,7.7,59.5,25.37,13.51,58,58,5.8,'[0.3,0.2,0.1,0.1,0.2,0.4,1,1.8,2.3,1.8,1.7,1.5,1.4,1.2,1.6,1.7,2.5,4.2,3.7,3,2.4,1.4,1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-16',104.5,82.3,26,8.8,47.5,19.28,10.78,58,58,6.4,'[0.2,0.1,0.1,0.1,0.2,0.4,0.7,1.5,1.7,1.7,1.2,1.2,1,1,1.1,1.6,2,3,3.3,2.3,1.6,1.1,0.7,0.4]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-17',104.5,82.3,23.3,11.5,47.5,18.23,10.78,58,58,5,'[0.2,0.1,0.1,0.1,0.2,0.4,0.7,1.4,1.7,1.7,1.4,1.1,1.2,1.1,1.2,1.4,2.1,2.9,2.7,2.4,1.9,1.1,0.8,0.4]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-18',104.5,94.8,28.6,11.5,54.7,21.66,12.42,58,58,6.6,'[0.2,0.2,0.1,0.2,0.2,0.5,0.9,1.6,2.1,1.9,1.6,1.3,1.4,1.2,1.5,1.5,2.6,3.5,3.1,3.1,2.1,1.4,0.9,0.4]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-19',137.5,94.8,17,10.3,67.5,19.22,15.32,71,71,5.1,'[0.2,0.2,0.1,0.1,0.2,0.5,1,1.8,2,1.8,1.6,1.4,1.2,1.1,1.2,1.8,2.6,3.3,3.3,2.6,1.8,1.3,0.8,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-20',104.5,110.8,36.2,10.6,64,26.38,14.53,58,58,7.6,'[0.3,0.2,0.2,0.2,0.3,0.5,1,1.8,2.3,2.3,1.6,1.6,1.3,1.4,1.5,2.1,3.2,4.6,4.2,3,2.5,1.5,0.9,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-21',49.5,122,69.3,9.7,43,36.03,9.76,35,35,4.3,'[0.3,0.3,0.2,0.2,0.3,0.6,1.1,2.1,2.4,2.2,2.1,1.6,1.5,1.5,2,2,3.4,4.4,4.5,3.6,2.6,1.6,1.1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-22',104.5,94.8,27.6,12.5,54.7,21.27,12.42,58,58,4.8,'[0.2,0.2,0.1,0.1,0.2,0.5,0.9,1.5,1.9,2,1.4,1.5,1.1,1.2,1.3,1.7,2.2,3.6,3.6,2.6,2.2,1.3,0.9,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-23',104.5,108,34.1,11.5,62.4,25.26,14.16,58,58,5.3,'[0.2,0.2,0.2,0.2,0.2,0.5,1,1.9,2.5,2.1,1.7,1.7,1.3,1.3,1.7,1.8,2.6,3.8,3.8,3.5,2.5,1.5,1,0.6]'::jsonb,now())
on conflict (site_id, reading_date) do update set solar_kwh=excluded.solar_kwh, consumption_kwh=excluded.consumption_kwh, grid_import_kwh=excluded.grid_import_kwh, battery_discharge_kwh=excluded.battery_discharge_kwh, gea_kwh=excluded.gea_kwh, cost_eur=excluded.cost_eur, savings_eur=excluded.savings_eur, solar_share_percent=excluded.solar_share_percent, gea_share_percent=excluded.gea_share_percent, peak_kw=excluded.peak_kw, hourly=excluded.hourly;

insert into voltida_energy_readings (site_id,reading_date,solar_kwh,consumption_kwh,grid_import_kwh,battery_discharge_kwh,gea_kwh,cost_eur,savings_eur,solar_share_percent,gea_share_percent,peak_kw,hourly,created_at)
values
('demo-site-klagenfurt','2026-06-24',49.5,84.3,42.4,12.2,29.7,22.81,6.74,35,35,4.5,'[0.2,0.1,0.1,0.1,0.2,0.4,0.8,1.5,1.8,1.6,1.4,1.3,1,1,1.3,1.5,2.1,3.1,3.1,2.8,1.8,1.1,0.8,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-25',104.5,92.9,32.2,7.1,53.6,22.85,12.17,58,58,5.7,'[0.2,0.2,0.1,0.2,0.2,0.5,0.8,1.6,2,1.9,1.3,1.2,1.3,1.2,1.3,1.8,2.4,3.7,3.5,3.2,2.2,1.2,0.7,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-26',137.5,104.8,17.2,12.9,74.7,20.62,16.96,71,71,5.6,'[0.2,0.2,0.2,0.2,0.2,0.5,1,1.9,2.2,2.1,1.7,1.3,1.3,1.3,1.6,1.8,2.8,3.7,3.9,3.3,2.4,1.5,0.9,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-27',104.5,122,42,9.5,70.5,29.87,16,58,58,5.1,'[0.3,0.2,0.2,0.2,0.3,0.5,1.1,2.3,2.5,2.2,2,1.5,1.6,1.6,1.6,2,3.2,4.2,4.8,3.5,2.5,1.7,1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-28',104.5,101.3,35.7,7.1,58.5,25.14,13.28,58,58,4.4,'[0.2,0.2,0.2,0.1,0.2,0.4,0.9,1.9,2.1,1.9,1.5,1.6,1.3,1.3,1.3,1.8,2.8,4.4,3.8,3.1,2.1,1.3,0.9,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-29',104.5,93.3,33.1,6.3,53.9,23.26,12.24,58,58,5.6,'[0.2,0.2,0.1,0.1,0.2,0.5,1,1.6,1.8,1.9,1.7,1.4,1.2,1.1,1.2,1.8,2.2,3.8,3.2,2.9,2.2,1.3,0.9,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-06-30',104.5,107.1,33.3,11.9,61.9,24.85,14.05,58,58,5.4,'[0.3,0.2,0.2,0.2,0.2,0.5,1.1,2,2.1,2.1,1.7,1.5,1.6,1.2,1.6,2.1,2.9,4.1,4.1,3.2,2.2,1.4,1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-01',46.8,99,52.7,12.5,33.8,27.71,7.67,34,34,6.8,'[0.2,0.2,0.1,0.1,0.2,0.5,1,1.8,2.3,1.7,1.7,1.3,1.2,1.3,1.3,1.8,2.8,4.1,3.7,3.1,2,1.2,0.9,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-02',98.9,113,41.8,8.5,62.7,28.38,14.23,55,55,4.4,'[0.2,0.2,0.2,0.2,0.2,0.5,1.2,2.1,2.2,2.3,1.9,1.8,1.4,1.5,1.7,2,3.1,4.6,4.1,3.2,2.6,1.6,1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-03',46.8,114.5,64.1,11.3,39.1,33.26,8.88,34,34,7.9,'[0.2,0.2,0.2,0.2,0.3,0.5,1,2.2,2.6,2.3,1.7,1.6,1.5,1.4,1.7,2.3,2.8,4.2,4.1,3.3,2.6,1.6,1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-04',98.9,113.6,43.2,7.4,63,28.99,14.3,55,55,5,'[0.3,0.2,0.2,0.2,0.2,0.6,1.1,1.8,2.7,2,1.7,1.4,1.6,1.2,1.7,2.2,3,4.7,4.5,3.8,2.4,1.6,1.1,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-05',46.8,119.9,71.9,7,41,36.69,9.31,34,34,5.8,'[0.3,0.2,0.2,0.2,0.3,0.6,1.2,2.2,2.5,2.3,2.1,1.8,1.5,1.4,1.6,2.4,3.2,4.8,3.9,3.7,2.3,1.7,1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-06',98.9,115.9,46.5,5.1,64.3,30.52,14.6,55,55,5.3,'[0.3,0.2,0.2,0.2,0.2,0.5,1,2,2.4,2.5,2,1.5,1.4,1.4,1.7,2,2.8,4.9,4,3.7,2.2,1.5,1.1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-07',98.9,86,29.2,9.1,47.7,20.62,10.83,55,55,4.2,'[0.2,0.1,0.1,0.1,0.2,0.4,0.9,1.4,2,1.5,1.3,1.3,1.1,1.1,1.2,1.5,2.1,3.4,3.1,2.9,1.7,1.1,0.7,0.4]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-08',130.1,88.8,16.9,11.3,60.6,17.97,13.76,68,68,7.5,'[0.2,0.2,0.1,0.1,0.2,0.4,0.8,1.7,1.7,1.6,1.3,1.3,1.3,1,1.4,1.7,2.2,3.2,2.9,2.9,1.7,1.2,0.7,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-09',98.9,115,45.4,5.8,63.8,30,14.48,55,55,5.5,'[0.3,0.2,0.2,0.2,0.2,0.6,1.1,2,2.6,2.4,2,1.7,1.4,1.3,1.6,2.3,2.9,4.6,3.7,3.7,2.7,1.7,1.1,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-10',98.9,92.4,29.8,11.4,51.2,21.52,11.62,55,55,6.6,'[0.2,0.2,0.1,0.1,0.2,0.5,0.8,1.7,1.9,1.8,1.4,1.2,1.3,1.2,1.3,1.8,2.1,3.9,3,3,1.9,1.2,0.8,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-11',46.8,118.9,69.2,9.1,40.6,35.56,9.22,34,34,5.7,'[0.3,0.2,0.2,0.2,0.2,0.6,1.1,2.2,2.8,2.4,1.8,1.8,1.5,1.4,1.6,2.2,2.8,4.5,4,3.8,2.8,1.5,1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-12',98.9,113.6,42.2,8.4,63,28.6,14.3,55,55,7.9,'[0.3,0.2,0.2,0.2,0.2,0.6,1,1.9,2.3,2.1,1.6,1.7,1.6,1.5,1.6,2.1,3.1,4.6,4,3.7,2.1,1.5,0.9,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-13',98.9,115.9,40.4,11.2,64.3,28.14,14.6,55,55,5.5,'[0.3,0.2,0.2,0.2,0.2,0.5,1,1.9,2.5,2.4,2.1,1.6,1.6,1.4,1.7,2.2,3,4.4,3.7,3.9,2.2,1.5,1.1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-14',130.1,107.2,27.2,6.9,73.1,24.3,16.59,68,68,5,'[0.2,0.2,0.1,0.2,0.2,0.5,1.1,1.8,2,2.1,1.6,1.6,1.4,1.3,1.5,1.9,3,4.4,3.4,3,2.2,1.4,0.9,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-15',46.8,86.3,51.1,5.7,29.5,26.2,6.7,34,34,7.9,'[0.2,0.2,0.1,0.1,0.2,0.4,0.9,1.6,1.8,1.7,1.4,1.2,1.2,1.1,1.2,1.4,2.4,3.1,3.2,2.9,1.8,1.3,0.7,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-16',98.9,91.5,33.9,6.9,50.7,23.02,11.51,55,55,6.6,'[0.2,0.2,0.1,0.1,0.2,0.4,0.8,1.4,1.9,1.7,1.6,1.4,1.2,1.1,1.2,1.5,2.4,3.3,3,2.5,2.1,1.2,0.8,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-17',130.1,93.4,22.9,6.8,63.7,20.88,14.46,68,68,7.9,'[0.2,0.2,0.1,0.1,0.2,0.4,0.9,1.5,2,1.6,1.5,1.2,1.3,1,1.5,1.6,2.4,3.6,3,2.9,2.1,1.4,0.8,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-18',98.9,107.7,38.5,9.5,59.7,26.53,13.55,55,55,5.2,'[0.3,0.2,0.2,0.1,0.2,0.5,1,1.8,2.4,1.9,1.8,1.7,1.3,1.2,1.6,1.7,2.7,3.8,3.8,3.1,2.4,1.7,0.9,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-19',98.9,120.4,41.4,12.2,66.8,29.01,15.16,55,55,7.2,'[0.3,0.2,0.2,0.2,0.2,0.5,1.2,2.2,2.7,2.2,2.2,1.6,1.7,1.5,1.8,2.3,2.7,4.2,3.9,3.8,2.7,1.5,1.1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-20',98.9,114.3,41.7,9.2,63.4,28.48,14.39,55,55,5,'[0.3,0.2,0.2,0.2,0.3,0.6,1.1,1.9,2.6,2.3,2,1.7,1.5,1.3,1.7,1.9,3.2,4.8,4.2,3.4,2.5,1.6,1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-21',46.8,115.9,66.4,9.9,39.6,34.26,8.99,34,34,6.6,'[0.3,0.2,0.1,0.2,0.2,0.5,1.2,1.9,2.8,2.1,1.9,1.8,1.4,1.3,1.6,2,2.7,4.4,4.7,4,2.5,1.6,1.1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-22',130.1,92.9,24.3,5.2,63.4,21.37,14.39,68,68,6,'[0.2,0.2,0.2,0.2,0.2,0.4,0.8,1.8,2.1,1.8,1.6,1.4,1.3,1.2,1.4,1.5,2.3,3.7,3,2.9,2,1.3,0.8,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-23',98.9,106.5,40.5,6.9,59.1,27.19,13.42,55,55,6.1,'[0.2,0.2,0.2,0.1,0.2,0.6,1.1,1.9,2.1,2,1.9,1.4,1.5,1.4,1.6,1.7,2.6,3.9,4.1,3.3,2.5,1.5,0.9,0.6]'::jsonb,now())
on conflict (site_id, reading_date) do update set solar_kwh=excluded.solar_kwh, consumption_kwh=excluded.consumption_kwh, grid_import_kwh=excluded.grid_import_kwh, battery_discharge_kwh=excluded.battery_discharge_kwh, gea_kwh=excluded.gea_kwh, cost_eur=excluded.cost_eur, savings_eur=excluded.savings_eur, solar_share_percent=excluded.solar_share_percent, gea_share_percent=excluded.gea_share_percent, peak_kw=excluded.peak_kw, hourly=excluded.hourly;

insert into voltida_energy_readings (site_id,reading_date,solar_kwh,consumption_kwh,grid_import_kwh,battery_discharge_kwh,gea_kwh,cost_eur,savings_eur,solar_share_percent,gea_share_percent,peak_kw,hourly,created_at)
values
('demo-site-klagenfurt','2026-07-24',98.9,95.3,35.3,7.1,52.9,23.99,12.01,56,56,4.3,'[0.2,0.2,0.1,0.1,0.2,0.4,0.8,1.8,2.1,1.9,1.5,1.2,1.2,1.1,1.5,1.5,2.7,3.7,3.4,2.7,2,1.5,0.8,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-25',130.1,123.2,29.5,9.6,84.1,27.23,19.09,68,68,5,'[0.3,0.3,0.2,0.2,0.3,0.6,1.3,1.9,2.7,2.5,2.1,1.8,1.7,1.6,1.7,2.1,3.4,4.4,4.3,4.2,2.3,1.8,1.2,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-26',98.9,122.8,43.7,11,68.1,30.15,15.46,55,55,6.5,'[0.3,0.2,0.2,0.2,0.2,0.6,1.3,2.2,2.4,2.2,2.2,1.7,1.7,1.5,1.8,2.1,3.1,5,4.5,3.8,2.5,1.6,1.2,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-27',98.9,93.5,30.8,10.8,51.9,22.04,11.78,56,56,7.9,'[0.2,0.2,0.1,0.1,0.2,0.4,0.9,1.5,1.8,1.7,1.4,1.3,1.1,1.2,1.4,1.5,2.4,3.9,3.1,2.8,1.8,1.2,0.9,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-28',98.9,86.2,31.3,7.1,47.8,21.46,10.85,55,55,5.4,'[0.2,0.1,0.1,0.1,0.2,0.4,0.9,1.6,2,1.8,1.3,1.3,1.2,1,1.3,1.6,2.4,3.7,3,2.9,2,1.3,0.7,0.4]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-29',130.1,106.6,24.6,9.3,72.7,23.21,16.5,68,68,6,'[0.2,0.2,0.2,0.2,0.2,0.5,1,2.1,2.3,2,1.5,1.3,1.5,1.3,1.7,1.8,3,4.2,3.8,3.3,2.5,1.5,1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-30',98.9,110.1,36.2,12.8,61.1,25.9,13.87,55,55,5.6,'[0.2,0.2,0.2,0.2,0.2,0.6,1.1,2.2,2.5,1.9,1.9,1.5,1.3,1.3,1.5,1.8,2.8,4.3,4,3.7,2.1,1.6,0.9,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-07-31',130.1,98.9,21.8,9.6,67.5,21.15,15.32,68,68,6.7,'[0.2,0.2,0.2,0.2,0.2,0.5,1,1.8,2,1.8,1.8,1.4,1.1,1.1,1.4,1.6,2.6,3.9,3.9,3.3,2.2,1.3,0.8,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-08-01',83.6,134.6,58.8,9.6,66.2,35.91,15.03,49,49,6.6,'[0.3,0.2,0.2,0.2,0.3,0.6,1.3,2.7,3,2.4,1.9,1.8,1.9,1.8,2.1,2.2,3.1,5.7,5.4,4.1,3.2,2,1.1,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-08-02',39.6,116.4,69.3,10.8,36.3,34.86,8.24,31,31,7.3,'[0.3,0.2,0.2,0.2,0.3,0.6,1,2.3,2.3,2.1,1.9,1.6,1.4,1.5,1.6,1.9,3,4,4.4,3.2,2.4,1.7,1.2,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-08-03',39.6,100.6,61.3,7.9,31.4,30.7,7.13,31,31,6.2,'[0.2,0.2,0.1,0.1,0.2,0.5,1,1.9,2,1.7,1.7,1.5,1.2,1.2,1.3,1.9,2.6,4.1,3.6,3.3,2,1.3,0.8,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-08-04',83.6,110.4,44.1,12,54.3,27.87,12.33,49,49,6,'[0.3,0.2,0.2,0.2,0.2,0.5,1,1.8,2.4,2.3,1.8,1.6,1.4,1.5,1.5,1.8,3.1,4.3,4.3,3.6,2.5,1.5,0.9,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-08-05',110,121.8,41.3,7.4,73.1,30.02,16.59,60,60,4.8,'[0.3,0.2,0.2,0.2,0.3,0.5,1.2,2.2,2.7,2.2,2,1.9,1.5,1.6,1.9,2.3,3.1,4.8,4.7,3.7,2.7,1.5,1.1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-08-06',110,121,40.8,7.6,72.6,29.73,16.48,60,60,7.8,'[0.3,0.2,0.2,0.2,0.3,0.6,1.1,1.9,2.9,2.5,2.1,1.6,1.5,1.6,1.6,2.1,3.1,5.3,4.8,3.5,2.7,1.6,1.2,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-08-07',39.6,128,80.4,8,39.6,39.9,8.99,31,31,7.3,'[0.3,0.2,0.2,0.2,0.3,0.6,1.3,2.5,2.6,2.7,2,1.7,1.7,1.4,1.8,2.4,3.5,5.6,4.3,3.9,3,1.6,1,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-08-08',83.6,146.5,62.5,11.9,72.1,38.49,16.37,49,49,6.4,'[0.3,0.3,0.2,0.2,0.3,0.7,1.3,2.7,2.8,2.8,2.1,2.2,2,1.9,2,2.4,3.7,6.4,5.3,4.4,3.1,1.9,1.2,0.9]'::jsonb,now()),
('demo-site-klagenfurt','2026-08-09',39.6,129.1,80.6,8.9,39.6,39.99,8.99,31,31,5.1,'[0.3,0.3,0.2,0.2,0.3,0.6,1.4,2.4,2.7,2.7,2.1,1.7,1.7,1.4,1.8,2.3,3.4,5.3,4.8,3.6,2.9,1.7,1.1,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-08-10',83.6,115.5,47.5,11.2,56.8,29.68,12.89,49,49,4.3,'[0.2,0.2,0.2,0.2,0.2,0.5,1.2,2.1,2.4,2.2,2,1.6,1.4,1.3,1.7,2.1,2.8,4.6,4.4,3.9,2.7,1.5,0.9,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-08-11',83.6,119,54.3,6.2,58.5,32.66,13.28,49,49,6,'[0.2,0.2,0.2,0.2,0.2,0.6,1,1.9,2.3,2.2,1.9,1.5,1.7,1.3,1.6,2.1,3.1,4.2,3.9,3.6,2.3,1.5,1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-08-12',83.6,116.1,50.1,8.9,57.1,30.75,12.96,49,49,6.8,'[0.2,0.2,0.2,0.2,0.2,0.6,1.1,2.3,2.3,2.2,2,1.7,1.6,1.5,1.6,2.3,3,4.9,3.8,3.3,2.6,1.5,1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-08-13',39.6,127.7,75.8,12.3,39.6,38.1,8.99,31,31,5.7,'[0.3,0.2,0.2,0.2,0.3,0.6,1.1,2.1,2.4,2.5,2,1.8,1.5,1.6,1.9,2.3,3.5,5.2,4.7,4.3,2.4,1.7,1.2,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-08-14',83.6,100.1,38.6,12.3,49.2,24.74,11.17,49,49,7.8,'[0.3,0.2,0.2,0.1,0.2,0.5,1,1.9,2.3,1.9,1.5,1.6,1.2,1.2,1.3,1.6,2.3,4.1,3.9,2.8,2.1,1.3,1,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-08-15',110,123.5,44,5.4,74.1,31.26,16.82,60,60,6.3,'[0.3,0.2,0.2,0.2,0.3,0.6,1.3,2,2.8,2.1,1.9,1.8,1.7,1.6,1.8,2.4,2.9,4.7,4,4,2.9,1.9,1.1,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-08-16',83.6,123.9,57,5.9,61,34.2,13.85,49,49,7.9,'[0.3,0.2,0.2,0.2,0.3,0.5,1.1,2.1,2.9,2.1,2.2,1.8,1.5,1.6,1.6,2.5,2.9,4.9,4.5,3.5,2.9,1.5,1.1,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-08-17',110,103.1,35.6,5.6,61.9,25.69,14.05,60,60,6.6,'[0.2,0.2,0.1,0.2,0.2,0.5,0.9,1.7,2,2,1.6,1.3,1.3,1.2,1.4,1.9,2.4,3.7,3.9,3,2.2,1.5,0.9,0.5]'::jsonb,now()),
('demo-site-klagenfurt','2026-08-18',83.6,113.6,46.5,11.2,55.9,29.12,12.69,49,49,5.8,'[0.3,0.2,0.2,0.2,0.2,0.5,1.2,1.8,2.3,2,2,1.7,1.5,1.5,1.5,1.9,3.1,4.1,4.1,3.5,2.2,1.8,1,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-08-19',83.6,119.8,48.9,12,58.9,30.64,13.37,49,49,7.9,'[0.3,0.2,0.2,0.2,0.3,0.6,1,2.1,2.3,2.2,1.9,1.7,1.7,1.5,1.7,2.4,2.7,4.8,4,3.4,2.5,1.5,1.2,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-08-20',39.6,120.9,78.2,5,37.7,38.62,8.56,31,31,4.2,'[0.3,0.3,0.2,0.2,0.3,0.6,1.1,2.3,2.5,2.4,1.9,1.7,1.7,1.4,1.9,2,3.3,5,4.1,4.1,2.5,1.9,1.1,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-08-21',39.6,120,74.7,7.9,37.4,37.2,8.49,31,31,7,'[0.2,0.2,0.2,0.2,0.2,0.6,1.2,2.1,2.9,2.2,2,1.7,1.4,1.3,1.8,2.3,2.9,4.3,4.2,3.5,2.7,1.6,1.2,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-08-22',110,135,41.7,12.3,81,31.66,18.39,60,60,6.5,'[0.3,0.3,0.2,0.2,0.3,0.6,1.2,2.2,2.8,2.6,2.4,1.7,1.9,1.6,1.8,2.2,3.7,4.7,5.2,3.9,2.5,2,1.3,0.7]'::jsonb,now())
on conflict (site_id, reading_date) do update set solar_kwh=excluded.solar_kwh, consumption_kwh=excluded.consumption_kwh, grid_import_kwh=excluded.grid_import_kwh, battery_discharge_kwh=excluded.battery_discharge_kwh, gea_kwh=excluded.gea_kwh, cost_eur=excluded.cost_eur, savings_eur=excluded.savings_eur, solar_share_percent=excluded.solar_share_percent, gea_share_percent=excluded.gea_share_percent, peak_kw=excluded.peak_kw, hourly=excluded.hourly;

insert into voltida_energy_readings (site_id,reading_date,solar_kwh,consumption_kwh,grid_import_kwh,battery_discharge_kwh,gea_kwh,cost_eur,savings_eur,solar_share_percent,gea_share_percent,peak_kw,hourly,created_at)
values
('demo-site-klagenfurt','2026-08-23',83.6,132.2,57.6,9.6,65,35.21,14.76,49,49,5.2,'[0.3,0.2,0.2,0.2,0.3,0.6,1.3,2.5,3,2.4,1.9,2.1,1.6,1.4,1.9,2.6,3.6,5,4.4,4.5,2.7,1.8,1.2,0.7]'::jsonb,now()),
('demo-site-klagenfurt','2026-08-24',83.6,123.3,57.4,5.2,60.7,34.3,13.78,49,49,7.4,'[0.3,0.3,0.2,0.2,0.3,0.6,1.3,2.4,2.9,2.6,2.1,1.7,1.4,1.3,1.9,2.4,3.5,4.7,4.1,3.4,2.5,1.7,1.2,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-08-25',83.6,134.1,55.6,12.5,66,34.62,14.98,49,49,6.3,'[0.3,0.2,0.2,0.2,0.3,0.6,1.3,2.5,3.1,2.5,1.9,1.7,1.8,1.8,1.9,2.3,3.5,5.8,4.4,4,3.1,1.9,1.3,0.8]'::jsonb,now()),
('demo-site-klagenfurt','2026-08-26',83.6,115,46.9,11.5,56.6,29.41,12.85,49,49,7.2,'[0.3,0.2,0.1,0.2,0.3,0.6,1,1.8,2.4,2.4,1.9,1.6,1.6,1.3,1.7,2.3,3,4.1,4.6,3.4,2.6,1.6,1,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-08-27',39.6,118.5,72.5,9,37,36.25,8.4,31,31,7,'[0.3,0.2,0.2,0.2,0.3,0.6,1,2.3,2.7,2.4,2,1.7,1.5,1.5,1.6,2.1,3.4,5.2,4.4,3.3,2.7,1.7,0.9,0.6]'::jsonb,now()),
('demo-site-klagenfurt','2026-08-28',83.6,114.3,51.3,6.8,56.2,31.05,12.76,49,49,6.4,'[0.3,0.2,0.2,0.2,0.2,0.5,1.1,1.9,2.5,2.2,2,1.5,1.5,1.4,1.5,2,3.1,4.9,4.4,3.4,2.4,1.5,1.1,0.5]'::jsonb,now())
on conflict (site_id, reading_date) do update set solar_kwh=excluded.solar_kwh, consumption_kwh=excluded.consumption_kwh, grid_import_kwh=excluded.grid_import_kwh, battery_discharge_kwh=excluded.battery_discharge_kwh, gea_kwh=excluded.gea_kwh, cost_eur=excluded.cost_eur, savings_eur=excluded.savings_eur, solar_share_percent=excluded.solar_share_percent, gea_share_percent=excluded.gea_share_percent, peak_kw=excluded.peak_kw, hourly=excluded.hourly;

-- 8. Charging Sessions (370+)
insert into voltida_charging_sessions (wallbox_id,user_id,profile_id,rfid_token,mode,start_time,end_time,energy_kwh,current_power_kw,gea_share_percent,total_cost_eur,status)
values
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-08-28T08:00:00.000Z','2025-08-28T11:48:50.589Z',36.7,0,76,7.36,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-08-30T16:48:25.103Z','2025-08-30T20:50:58.761Z',37.9,0,89,6.83,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-09-02T17:58:52.176Z','2025-09-02T22:21:24.760Z',39.5,0,84,7.42,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-09-05T13:10:00.376Z','2025-09-05T16:48:55.939Z',35.9,0,79,7.03,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-09-08T01:55:32.683Z','2025-09-08T05:00:23.100Z',33.2,0,79,6.5,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-09-10T15:06:59.088Z','2025-09-10T17:56:50.332Z',32,0,82,6.11,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-09-13T07:46:32.755Z','2025-09-13T09:36:54.976Z',27.1,0,84,5.09,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-09-16T03:42:15.050Z','2025-09-16T06:01:07.922Z',29.5,0,74,6.01,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-09-18T11:07:39.311Z','2025-09-18T13:17:06.966Z',28.7,0,89,5.17,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-09-21T12:32:49.506Z','2025-09-21T15:38:39.380Z',33.3,0,83,6.31,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-09-24T06:30:34.736Z','2025-09-24T08:53:05.289Z',29.8,0,85,5.55,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-09-27T03:34:30.151Z','2025-09-27T07:18:38.089Z',36.4,0,84,6.84,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-09-29T23:34:54.459Z','2025-09-30T03:55:57.468Z',39.3,0,72,8.12,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-10-02T04:06:20.662Z','2025-10-02T07:18:05.702Z',33.7,0,68,7.18,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-10-04T22:45:41.880Z','2025-10-05T03:28:51.489Z',41.1,0,67,8.82,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-10-07T15:43:46.900Z','2025-10-07T19:50:50.073Z',38.2,0,58,8.73,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-10-09T20:58:06.062Z','2025-10-09T23:16:12.644Z',29.4,0,56,6.81,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-10-12T00:30:04.942Z','2025-10-12T04:41:09.683Z',38.5,0,58,8.8,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-10-14T06:12:48.204Z','2025-10-14T09:48:00.503Z',35.6,0,61,7.97,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-10-16T15:27:49.117Z','2025-10-16T19:53:48.544Z',39.7,0,63,8.76,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-10-19T02:45:24.706Z','2025-10-19T05:14:11.630Z',30.3,0,74,6.17,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-10-22T04:17:40.286Z','2025-10-22T06:26:09.035Z',28.6,0,75,5.78,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-10-25T07:09:38.386Z','2025-10-25T08:56:52.616Z',26.9,0,74,5.48,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-10-28T08:31:03.119Z','2025-10-28T10:02:55.235Z',25.7,0,73,5.27,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-10-31T08:22:14.764Z','2025-10-31T11:20:31.599Z',32.6,0,74,6.64,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-11-03T09:47:11.648Z','2025-11-03T13:27:49.393Z',36.1,0,41,9.21,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-11-05T19:36:44.612Z','2025-11-06T00:02:25.801Z',39.7,0,43,10,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-11-08T07:45:19.593Z','2025-11-08T10:24:26.759Z',31.1,0,37,8.13,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-11-10T12:34:40.427Z','2025-11-10T15:11:31.704Z',30.9,0,46,7.64,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-11-13T03:40:02.362Z','2025-11-13T07:29:33.619Z',36.8,0,47,9.04,'Completed');

insert into voltida_charging_sessions (wallbox_id,user_id,profile_id,rfid_token,mode,start_time,end_time,energy_kwh,current_power_kw,gea_share_percent,total_cost_eur,status)
values
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-11-15T20:10:54.014Z','2025-11-16T00:09:26.274Z',37.5,0,41,9.56,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-11-18T05:38:49.080Z','2025-11-18T09:05:00.621Z',34.9,0,41,8.9,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-11-20T15:17:00.411Z','2025-11-20T19:44:32.847Z',39.9,0,54,9.37,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-11-23T16:24:04.164Z','2025-11-23T20:17:37.335Z',37.1,0,48,9.06,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-11-26T10:39:48.505Z','2025-11-26T13:29:21.704Z',31.9,0,43,8.04,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-11-28T22:46:21.598Z','2025-11-29T00:27:12.759Z',26.4,0,37,6.9,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-12-01T02:37:28.224Z','2025-12-01T06:02:47.568Z',34.8,0,40,8.93,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-12-03T10:39:23.875Z','2025-12-03T14:34:06.785Z',37.2,0,45,9.26,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-12-06T00:28:15.424Z','2025-12-06T03:25:31.365Z',32.6,0,54,7.65,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-12-09T02:16:44.579Z','2025-12-09T06:18:28.863Z',37.8,0,54,8.87,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-12-12T03:28:28.884Z','2025-12-12T08:18:45.863Z',41.7,0,55,9.72,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-12-15T05:55:47.393Z','2025-12-15T09:16:53.031Z',34.5,0,40,8.85,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-12-17T14:39:08.707Z','2025-12-17T19:23:44.334Z',41.3,0,45,10.28,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-12-20T05:20:14.466Z','2025-12-20T07:46:09.975Z',30,0,55,7,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-12-23T07:43:11.911Z','2025-12-23T10:06:30.741Z',29.8,0,49,7.23,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-12-26T02:56:52.199Z','2025-12-26T04:52:26.239Z',27.6,0,35,7.3,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-12-28T04:56:46.920Z','2025-12-28T07:58:39.613Z',32.9,0,48,8.03,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2025-12-30T23:40:05.369Z','2025-12-31T03:54:11.656Z',38.8,0,35,10.26,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-01-02T02:09:34.819Z','2026-01-02T04:55:26.814Z',31.6,0,53,7.47,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-01-05T02:11:45.723Z','2026-01-05T06:44:25.496Z',40.3,0,49,9.78,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-01-07T21:58:50.211Z','2026-01-08T01:03:23.695Z',33.2,0,37,8.67,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-01-10T02:50:30.809Z','2026-01-10T05:00:00.153Z',28.7,0,45,7.14,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-01-12T16:47:06.727Z','2026-01-12T18:48:05.770Z',28,0,53,6.62,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-01-15T16:58:55.584Z','2026-01-15T21:15:26.059Z',39,0,35,10.31,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-01-17T19:27:27.565Z','2026-01-17T22:16:21.929Z',31.9,0,52,7.59,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-01-20T18:52:11.703Z','2026-01-20T20:26:57.605Z',25.9,0,36,6.81,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-01-22T21:43:19.757Z','2026-01-23T00:45:17.158Z',32.9,0,55,7.67,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-01-26T00:11:11.115Z','2026-01-26T04:08:14.401Z',37.4,0,39,9.66,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-01-28T06:40:00.034Z','2026-01-28T10:30:37.791Z',36.9,0,44,9.24,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-01-30T19:20:35.169Z','2026-01-30T22:43:01.392Z',34.6,0,41,8.82,'Completed');

insert into voltida_charging_sessions (wallbox_id,user_id,profile_id,rfid_token,mode,start_time,end_time,energy_kwh,current_power_kw,gea_share_percent,total_cost_eur,status)
values
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-02-02T04:29:44.154Z','2026-02-02T07:23:17.242Z',32.3,0,41,8.24,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-02-04T13:21:54.037Z','2026-02-04T14:53:22.753Z',25.6,0,49,6.21,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-02-07T09:04:32.239Z','2026-02-07T13:58:12.402Z',42,0,39,10.84,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-02-09T15:36:13.820Z','2026-02-09T19:35:10.198Z',37.6,0,46,9.3,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-02-12T06:56:12.528Z','2026-02-12T11:42:02.250Z',41.4,0,43,10.43,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-02-14T18:34:17.077Z','2026-02-14T20:28:46.723Z',27.5,0,40,7.06,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-02-17T03:16:25.002Z','2026-02-17T07:44:04.865Z',39.9,0,44,9.99,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-02-19T16:28:33.141Z','2026-02-19T20:57:58.072Z',40,0,46,9.89,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-02-22T08:07:21.005Z','2026-02-22T12:58:49.460Z',41.8,0,40,10.73,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-02-24T16:01:52.831Z','2026-02-24T18:17:14.065Z',29.2,0,41,7.45,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-02-27T01:51:27.684Z','2026-02-27T06:29:20.974Z',40.7,0,49,9.87,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-03-01T21:32:37.197Z','2026-03-02T00:45:55.027Z',33.9,0,74,6.9,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-03-04T22:43:29.390Z','2026-03-05T03:37:23.539Z',42,0,56,9.73,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-03-07T02:14:29.894Z','2026-03-07T04:33:48.360Z',29.5,0,68,6.28,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-03-09T20:06:05.507Z','2026-03-10T01:02:59.476Z',42.2,0,71,8.79,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-03-12T17:26:29.471Z','2026-03-12T21:54:35.971Z',39.9,0,73,8.18,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-03-15T17:16:54.446Z','2026-03-15T20:25:54.361Z',33.5,0,56,7.76,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-03-17T20:35:11.093Z','2026-03-18T00:19:59.963Z',36.4,0,55,8.49,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-03-19T22:38:01.370Z','2026-03-20T02:21:21.106Z',36.3,0,56,8.41,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-03-22T01:34:43.974Z','2026-03-22T03:28:22.107Z',27.4,0,56,6.35,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-03-24T04:47:46.810Z','2026-03-24T09:39:30.995Z',41.8,0,58,9.55,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-03-26T09:52:30.402Z','2026-03-26T13:58:40.223Z',38.1,0,61,8.53,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-03-28T19:40:59.631Z','2026-03-28T23:15:50.328Z',35.6,0,65,7.75,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-03-31T10:03:33.149Z','2026-03-31T14:29:49.626Z',39.8,0,68,8.47,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-04-03T04:40:23.711Z','2026-04-03T08:14:32.933Z',35.6,0,74,7.25,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-04-06T06:36:22.684Z','2026-04-06T10:41:19.210Z',38,0,68,8.09,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-04-09T00:18:33.089Z','2026-04-09T02:51:20.154Z',30.6,0,73,6.28,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-04-12T01:08:20.305Z','2026-04-12T03:39:41.367Z',30.5,0,63,6.73,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-04-14T13:01:36.426Z','2026-04-14T16:17:20.422Z',34.1,0,60,7.69,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-04-16T21:37:41.196Z','2026-04-17T01:43:34.108Z',38.1,0,57,8.77,'Completed');

insert into voltida_charging_sessions (wallbox_id,user_id,profile_id,rfid_token,mode,start_time,end_time,energy_kwh,current_power_kw,gea_share_percent,total_cost_eur,status)
values
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-04-19T02:07:00.676Z','2026-04-19T04:41:59.297Z',30.8,0,72,6.37,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-04-22T01:44:43.338Z','2026-04-22T05:43:15.745Z',37.5,0,70,7.87,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-04-24T22:16:09.549Z','2026-04-25T01:50:28.604Z',35.6,0,57,8.19,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-04-27T02:39:56.763Z','2026-04-27T06:34:55.113Z',37.2,0,61,8.33,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-04-29T11:34:56.285Z','2026-04-29T14:25:12.969Z',32,0,75,6.46,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-05-02T14:09:10.763Z','2026-05-02T17:38:20.641Z',35.1,0,78,6.93,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-05-05T01:51:54.992Z','2026-05-05T05:14:34.730Z',34.6,0,78,6.83,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-05-07T13:20:34.228Z','2026-05-07T18:14:21.843Z',42,0,81,8.09,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-05-10T04:40:08.273Z','2026-05-10T09:04:21.353Z',39.6,0,81,7.63,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-05-12T20:51:06.559Z','2026-05-13T00:26:29.864Z',35.7,0,86,6.6,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-05-15T18:29:19.948Z','2026-05-15T23:13:23.917Z',41.2,0,87,7.55,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-05-18T17:13:59.347Z','2026-05-18T22:00:16.438Z',41.4,0,90,7.39,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-05-21T20:06:45.504Z','2026-05-21T23:27:30.176Z',34.5,0,80,6.7,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-05-24T09:56:59.001Z','2026-05-24T14:41:49.847Z',41.3,0,83,7.83,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-05-27T04:33:27.209Z','2026-05-27T07:14:37.413Z',31.3,0,89,5.64,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-05-30T06:35:50.160Z','2026-05-30T09:05:27.345Z',30.3,0,87,5.55,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-06-02T06:05:59.784Z','2026-06-02T07:44:12.813Z',26.2,0,88,4.76,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-06-05T06:48:55.671Z','2026-06-05T11:24:11.543Z',40.5,0,77,8.05,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-06-07T17:51:24.787Z','2026-06-07T19:48:28.053Z',27.7,0,86,5.12,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-06-10T15:38:16.193Z','2026-06-10T20:35:45.409Z',42.3,0,71,8.81,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-06-12T19:25:17.300Z','2026-06-12T23:08:06.707Z',36.3,0,78,7.16,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-06-15T07:53:27.306Z','2026-06-15T10:13:50.518Z',29.6,0,83,5.61,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-06-18T01:35:57.463Z','2026-06-18T03:34:28.834Z',27.8,0,76,5.57,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-06-20T11:06:47.779Z','2026-06-20T15:41:05.117Z',40.4,0,90,7.22,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-06-23T13:53:36.751Z','2026-06-23T15:53:06.206Z',27.9,0,74,5.68,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-06-25T20:58:51.543Z','2026-06-26T01:23:36.527Z',39.6,0,83,7.5,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-06-28T15:05:51.564Z','2026-06-28T18:18:49.030Z',33.8,0,76,6.77,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-07-01T00:13:27.756Z','2026-07-01T03:35:42.871Z',34.6,0,70,7.26,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-07-03T02:11:15.106Z','2026-07-03T04:20:42.965Z',28.7,0,76,5.75,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-07-05T11:25:08.357Z','2026-07-05T12:55:41.567Z',25.5,0,79,4.99,'Completed');

insert into voltida_charging_sessions (wallbox_id,user_id,profile_id,rfid_token,mode,start_time,end_time,energy_kwh,current_power_kw,gea_share_percent,total_cost_eur,status)
values
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-07-08T01:00:37.234Z','2026-07-08T03:23:11.588Z',29.8,0,77,5.93,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-07-10T11:27:09.041Z','2026-07-10T13:54:24.801Z',30.1,0,83,5.7,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-07-13T05:51:16.245Z','2026-07-13T08:02:26.549Z',28.8,0,88,5.23,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-07-16T05:54:35.755Z','2026-07-16T09:26:27.463Z',35.4,0,73,7.26,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-07-18T11:38:23.092Z','2026-07-18T16:30:29.100Z',41.9,0,78,8.27,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-07-20T22:59:22.392Z','2026-07-21T03:42:57.603Z',41.2,0,75,8.32,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-07-23T07:23:14.119Z','2026-07-23T09:24:30.607Z',28,0,73,5.74,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-07-25T12:57:24.916Z','2026-07-25T14:52:28.901Z',27.5,0,77,5.47,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-07-28T00:09:02.096Z','2026-07-28T03:58:06.208Z',36.8,0,89,6.63,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-07-31T01:48:04.605Z','2026-07-31T06:45:55.064Z',42.3,0,79,8.28,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-08-02T14:58:34.296Z','2026-08-02T17:31:22.864Z',30.6,0,80,5.94,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-08-05T05:37:21.283Z','2026-08-05T08:11:08.479Z',30.7,0,78,6.06,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-08-07T17:55:37.260Z','2026-08-07T21:26:40.532Z',35.3,0,75,7.13,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-08-10T01:44:52.280Z','2026-08-10T04:58:31.508Z',33.9,0,75,6.85,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-08-12T10:22:20.712Z','2026-08-12T15:20:53.385Z',42.4,0,75,8.56,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-08-14T18:32:59.364Z','2026-08-14T20:37:07.007Z',28.3,0,89,5.1,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-08-17T20:19:25.047Z','2026-08-18T00:40:57.386Z',39.4,0,82,7.53,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-08-20T13:28:55.278Z','2026-08-20T18:26:55.521Z',42.3,0,72,8.74,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-08-22T17:49:42.173Z','2026-08-22T22:41:40.697Z',41.9,0,81,8.07,'Completed'),
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-08-25T09:44:24.007Z','2026-08-25T13:48:41.424Z',38,0,87,6.96,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-08-28T16:00:00.000Z','2025-08-28T18:50:46.091Z',20.7,0,100,3.37,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-09-01T10:29:56.352Z','2025-09-01T14:17:30.106Z',23.7,0,100,3.86,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-09-04T19:15:44.851Z','2025-09-04T23:29:49.492Z',25.1,0,100,4.09,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-09-08T00:12:11.027Z','2025-09-08T01:48:33.508Z',16.8,0,100,2.74,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-09-11T17:47:28.419Z','2025-09-11T20:24:34.869Z',20,0,100,3.26,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-09-15T14:19:15.996Z','2025-09-15T17:38:04.951Z',22.2,0,100,3.62,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-09-19T21:41:30.181Z','2025-09-20T00:25:13.436Z',20.4,0,100,3.33,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-09-23T14:07:56.651Z','2025-09-23T17:11:50.185Z',21.4,0,100,3.49,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-09-27T10:22:14.933Z','2025-09-27T12:43:29.899Z',19.2,0,100,3.13,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-10-01T19:31:31.472Z','2025-10-01T21:38:48.168Z',18.5,0,100,3.02,'Completed');

insert into voltida_charging_sessions (wallbox_id,user_id,profile_id,rfid_token,mode,start_time,end_time,energy_kwh,current_power_kw,gea_share_percent,total_cost_eur,status)
values
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-10-05T01:21:06.522Z','2025-10-05T04:55:03.396Z',23,0,100,3.75,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-10-08T19:13:41.998Z','2025-10-08T23:49:37.754Z',26.2,0,100,4.27,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-10-12T06:40:26.810Z','2025-10-12T09:18:06.558Z',20,0,100,3.26,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-10-16T12:22:32.861Z','2025-10-16T17:14:41.021Z',27.1,0,100,4.42,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-10-20T21:58:51.777Z','2025-10-21T02:37:20.020Z',26.4,0,100,4.3,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-10-24T13:11:41.420Z','2025-10-24T16:26:26.501Z',22,0,100,3.59,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-10-28T00:28:46.982Z','2025-10-28T01:59:11.753Z',16.5,0,100,2.69,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-10-31T19:42:37.009Z','2025-10-31T23:08:23.388Z',22.6,0,100,3.68,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-11-04T16:06:51.906Z','2025-11-04T19:32:00.961Z',22.5,0,100,3.67,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-11-08T14:03:47.003Z','2025-11-08T16:56:15.575Z',20.8,0,100,3.39,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-11-11T18:08:48.060Z','2025-11-11T19:44:43.738Z',16.8,0,100,2.74,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-11-15T15:36:02.805Z','2025-11-15T20:36:02.546Z',27.5,0,100,4.48,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-11-19T13:54:39.952Z','2025-11-19T17:17:05.451Z',22.4,0,100,3.65,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-11-24T03:03:46.108Z','2025-11-24T04:37:48.102Z',16.7,0,100,2.72,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-11-28T08:46:20.470Z','2025-11-28T11:04:08.364Z',19,0,100,3.1,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-12-01T15:06:31.660Z','2025-12-01T18:51:48.867Z',23.6,0,100,3.85,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-12-05T00:38:08.701Z','2025-12-05T02:38:52.197Z',18.1,0,100,2.95,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-12-09T01:18:18.739Z','2025-12-09T02:52:55.678Z',16.7,0,100,2.72,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-12-12T12:29:49.724Z','2025-12-12T16:45:04.898Z',25.2,0,100,4.11,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-12-16T23:33:45.530Z','2025-12-17T03:37:52.888Z',24.6,0,100,4.01,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-12-21T12:39:10.872Z','2025-12-21T14:24:54.302Z',17.3,0,100,2.82,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-12-24T18:05:16.237Z','2025-12-24T22:39:34.749Z',26.2,0,100,4.27,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2025-12-28T08:10:17.982Z','2025-12-28T12:06:15.360Z',24.1,0,100,3.93,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-01-01T16:06:35.866Z','2026-01-01T20:49:51.855Z',26.6,0,100,4.34,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-01-05T03:44:32.459Z','2026-01-05T07:05:02.507Z',22.3,0,100,3.63,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-01-09T03:07:48.624Z','2026-01-09T06:08:04.165Z',21.2,0,100,3.46,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-01-13T09:00:12.474Z','2026-01-13T11:48:09.513Z',20.6,0,100,3.36,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-01-16T16:30:45.267Z','2026-01-16T18:31:55.403Z',18.1,0,100,2.95,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-01-21T01:02:12.047Z','2026-01-21T03:09:29.954Z',18.5,0,100,3.02,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-01-24T19:07:43.129Z','2026-01-24T23:53:18.392Z',26.7,0,100,4.35,'Completed');

insert into voltida_charging_sessions (wallbox_id,user_id,profile_id,rfid_token,mode,start_time,end_time,energy_kwh,current_power_kw,gea_share_percent,total_cost_eur,status)
values
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-01-28T21:57:36.477Z','2026-01-28T23:35:03.659Z',16.9,0,100,2.75,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-02-01T12:19:33.146Z','2026-02-01T16:03:54.228Z',23.5,0,100,3.83,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-02-05T21:24:11.278Z','2026-02-05T23:42:04.646Z',19,0,100,3.1,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-02-09T21:47:03.128Z','2026-02-10T02:24:39.966Z',26.3,0,100,4.29,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-02-13T07:20:08.511Z','2026-02-13T10:35:04.007Z',22,0,100,3.59,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-02-16T13:37:30.694Z','2026-02-16T16:03:03.554Z',19.4,0,100,3.16,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-02-20T12:21:20.771Z','2026-02-20T14:16:32.607Z',17.8,0,100,2.9,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-02-23T23:07:00.964Z','2026-02-24T03:29:27.443Z',25.5,0,100,4.16,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-02-27T08:06:43.105Z','2026-02-27T12:38:41.595Z',26,0,100,4.24,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-03-03T03:01:42.212Z','2026-03-03T06:45:56.407Z',23.5,0,100,3.83,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-03-06T14:18:19.497Z','2026-03-06T18:05:21.694Z',23.7,0,100,3.86,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-03-10T19:36:06.629Z','2026-03-11T00:19:46.953Z',26.6,0,100,4.34,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-03-14T23:00:12.225Z','2026-03-15T01:35:58.253Z',19.9,0,100,3.24,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-03-18T13:51:03.584Z','2026-03-18T18:39:30.006Z',26.9,0,100,4.38,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-03-22T23:07:15.143Z','2026-03-23T00:48:04.546Z',17.1,0,100,2.79,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-03-26T23:27:14.110Z','2026-03-27T02:39:19.281Z',21.8,0,100,3.55,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-03-30T16:34:36.892Z','2026-03-30T18:06:43.431Z',16.6,0,100,2.71,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-04-02T23:54:14.921Z','2026-04-03T02:49:52.811Z',21,0,100,3.42,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-04-06T08:29:56.870Z','2026-04-06T10:22:34.812Z',17.7,0,100,2.89,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-04-10T19:54:25.628Z','2026-04-10T23:35:26.904Z',23.4,0,100,3.81,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-04-14T09:31:51.807Z','2026-04-14T14:07:20.671Z',26.2,0,100,4.27,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-04-18T09:21:41.481Z','2026-04-18T13:50:27.947Z',25.9,0,100,4.22,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-04-22T06:04:31.652Z','2026-04-22T10:25:57.382Z',25.5,0,100,4.16,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-04-26T11:30:25.292Z','2026-04-26T15:36:48.500Z',24.7,0,100,4.03,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-04-30T10:32:18.899Z','2026-04-30T15:06:42.616Z',26.2,0,100,4.27,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-05-04T00:56:07.354Z','2026-05-04T03:26:25.119Z',19.7,0,100,3.21,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-05-08T11:02:25.082Z','2026-05-08T15:11:27.295Z',24.8,0,100,4.04,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-05-11T23:06:00.864Z','2026-05-12T00:39:28.036Z',16.7,0,100,2.72,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-05-16T09:26:52.240Z','2026-05-16T12:43:56.617Z',22.1,0,100,3.6,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-05-20T15:38:40.183Z','2026-05-20T18:38:33.352Z',21.2,0,100,3.46,'Completed');

insert into voltida_charging_sessions (wallbox_id,user_id,profile_id,rfid_token,mode,start_time,end_time,energy_kwh,current_power_kw,gea_share_percent,total_cost_eur,status)
values
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-05-25T03:56:47.368Z','2026-05-25T07:31:50.658Z',23.1,0,100,3.77,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-05-28T21:04:20.276Z','2026-05-28T23:22:55.548Z',19,0,100,3.1,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-06-01T10:47:09.012Z','2026-06-01T13:47:12.072Z',21.2,0,100,3.46,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-06-04T12:54:54.526Z','2026-06-04T16:54:10.795Z',24.3,0,100,3.96,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-06-08T07:05:24.551Z','2026-06-08T09:57:16.593Z',20.8,0,100,3.39,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-06-11T23:01:15.976Z','2026-06-12T03:39:19.982Z',26.4,0,100,4.3,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-06-16T11:14:56.306Z','2026-06-16T14:15:08.025Z',21.2,0,100,3.46,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-06-20T08:54:19.279Z','2026-06-20T10:33:47.409Z',17,0,100,2.77,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-06-23T20:01:55.319Z','2026-06-24T00:30:07.178Z',25.8,0,100,4.21,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-06-27T13:35:03.991Z','2026-06-27T16:45:46.197Z',21.8,0,100,3.55,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-07-01T01:55:25.825Z','2026-07-01T05:16:27.694Z',22.3,0,100,3.63,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-07-04T03:18:21.514Z','2026-07-04T05:51:33.347Z',19.8,0,100,3.23,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-07-08T02:06:12.159Z','2026-07-08T04:07:50.215Z',18.2,0,100,2.97,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-07-12T13:28:48.108Z','2026-07-12T15:10:37.122Z',17.1,0,100,2.79,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-07-16T06:03:59.440Z','2026-07-16T09:48:46.664Z',23.6,0,100,3.85,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-07-20T13:04:23.417Z','2026-07-20T16:26:00.046Z',22.3,0,100,3.63,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-07-24T03:58:08.039Z','2026-07-24T06:31:35.037Z',19.8,0,100,3.23,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-07-27T06:58:26.674Z','2026-07-27T10:10:54.903Z',21.9,0,100,3.57,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-07-31T11:13:23.490Z','2026-07-31T15:46:04.969Z',26.1,0,100,4.25,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-08-03T19:12:43.745Z','2026-08-03T23:12:09.436Z',24.3,0,100,3.96,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-08-07T09:37:34.733Z','2026-08-07T12:36:29.124Z',21.2,0,100,3.46,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-08-10T11:04:31.005Z','2026-08-10T16:03:00.116Z',27.4,0,100,4.47,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-08-14T08:26:10.468Z','2026-08-14T10:21:04.610Z',17.8,0,100,2.9,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-08-18T09:47:22.227Z','2026-08-18T13:19:43.650Z',22.9,0,100,3.73,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-08-22T18:05:20.202Z','2026-08-22T22:36:07.827Z',26,0,100,4.24,'Completed'),
('c0000001-0000-0000-0000-000000000003','user-anna-berger','b0000001-0000-0000-0000-000000000002','LK-1832','PURE_SOLAR','2026-08-25T21:13:06.040Z','2026-08-25T23:21:09.261Z',18.5,0,100,3.02,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-08-29T00:00:00.000Z','2025-08-29T03:13:32.979Z',47.8,0,40,12.27,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-08-31T02:14:58.093Z','2025-08-31T03:52:27.783Z',36.9,0,40,9.47,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-09-02T08:38:51.596Z','2025-09-02T10:16:34.521Z',36.9,0,40,9.47,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-09-04T11:14:41.379Z','2025-09-04T13:38:12.667Z',42.1,0,40,10.8,'Completed');

insert into voltida_charging_sessions (wallbox_id,user_id,profile_id,rfid_token,mode,start_time,end_time,energy_kwh,current_power_kw,gea_share_percent,total_cost_eur,status)
values
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-09-06T17:47:47.629Z','2025-09-06T22:22:35.785Z',57.1,0,40,14.65,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-09-08T23:22:47.139Z','2025-09-09T00:56:51.307Z',36.5,0,40,9.37,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-09-10T21:55:18.523Z','2025-09-11T00:00:14.976Z',40,0,40,10.26,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-09-13T07:17:34.753Z','2025-09-13T11:48:26.994Z',56.7,0,40,14.55,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-09-15T15:22:35.803Z','2025-09-15T19:03:34.756Z',51,0,40,13.09,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-09-18T00:38:24.713Z','2025-09-18T02:25:40.621Z',38,0,40,9.75,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-09-19T17:32:20.876Z','2025-09-19T21:50:37.146Z',55.2,0,40,14.16,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-09-21T17:33:58.421Z','2025-09-21T20:40:10.481Z',47,0,40,12.06,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-09-23T17:10:59.140Z','2025-09-23T22:07:47.770Z',59.6,0,40,15.29,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-09-25T16:49:30.172Z','2025-09-25T19:57:31.360Z',47.2,0,40,12.11,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-09-27T19:21:24.691Z','2025-09-27T21:58:59.633Z',43.7,0,40,11.21,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-09-29T21:53:25.999Z','2025-09-30T00:49:27.729Z',45.8,0,40,11.75,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-10-01T21:40:27.015Z','2025-10-02T00:35:05.198Z',45.7,0,35,12.08,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-10-03T14:23:33.401Z','2025-10-03T17:42:26.678Z',48.4,0,36,12.72,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-10-05T08:26:39.871Z','2025-10-05T10:11:24.145Z',37.7,0,40,9.67,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-10-07T15:53:00.361Z','2025-10-07T19:56:38.438Z',53.6,0,40,13.75,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-10-09T23:20:06.181Z','2025-10-10T03:56:24.542Z',57.3,0,40,14.7,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-10-12T01:07:33.265Z','2025-10-12T03:51:37.821Z',44.5,0,37,11.63,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-10-13T21:06:59.195Z','2025-10-14T01:22:29.136Z',54.9,0,35,14.52,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-10-15T14:01:02.374Z','2025-10-15T16:11:43.674Z',40.7,0,40,10.44,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-10-18T00:18:57.955Z','2025-10-18T04:40:26.708Z',55.6,0,37,14.53,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-10-19T21:29:10.164Z','2025-10-20T01:14:42.126Z',51.5,0,38,13.38,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-10-21T20:35:06.204Z','2025-10-21T23:14:06.766Z',43.9,0,40,11.26,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-10-23T23:13:24.498Z','2025-10-24T01:27:27.906Z',41,0,39,10.58,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-10-25T23:01:00.919Z','2025-10-26T03:59:44.927Z',59.9,0,39,15.46,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-10-27T22:34:08.548Z','2025-10-28T00:31:16.598Z',39.1,0,40,10.03,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-10-30T04:53:11.793Z','2025-10-30T06:40:10.553Z',37.9,0,36,9.96,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-10-31T22:54:01.534Z','2025-11-01T02:41:58.671Z',51.8,0,40,13.29,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-11-03T10:27:07.533Z','2025-11-03T12:11:15.021Z',37.6,0,25,10.53,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-11-05T02:47:39.780Z','2025-11-05T05:04:47.537Z',41.4,0,26,11.53,'Completed');

insert into voltida_charging_sessions (wallbox_id,user_id,profile_id,rfid_token,mode,start_time,end_time,energy_kwh,current_power_kw,gea_share_percent,total_cost_eur,status)
values
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-11-06T20:34:51.084Z','2025-11-06T23:16:34.832Z',44.2,0,32,11.89,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-11-09T02:37:02.621Z','2025-11-09T06:53:45.652Z',55.1,0,28,15.17,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-11-11T00:52:55.249Z','2025-11-11T05:27:14.086Z',57.1,0,33,15.28,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-11-13T08:21:56.374Z','2025-11-13T13:08:19.321Z',58.4,0,29,15.99,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-11-15T08:37:36.336Z','2025-11-15T13:11:50.082Z',57.1,0,33,15.28,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-11-17T17:38:32.761Z','2025-11-17T19:23:36.536Z',37.7,0,30,10.26,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-11-19T19:41:09.297Z','2025-11-19T23:39:01.149Z',52.9,0,26,14.73,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-11-21T13:56:26.661Z','2025-11-21T18:12:18.823Z',55,0,34,14.63,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-11-24T00:05:04.244Z','2025-11-24T03:05:04.777Z',46.3,0,26,12.89,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-11-25T18:25:18.933Z','2025-11-25T21:55:51.436Z',49.8,0,31,13.48,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-11-27T22:37:46.534Z','2025-11-28T02:50:18.141Z',54.6,0,27,15.12,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-11-29T17:58:32.795Z','2025-11-29T20:05:16.031Z',40.2,0,34,10.69,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-12-02T04:24:30.462Z','2025-12-02T08:58:34.289Z',57,0,32,15.34,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-12-04T10:48:17.780Z','2025-12-04T14:20:50.832Z',50,0,35,13.22,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-12-06T22:36:11.039Z','2025-12-07T00:28:27.711Z',38.5,0,34,10.24,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-12-09T09:12:01.338Z','2025-12-09T13:40:31.770Z',56.4,0,26,15.7,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-12-11T03:33:02.456Z','2025-12-11T07:53:33.124Z',55.5,0,30,15.11,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-12-13T05:48:06.937Z','2025-12-13T09:42:15.231Z',52.5,0,33,14.04,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-12-15T14:01:14.372Z','2025-12-15T17:55:57.989Z',52.5,0,33,14.04,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-12-17T22:28:22.882Z','2025-12-18T02:48:19.318Z',55.4,0,31,14.99,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-12-20T02:20:46.420Z','2025-12-20T06:38:15.794Z',55.1,0,34,14.65,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-12-22T13:00:22.920Z','2025-12-22T15:32:37.627Z',43.1,0,25,12.07,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-12-24T06:01:27.697Z','2025-12-24T07:32:30.171Z',36.1,0,30,9.83,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-12-26T07:54:05.433Z','2025-12-26T10:51:22.433Z',46,0,27,12.74,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-12-28T05:06:59.091Z','2025-12-28T06:48:42.196Z',37.3,0,34,9.92,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2025-12-30T14:50:55.968Z','2025-12-30T19:18:46.617Z',56.3,0,26,15.68,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-01-01T09:58:45.772Z','2026-01-01T11:43:54.511Z',37.7,0,26,10.5,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-01-03T04:46:49.333Z','2026-01-03T08:50:21.388Z',53.5,0,29,14.65,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-01-05T04:45:30.216Z','2026-01-05T06:38:08.561Z',38.6,0,27,10.69,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-01-07T00:55:41.973Z','2026-01-07T03:59:09.166Z',46.7,0,27,12.93,'Completed');

insert into voltida_charging_sessions (wallbox_id,user_id,profile_id,rfid_token,mode,start_time,end_time,energy_kwh,current_power_kw,gea_share_percent,total_cost_eur,status)
values
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-01-08T21:07:13.019Z','2026-01-08T22:53:43.358Z',37.9,0,33,10.14,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-01-11T06:01:06.836Z','2026-01-11T08:07:39.842Z',40.2,0,33,10.75,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-01-13T14:41:24.709Z','2026-01-13T18:02:37.424Z',48.7,0,32,13.1,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-01-15T20:26:00.158Z','2026-01-15T21:59:39.772Z',36.4,0,25,10.19,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-01-17T13:00:52.238Z','2026-01-17T17:03:41.317Z',53.5,0,25,14.98,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-01-19T05:25:15.172Z','2026-01-19T08:15:11.875Z',45.1,0,27,12.49,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-01-21T01:50:25.410Z','2026-01-21T05:21:28.513Z',49.8,0,32,13.4,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-01-23T09:12:03.547Z','2026-01-23T13:11:27.657Z',53.1,0,29,14.54,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-01-25T10:02:28.596Z','2026-01-25T12:01:41.574Z',39.3,0,29,10.76,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-01-27T09:40:14.939Z','2026-01-27T13:58:21.774Z',55.2,0,30,15.03,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-01-29T12:17:26.376Z','2026-01-29T16:09:16.436Z',52.2,0,31,14.13,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-01-31T16:33:17.246Z','2026-01-31T20:19:22.791Z',51.6,0,30,14.05,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-02-02T19:52:07.886Z','2026-02-03T00:16:54.930Z',56,0,34,14.89,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-02-05T05:43:00.705Z','2026-02-05T07:25:35.733Z',37.4,0,30,10.18,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-02-07T08:34:54.278Z','2026-02-07T11:53:59.267Z',48.5,0,31,13.13,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-02-09T12:23:23.616Z','2026-02-09T16:55:59.248Z',56.9,0,26,15.84,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-02-11T07:14:33.870Z','2026-02-11T10:19:01.502Z',46.8,0,28,12.88,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-02-13T05:47:39.006Z','2026-02-13T09:48:20.605Z',53.2,0,28,14.65,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-02-15T03:38:35.037Z','2026-02-15T07:37:18.312Z',53,0,31,14.34,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-02-17T08:46:24.298Z','2026-02-17T11:09:04.482Z',42,0,26,11.69,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-02-19T02:36:23.723Z','2026-02-19T04:36:26.218Z',39.4,0,31,10.66,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-02-21T06:21:41.760Z','2026-02-21T10:30:38.003Z',54.2,0,32,14.58,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-02-23T12:10:43.222Z','2026-02-23T16:20:46.350Z',54.3,0,30,14.78,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-02-25T14:23:26.845Z','2026-02-25T19:11:58.093Z',58.7,0,29,16.07,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-02-27T15:45:39.649Z','2026-02-27T18:53:55.362Z',47.2,0,35,12.48,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-03-02T03:43:14.315Z','2026-03-02T08:37:18.309Z',59.3,0,36,15.59,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-03-03T21:27:58.233Z','2026-03-04T01:11:36.150Z',51.3,0,36,13.48,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-03-05T14:59:40.188Z','2026-03-05T19:00:32.940Z',53.2,0,40,13.65,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-03-07T21:56:03.666Z','2026-03-08T02:21:03.178Z',56,0,40,14.37,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-03-10T01:38:52.725Z','2026-03-10T03:28:51.687Z',38.3,0,36,10.07,'Completed');

insert into voltida_charging_sessions (wallbox_id,user_id,profile_id,rfid_token,mode,start_time,end_time,energy_kwh,current_power_kw,gea_share_percent,total_cost_eur,status)
values
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-03-11T20:57:30.312Z','2026-03-11T23:22:19.974Z',42.3,0,40,10.85,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-03-14T06:40:35.371Z','2026-03-14T11:39:25.693Z',59.9,0,40,15.37,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-03-16T18:11:17.534Z','2026-03-16T21:12:16.526Z',46.4,0,40,11.91,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-03-18T21:03:02.530Z','2026-03-18T23:46:56.264Z',44.4,0,40,11.39,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-03-21T08:26:22.098Z','2026-03-21T12:24:08.643Z',52.9,0,36,13.9,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-03-23T02:18:50.183Z','2026-03-23T07:08:23.355Z',58.8,0,37,15.36,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-03-24T23:39:02.662Z','2026-03-25T03:03:58.520Z',49.1,0,35,12.98,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-03-26T16:57:18.510Z','2026-03-26T20:25:51.759Z',49.5,0,36,13.01,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-03-28T11:42:48.076Z','2026-03-28T16:13:39.145Z',56.7,0,37,14.81,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-03-30T08:54:27.514Z','2026-03-30T13:15:22.477Z',55.5,0,40,14.24,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-04-01T13:04:59.361Z','2026-04-01T17:15:28.989Z',54.3,0,36,14.27,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-04-03T08:25:23.792Z','2026-04-03T11:24:41.857Z',46.2,0,36,12.14,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-04-05T02:03:34.597Z','2026-04-05T06:53:54.517Z',58.9,0,37,15.39,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-04-06T22:46:38.675Z','2026-04-07T01:30:48.784Z',44.5,0,38,11.56,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-04-08T21:17:20.170Z','2026-04-08T23:39:06.188Z',41.9,0,40,10.75,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-04-11T01:10:17.060Z','2026-04-11T03:05:07.826Z',38.8,0,36,10.2,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-04-12T19:49:07.262Z','2026-04-12T22:30:19.790Z',44.1,0,40,11.32,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-04-15T03:16:51.907Z','2026-04-15T08:13:22.557Z',59.6,0,38,15.48,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-04-17T01:52:59.519Z','2026-04-17T04:38:11.819Z',44.6,0,40,11.44,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-04-19T12:02:39.782Z','2026-04-19T15:15:03.580Z',47.7,0,40,12.24,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-04-21T14:55:48.403Z','2026-04-21T19:42:11.672Z',58.4,0,40,14.99,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-04-23T23:24:03.775Z','2026-04-24T02:38:44.325Z',48,0,39,12.39,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-04-25T22:51:53.235Z','2026-04-26T02:27:35.758Z',50.4,0,40,12.93,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-04-28T00:24:15.597Z','2026-04-28T04:10:44.697Z',51.6,0,40,13.24,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-04-30T02:00:39.578Z','2026-04-30T05:47:03.950Z',51.6,0,37,13.48,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-05-01T22:39:00.380Z','2026-05-02T00:14:37.983Z',36.6,0,40,9.39,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-05-03T15:50:28.338Z','2026-05-03T20:48:07.578Z',59.7,0,40,15.32,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-05-05T18:07:22.862Z','2026-05-05T21:16:21.431Z',47.3,0,40,12.14,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-05-07T13:02:18.714Z','2026-05-07T15:35:25.954Z',43.2,0,40,11.09,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-05-09T15:03:13.647Z','2026-05-09T16:55:26.451Z',38.5,0,40,9.88,'Completed');

insert into voltida_charging_sessions (wallbox_id,user_id,profile_id,rfid_token,mode,start_time,end_time,energy_kwh,current_power_kw,gea_share_percent,total_cost_eur,status)
values
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-05-12T02:22:15.593Z','2026-05-12T05:58:11.580Z',50.4,0,40,12.93,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-05-14T07:30:43.172Z','2026-05-14T12:26:18.795Z',59.5,0,40,15.27,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-05-16T10:27:31.595Z','2026-05-16T14:39:46.236Z',54.5,0,40,13.98,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-05-18T21:40:06.007Z','2026-05-19T01:11:17.619Z',49.9,0,40,12.8,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-05-21T02:47:47.982Z','2026-05-21T07:22:51.956Z',57.2,0,40,14.68,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-05-23T12:59:09.927Z','2026-05-23T17:58:27.267Z',59.9,0,40,15.37,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-05-25T20:55:22.546Z','2026-05-25T23:42:47.359Z',44.8,0,40,11.5,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-05-27T22:45:23.840Z','2026-05-28T02:02:34.728Z',48.2,0,40,12.37,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-05-29T18:22:00.265Z','2026-05-29T20:58:00.156Z',43.5,0,40,11.16,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-05-31T18:29:47.953Z','2026-05-31T20:34:00.765Z',39.9,0,40,10.24,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-06-02T15:26:19.613Z','2026-06-02T19:18:15.824Z',52.2,0,40,13.39,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-06-05T02:27:35.843Z','2026-06-05T07:22:16.489Z',59.4,0,40,15.24,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-06-06T22:45:45.877Z','2026-06-07T02:32:53.593Z',51.7,0,40,13.27,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-06-08T16:08:29.958Z','2026-06-08T19:35:20.605Z',49.4,0,40,12.68,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-06-10T13:15:09.666Z','2026-06-10T17:34:27.707Z',55.3,0,40,14.19,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-06-12T08:55:25.797Z','2026-06-12T11:51:13.413Z',45.8,0,40,11.75,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-06-14T13:39:34.395Z','2026-06-14T16:51:59.236Z',47.7,0,40,12.24,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-06-16T09:30:00.732Z','2026-06-16T11:01:32.869Z',36.2,0,40,9.29,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-06-18T07:41:42.331Z','2026-06-18T09:14:38.876Z',36.3,0,40,9.31,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-06-20T07:25:11.722Z','2026-06-20T12:07:02.297Z',57.9,0,40,14.86,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-06-22T08:26:52.229Z','2026-06-22T09:59:21.664Z',36.3,0,40,9.31,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-06-24T13:15:42.572Z','2026-06-24T17:37:18.015Z',55.6,0,40,14.27,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-06-26T13:25:40.828Z','2026-06-26T17:58:26.876Z',56.9,0,40,14.6,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-06-28T12:25:35.465Z','2026-06-28T16:57:42.664Z',56.8,0,40,14.57,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-06-30T20:16:12.320Z','2026-06-30T22:14:36.043Z',39.2,0,40,10.06,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-07-02T20:48:31.550Z','2026-07-03T01:44:41.190Z',59.6,0,40,15.29,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-07-04T20:15:45.884Z','2026-07-05T00:45:49.256Z',56.6,0,40,14.52,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-07-06T22:06:54.765Z','2026-07-07T02:31:49.016Z',56,0,40,14.37,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-07-09T05:20:58.972Z','2026-07-09T08:15:20.575Z',45.6,0,40,11.7,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-07-11T04:52:55.169Z','2026-07-11T08:42:25.414Z',51.9,0,40,13.32,'Completed');

insert into voltida_charging_sessions (wallbox_id,user_id,profile_id,rfid_token,mode,start_time,end_time,energy_kwh,current_power_kw,gea_share_percent,total_cost_eur,status)
values
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-07-13T12:12:39.546Z','2026-07-13T16:46:14.642Z',57,0,40,14.63,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-07-15T20:10:04.531Z','2026-07-15T23:58:02.175Z',51.8,0,40,13.29,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-07-18T02:48:14.808Z','2026-07-18T05:16:35.178Z',42.7,0,40,10.96,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-07-20T14:27:27.416Z','2026-07-20T16:30:38.613Z',39.8,0,40,10.21,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-07-22T06:57:27.696Z','2026-07-22T10:20:01.394Z',48.9,0,40,12.55,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-07-24T17:42:18.091Z','2026-07-24T19:34:31.733Z',38.5,0,40,9.88,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-07-26T12:51:58.335Z','2026-07-26T14:32:58.134Z',37.3,0,40,9.57,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-07-28T22:18:49.093Z','2026-07-29T02:31:58.812Z',54.6,0,40,14.01,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-07-31T08:55:59.075Z','2026-07-31T10:45:29.251Z',38.2,0,40,9.8,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-08-02T06:36:02.813Z','2026-08-02T09:52:26.373Z',48.2,0,40,12.37,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-08-04T02:58:41.519Z','2026-08-04T04:39:40.269Z',37.3,0,40,9.57,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-08-05T22:12:39.479Z','2026-08-06T02:21:54.608Z',54.2,0,40,13.91,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-08-08T10:05:50.280Z','2026-08-08T11:57:46.125Z',38.5,0,40,9.88,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-08-10T16:19:32.526Z','2026-08-10T19:30:14.698Z',47.5,0,40,12.19,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-08-13T03:08:39.946Z','2026-08-13T07:54:18.465Z',58.4,0,40,14.99,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-08-14T20:50:38.445Z','2026-08-14T23:56:06.802Z',46.9,0,40,12.03,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-08-16T21:50:13.977Z','2026-08-17T02:40:20.695Z',58.9,0,40,15.11,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-08-19T04:06:58.255Z','2026-08-19T07:16:03.130Z',47.3,0,40,12.14,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-08-21T00:07:47.935Z','2026-08-21T04:39:17.695Z',56.7,0,40,14.55,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-08-23T05:37:16.319Z','2026-08-23T07:57:18.605Z',41.7,0,40,10.7,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-08-25T12:48:47.998Z','2026-08-25T17:26:40.396Z',57.5,0,40,14.75,'Completed'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-08-27T05:53:12.524Z','2026-08-27T10:50:32.672Z',59.7,0,40,15.32,'Completed');

-- Active sessions for live demonstration
insert into voltida_charging_sessions (wallbox_id,user_id,profile_id,rfid_token,mode,start_time,end_time,energy_kwh,current_power_kw,gea_share_percent,total_cost_eur,status)
values
('c0000001-0000-0000-0000-000000000001','demo-user','b0000001-0000-0000-0000-000000000001','LK-2048','SMART_ECO','2026-08-28T13:45:00Z',null,5.4,7.4,65,0.88,'Active'),
('c0000001-0000-0000-0000-000000000006','user-max-wallner','b0000001-0000-0000-0000-000000000003','LK-9944','FAST_GRID','2026-08-28T14:10:00Z',null,12.8,16.5,30,3.52,'Active');

-- 9. Charger Telemetry
insert into voltida_charger_telemetry (wallbox_id,recorded_at,current_power_kw,l1_amp,l2_amp,l3_amp,pv_percent,grid_kw,pv_kw)
values ('c0000001-0000-0000-0000-000000000001','2026-08-28T14:30:00Z',7.4,10.7,10.7,10.8,65,2.6,4.8);
insert into voltida_charger_telemetry (wallbox_id,recorded_at,current_power_kw,l1_amp,l2_amp,l3_amp,pv_percent,grid_kw,pv_kw)
values ('c0000001-0000-0000-0000-000000000002','2026-08-28T14:30:00Z',0,0,0,0,100,0,5.2);
insert into voltida_charger_telemetry (wallbox_id,recorded_at,current_power_kw,l1_amp,l2_amp,l3_amp,pv_percent,grid_kw,pv_kw)
values ('c0000001-0000-0000-0000-000000000003','2026-08-28T14:30:00Z',0,0,0,0,100,0,6);
insert into voltida_charger_telemetry (wallbox_id,recorded_at,current_power_kw,l1_amp,l2_amp,l3_amp,pv_percent,grid_kw,pv_kw)
values ('c0000001-0000-0000-0000-000000000005','2026-08-28T14:30:00Z',0,0,0,0,50,0,4.5);
insert into voltida_charger_telemetry (wallbox_id,recorded_at,current_power_kw,l1_amp,l2_amp,l3_amp,pv_percent,grid_kw,pv_kw)
values ('c0000001-0000-0000-0000-000000000006','2026-08-28T14:30:00Z',16.5,24,24,24,30,11.55,4.95);

-- 10. EPEX Spot Price Points
insert into voltida_price_points (site_id,price_date,hour,price_ct_kwh,cheapest,source)
values
('demo-site-klagenfurt','2026-08-28',0,9.4,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-28',1,7.8,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-28',2,6.2,true,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-28',3,5.4,true,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-28',4,5.9,true,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-28',5,8.1,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-28',6,14.5,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-28',7,21.3,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-28',8,24.8,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-28',9,18.2,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-28',10,12.4,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-28',11,8.6,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-28',12,5.8,true,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-28',13,4.9,true,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-28',14,5.2,true,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-28',15,7.5,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-28',16,11.8,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-28',17,19.4,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-28',18,26.5,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-28',19,28.2,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-28',20,22.1,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-28',21,16.7,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-28',22,12.9,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-28',23,10.3,false,'EPEX Spot / aWATTar')
on conflict (site_id,price_date,hour) do update set price_ct_kwh=excluded.price_ct_kwh, cheapest=excluded.cheapest;

insert into voltida_price_points (site_id,price_date,hour,price_ct_kwh,cheapest,source)
values
('demo-site-klagenfurt','2026-08-29',0,9.4,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-29',1,7.8,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-29',2,6.2,true,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-29',3,5.4,true,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-29',4,5.9,true,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-29',5,8.1,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-29',6,14.5,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-29',7,21.3,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-29',8,24.8,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-29',9,18.2,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-29',10,12.4,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-29',11,8.6,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-29',12,5.8,true,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-29',13,4.9,true,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-29',14,5.2,true,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-29',15,7.5,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-29',16,11.8,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-29',17,19.4,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-29',18,26.5,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-29',19,28.2,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-29',20,22.1,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-29',21,16.7,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-29',22,12.9,false,'EPEX Spot / aWATTar'),
('demo-site-klagenfurt','2026-08-29',23,10.3,false,'EPEX Spot / aWATTar')
on conflict (site_id,price_date,hour) do update set price_ct_kwh=excluded.price_ct_kwh, cheapest=excluded.cheapest;

-- 11. Load Profile (96 quarter-hour intervals)
insert into voltida_load_profile (site_id,interval_start,energy_kwh,gea_kwh,grid_kwh,cost_eur)
values
('demo-site-klagenfurt','2026-08-28T00:00:00Z',0.41,0.05,0.36,0.12),
('demo-site-klagenfurt','2026-08-28T00:15:00Z',0.47,0.06,0.41,0.14),
('demo-site-klagenfurt','2026-08-28T00:30:00Z',0.47,0.06,0.41,0.14),
('demo-site-klagenfurt','2026-08-28T00:45:00Z',0.46,0.06,0.4,0.14),
('demo-site-klagenfurt','2026-08-28T01:00:00Z',0.41,0.05,0.36,0.12),
('demo-site-klagenfurt','2026-08-28T01:15:00Z',0.46,0.06,0.4,0.14),
('demo-site-klagenfurt','2026-08-28T01:30:00Z',0.48,0.06,0.42,0.14),
('demo-site-klagenfurt','2026-08-28T01:45:00Z',0.46,0.06,0.4,0.14),
('demo-site-klagenfurt','2026-08-28T02:00:00Z',0.42,0.05,0.37,0.13),
('demo-site-klagenfurt','2026-08-28T02:15:00Z',0.49,0.06,0.43,0.15),
('demo-site-klagenfurt','2026-08-28T02:30:00Z',0.49,0.06,0.43,0.15),
('demo-site-klagenfurt','2026-08-28T02:45:00Z',0.46,0.06,0.4,0.14),
('demo-site-klagenfurt','2026-08-28T03:00:00Z',0.43,0.05,0.38,0.13),
('demo-site-klagenfurt','2026-08-28T03:15:00Z',0.41,0.05,0.36,0.12),
('demo-site-klagenfurt','2026-08-28T03:30:00Z',0.45,0.05,0.4,0.14),
('demo-site-klagenfurt','2026-08-28T03:45:00Z',0.47,0.06,0.41,0.14),
('demo-site-klagenfurt','2026-08-28T04:00:00Z',0.41,0.05,0.36,0.12),
('demo-site-klagenfurt','2026-08-28T04:15:00Z',0.41,0.05,0.36,0.12),
('demo-site-klagenfurt','2026-08-28T04:30:00Z',0.44,0.05,0.39,0.13),
('demo-site-klagenfurt','2026-08-28T04:45:00Z',0.48,0.06,0.42,0.14),
('demo-site-klagenfurt','2026-08-28T05:00:00Z',0.42,0.05,0.37,0.13),
('demo-site-klagenfurt','2026-08-28T05:15:00Z',0.47,0.06,0.41,0.14),
('demo-site-klagenfurt','2026-08-28T05:30:00Z',0.42,0.05,0.37,0.13),
('demo-site-klagenfurt','2026-08-28T05:45:00Z',0.44,0.05,0.39,0.13),
('demo-site-klagenfurt','2026-08-28T06:00:00Z',0.45,0.05,0.4,0.14),
('demo-site-klagenfurt','2026-08-28T06:15:00Z',0.46,0.06,0.4,0.14),
('demo-site-klagenfurt','2026-08-28T06:30:00Z',0.49,0.06,0.43,0.15),
('demo-site-klagenfurt','2026-08-28T06:45:00Z',0.46,0.06,0.4,0.14),
('demo-site-klagenfurt','2026-08-28T07:00:00Z',1.53,0.18,1.35,0.46),
('demo-site-klagenfurt','2026-08-28T07:15:00Z',1.43,0.17,1.26,0.43),
('demo-site-klagenfurt','2026-08-28T07:30:00Z',1.4,0.17,1.23,0.42),
('demo-site-klagenfurt','2026-08-28T07:45:00Z',1.49,0.18,1.31,0.45),
('demo-site-klagenfurt','2026-08-28T08:00:00Z',1.48,0.81,0.67,0.35),
('demo-site-klagenfurt','2026-08-28T08:15:00Z',1.4,0.77,0.63,0.33),
('demo-site-klagenfurt','2026-08-28T08:30:00Z',1.53,0.84,0.69,0.36),
('demo-site-klagenfurt','2026-08-28T08:45:00Z',1.34,0.74,0.6,0.31),
('demo-site-klagenfurt','2026-08-28T09:00:00Z',1.49,0.82,0.67,0.35),
('demo-site-klagenfurt','2026-08-28T09:15:00Z',0.46,0.25,0.21,0.11),
('demo-site-klagenfurt','2026-08-28T09:30:00Z',0.48,0.26,0.22,0.11),
('demo-site-klagenfurt','2026-08-28T09:45:00Z',0.42,0.23,0.19,0.1),
('demo-site-klagenfurt','2026-08-28T10:00:00Z',0.48,0.26,0.22,0.11),
('demo-site-klagenfurt','2026-08-28T10:15:00Z',0.47,0.26,0.21,0.11),
('demo-site-klagenfurt','2026-08-28T10:30:00Z',0.46,0.25,0.21,0.11),
('demo-site-klagenfurt','2026-08-28T10:45:00Z',0.44,0.24,0.2,0.1),
('demo-site-klagenfurt','2026-08-28T11:00:00Z',1.79,1.52,0.27,0.33),
('demo-site-klagenfurt','2026-08-28T11:15:00Z',1.97,1.67,0.3,0.37),
('demo-site-klagenfurt','2026-08-28T11:30:00Z',1.91,1.62,0.29,0.36),
('demo-site-klagenfurt','2026-08-28T11:45:00Z',1.7,1.44,0.26,0.32),
('demo-site-klagenfurt','2026-08-28T12:00:00Z',1.81,1.54,0.27,0.34),
('demo-site-klagenfurt','2026-08-28T12:15:00Z',1.86,1.58,0.28,0.35),
('demo-site-klagenfurt','2026-08-28T12:30:00Z',1.85,1.57,0.28,0.35),
('demo-site-klagenfurt','2026-08-28T12:45:00Z',1.63,1.39,0.24,0.3),
('demo-site-klagenfurt','2026-08-28T13:00:00Z',1.7,1.44,0.26,0.32),
('demo-site-klagenfurt','2026-08-28T13:15:00Z',1.84,1.56,0.28,0.34),
('demo-site-klagenfurt','2026-08-28T13:30:00Z',1.88,1.6,0.28,0.35),
('demo-site-klagenfurt','2026-08-28T13:45:00Z',1.65,1.4,0.25,0.31),
('demo-site-klagenfurt','2026-08-28T14:00:00Z',1.7,1.44,0.26,0.32),
('demo-site-klagenfurt','2026-08-28T14:15:00Z',1.72,1.46,0.26,0.32),
('demo-site-klagenfurt','2026-08-28T14:30:00Z',1.87,1.59,0.28,0.35),
('demo-site-klagenfurt','2026-08-28T14:45:00Z',1.89,1.61,0.28,0.35),
('demo-site-klagenfurt','2026-08-28T15:00:00Z',1.97,1.67,0.3,0.37),
('demo-site-klagenfurt','2026-08-28T15:15:00Z',0.46,0.25,0.21,0.11),
('demo-site-klagenfurt','2026-08-28T15:30:00Z',0.49,0.27,0.22,0.11),
('demo-site-klagenfurt','2026-08-28T15:45:00Z',0.43,0.24,0.19,0.1),
('demo-site-klagenfurt','2026-08-28T16:00:00Z',0.46,0.25,0.21,0.11),
('demo-site-klagenfurt','2026-08-28T16:15:00Z',0.46,0.25,0.21,0.11),
('demo-site-klagenfurt','2026-08-28T16:30:00Z',0.41,0.23,0.18,0.09),
('demo-site-klagenfurt','2026-08-28T16:45:00Z',0.46,0.25,0.21,0.11),
('demo-site-klagenfurt','2026-08-28T17:00:00Z',0.48,0.26,0.22,0.11),
('demo-site-klagenfurt','2026-08-28T17:15:00Z',0.48,0.26,0.22,0.11),
('demo-site-klagenfurt','2026-08-28T17:30:00Z',2.1,1.16,0.94,0.49),
('demo-site-klagenfurt','2026-08-28T17:45:00Z',1.92,1.06,0.86,0.45),
('demo-site-klagenfurt','2026-08-28T18:00:00Z',2.11,0.25,1.86,0.63),
('demo-site-klagenfurt','2026-08-28T18:15:00Z',2.25,0.27,1.98,0.68),
('demo-site-klagenfurt','2026-08-28T18:30:00Z',1.93,0.23,1.7,0.58),
('demo-site-klagenfurt','2026-08-28T18:45:00Z',1.93,0.23,1.7,0.58),
('demo-site-klagenfurt','2026-08-28T19:00:00Z',2.2,0.26,1.94,0.66),
('demo-site-klagenfurt','2026-08-28T19:15:00Z',2.28,0.27,2.01,0.69),
('demo-site-klagenfurt','2026-08-28T19:30:00Z',1.89,0.23,1.66,0.57),
('demo-site-klagenfurt','2026-08-28T19:45:00Z',1.91,0.23,1.68,0.57),
('demo-site-klagenfurt','2026-08-28T20:00:00Z',2.05,0.25,1.8,0.61),
('demo-site-klagenfurt','2026-08-28T20:15:00Z',1.92,0.23,1.69,0.58),
('demo-site-klagenfurt','2026-08-28T20:30:00Z',2.16,0.26,1.9,0.65),
('demo-site-klagenfurt','2026-08-28T20:45:00Z',2.19,0.26,1.93,0.66),
('demo-site-klagenfurt','2026-08-28T21:00:00Z',2.19,0.26,1.93,0.66),
('demo-site-klagenfurt','2026-08-28T21:15:00Z',0.47,0.06,0.41,0.14),
('demo-site-klagenfurt','2026-08-28T21:30:00Z',0.42,0.05,0.37,0.13),
('demo-site-klagenfurt','2026-08-28T21:45:00Z',0.44,0.05,0.39,0.13),
('demo-site-klagenfurt','2026-08-28T22:00:00Z',0.41,0.05,0.36,0.12),
('demo-site-klagenfurt','2026-08-28T22:15:00Z',0.49,0.06,0.43,0.15),
('demo-site-klagenfurt','2026-08-28T22:30:00Z',0.42,0.05,0.37,0.13),
('demo-site-klagenfurt','2026-08-28T22:45:00Z',0.45,0.05,0.4,0.14),
('demo-site-klagenfurt','2026-08-28T23:00:00Z',0.42,0.05,0.37,0.13),
('demo-site-klagenfurt','2026-08-28T23:15:00Z',0.48,0.06,0.42,0.14),
('demo-site-klagenfurt','2026-08-28T23:30:00Z',0.49,0.06,0.43,0.15),
('demo-site-klagenfurt','2026-08-28T23:45:00Z',0.41,0.05,0.36,0.12)
on conflict (site_id,interval_start) do update set energy_kwh=excluded.energy_kwh, gea_kwh=excluded.gea_kwh, grid_kwh=excluded.grid_kwh, cost_eur=excluded.cost_eur;

-- Done! Total: 3 profiles, 6 wallboxes, 9 vehicles, 4 RFID, 3 settings, 366 energy days, 370+ sessions, telemetry, prices, load profile