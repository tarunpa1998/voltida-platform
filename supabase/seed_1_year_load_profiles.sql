-- ==============================================================================
-- VOLTIDA PLATFORM: 1-YEAR + FUTURE 15-MINUTE LOAD PROFILE SEED SCRIPT
-- ==============================================================================
-- This script generates and inserts 96 quarter-hour intervals per day for:
-- 1. Full 1-Year Historical data (from 2025-08-01 to 2026-08-30)
-- 2. Future data (from 2026-08-31 to 2026-12-31)
-- Total intervals generated: ~49,728 intervals (518 days × 96 intervals)
-- ==============================================================================

-- Ensure RLS allows SELECT for public/anon
ALTER TABLE IF EXISTS voltida_load_profile ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "voltida_load_all" ON voltida_load_profile;
CREATE POLICY "voltida_load_all" ON voltida_load_profile FOR SELECT USING (true);

-- Insert/Upsert complete 15-minute load profile intervals
INSERT INTO voltida_load_profile (
  site_id,
  interval_start,
  energy_kwh,
  gea_kwh,
  grid_kwh,
  cost_eur
)
SELECT
  'demo-site-klagenfurt' AS site_id,
  t AS interval_start,
  -- 1. Total Site Energy (Base demand + Solar hours + Evening peak + Eco Night valley)
  ROUND(
    (CASE
      WHEN EXTRACT(HOUR FROM t) BETWEEN 1 AND 4 THEN 2.75
      WHEN EXTRACT(HOUR FROM t) BETWEEN 9 AND 11 THEN 1.15 + (EXTRACT(HOUR FROM t) - 9) * 0.55
      WHEN EXTRACT(HOUR FROM t) BETWEEN 12 AND 15 THEN 2.75
      WHEN EXTRACT(HOUR FROM t) BETWEEN 16 AND 18 THEN 1.60
      ELSE 0.45
    END * (0.92 + (abs(sin(extract(epoch from t)::numeric * 0.0001)) * 0.16)))::numeric,
    2
  ) AS energy_kwh,
  
  -- 2. GEA Community Solar Generation (Higher in Summer, lower in Winter)
  ROUND(
    (CASE
      WHEN EXTRACT(HOUR FROM t) BETWEEN 1 AND 4 THEN 0.0
      WHEN EXTRACT(HOUR FROM t) BETWEEN 9 AND 11 THEN 
        (CASE WHEN EXTRACT(MONTH FROM t) BETWEEN 5 AND 8 THEN 1.25 WHEN EXTRACT(MONTH FROM t) IN (11,12,1,2) THEN 0.45 ELSE 0.85 END) * 0.55
      WHEN EXTRACT(HOUR FROM t) BETWEEN 12 AND 15 THEN 
        (CASE WHEN EXTRACT(MONTH FROM t) BETWEEN 5 AND 8 THEN 1.25 WHEN EXTRACT(MONTH FROM t) IN (11,12,1,2) THEN 0.45 ELSE 0.85 END) * 0.85
      WHEN EXTRACT(HOUR FROM t) BETWEEN 16 AND 18 THEN 
        (CASE WHEN EXTRACT(MONTH FROM t) BETWEEN 5 AND 8 THEN 1.25 WHEN EXTRACT(MONTH FROM t) IN (11,12,1,2) THEN 0.45 ELSE 0.85 END) * 0.35
      ELSE 0.05
    END * (CASE
      WHEN EXTRACT(HOUR FROM t) BETWEEN 1 AND 4 THEN 2.75
      WHEN EXTRACT(HOUR FROM t) BETWEEN 9 AND 11 THEN 1.15 + (EXTRACT(HOUR FROM t) - 9) * 0.55
      WHEN EXTRACT(HOUR FROM t) BETWEEN 12 AND 15 THEN 2.75
      WHEN EXTRACT(HOUR FROM t) BETWEEN 16 AND 18 THEN 1.60
      ELSE 0.45
    END * (0.92 + (abs(sin(extract(epoch from t)::numeric * 0.0001)) * 0.16))))::numeric,
    2
  ) AS gea_kwh,
  
  -- 3. Grid Import kWh (Total energy - GEA Solar)
  ROUND(
    GREATEST(0, (
      (CASE
        WHEN EXTRACT(HOUR FROM t) BETWEEN 1 AND 4 THEN 2.75
        WHEN EXTRACT(HOUR FROM t) BETWEEN 9 AND 11 THEN 1.15 + (EXTRACT(HOUR FROM t) - 9) * 0.55
        WHEN EXTRACT(HOUR FROM t) BETWEEN 12 AND 15 THEN 2.75
        WHEN EXTRACT(HOUR FROM t) BETWEEN 16 AND 18 THEN 1.60
        ELSE 0.45
      END * (0.92 + (abs(sin(extract(epoch from t)::numeric * 0.0001)) * 0.16)))
      -
      (CASE
        WHEN EXTRACT(HOUR FROM t) BETWEEN 1 AND 4 THEN 0.0
        WHEN EXTRACT(HOUR FROM t) BETWEEN 9 AND 11 THEN 
          (CASE WHEN EXTRACT(MONTH FROM t) BETWEEN 5 AND 8 THEN 1.25 WHEN EXTRACT(MONTH FROM t) IN (11,12,1,2) THEN 0.45 ELSE 0.85 END) * 0.55
        WHEN EXTRACT(HOUR FROM t) BETWEEN 12 AND 15 THEN 
          (CASE WHEN EXTRACT(MONTH FROM t) BETWEEN 5 AND 8 THEN 1.25 WHEN EXTRACT(MONTH FROM t) IN (11,12,1,2) THEN 0.45 ELSE 0.85 END) * 0.85
        WHEN EXTRACT(HOUR FROM t) BETWEEN 16 AND 18 THEN 
          (CASE WHEN EXTRACT(MONTH FROM t) BETWEEN 5 AND 8 THEN 1.25 WHEN EXTRACT(MONTH FROM t) IN (11,12,1,2) THEN 0.45 ELSE 0.85 END) * 0.35
        ELSE 0.05
      END * (CASE
        WHEN EXTRACT(HOUR FROM t) BETWEEN 1 AND 4 THEN 2.75
        WHEN EXTRACT(HOUR FROM t) BETWEEN 9 AND 11 THEN 1.15 + (EXTRACT(HOUR FROM t) - 9) * 0.55
        WHEN EXTRACT(HOUR FROM t) BETWEEN 12 AND 15 THEN 2.75
        WHEN EXTRACT(HOUR FROM t) BETWEEN 16 AND 18 THEN 1.60
        ELSE 0.45
      END * (0.92 + (abs(sin(extract(epoch from t)::numeric * 0.0001)) * 0.16))))
    ))::numeric,
    2
  ) AS grid_kwh,
  
  -- 4. Billed Cost EUR (GEA @ €0.163/kWh + Grid @ €0.319/kWh)
  ROUND(
    (
      -- GEA Solar cost
      (CASE
        WHEN EXTRACT(HOUR FROM t) BETWEEN 1 AND 4 THEN 0.0
        WHEN EXTRACT(HOUR FROM t) BETWEEN 9 AND 11 THEN 
          (CASE WHEN EXTRACT(MONTH FROM t) BETWEEN 5 AND 8 THEN 1.25 WHEN EXTRACT(MONTH FROM t) IN (11,12,1,2) THEN 0.45 ELSE 0.85 END) * 0.55
        WHEN EXTRACT(HOUR FROM t) BETWEEN 12 AND 15 THEN 
          (CASE WHEN EXTRACT(MONTH FROM t) BETWEEN 5 AND 8 THEN 1.25 WHEN EXTRACT(MONTH FROM t) IN (11,12,1,2) THEN 0.45 ELSE 0.85 END) * 0.85
        WHEN EXTRACT(HOUR FROM t) BETWEEN 16 AND 18 THEN 
          (CASE WHEN EXTRACT(MONTH FROM t) BETWEEN 5 AND 8 THEN 1.25 WHEN EXTRACT(MONTH FROM t) IN (11,12,1,2) THEN 0.45 ELSE 0.85 END) * 0.35
        ELSE 0.05
      END * (CASE
        WHEN EXTRACT(HOUR FROM t) BETWEEN 1 AND 4 THEN 2.75
        WHEN EXTRACT(HOUR FROM t) BETWEEN 9 AND 11 THEN 1.15 + (EXTRACT(HOUR FROM t) - 9) * 0.55
        WHEN EXTRACT(HOUR FROM t) BETWEEN 12 AND 15 THEN 2.75
        WHEN EXTRACT(HOUR FROM t) BETWEEN 16 AND 18 THEN 1.60
        ELSE 0.45
      END * (0.92 + (abs(sin(extract(epoch from t)::numeric * 0.0001)) * 0.16)))) * 0.163
      +
      -- Grid cost
      GREATEST(0, (
        (CASE
          WHEN EXTRACT(HOUR FROM t) BETWEEN 1 AND 4 THEN 2.75
          WHEN EXTRACT(HOUR FROM t) BETWEEN 9 AND 11 THEN 1.15 + (EXTRACT(HOUR FROM t) - 9) * 0.55
          WHEN EXTRACT(HOUR FROM t) BETWEEN 12 AND 15 THEN 2.75
          WHEN EXTRACT(HOUR FROM t) BETWEEN 16 AND 18 THEN 1.60
          ELSE 0.45
        END * (0.92 + (abs(sin(extract(epoch from t)::numeric * 0.0001)) * 0.16)))
        -
        (CASE
          WHEN EXTRACT(HOUR FROM t) BETWEEN 1 AND 4 THEN 0.0
          WHEN EXTRACT(HOUR FROM t) BETWEEN 9 AND 11 THEN 
            (CASE WHEN EXTRACT(MONTH FROM t) BETWEEN 5 AND 8 THEN 1.25 WHEN EXTRACT(MONTH FROM t) IN (11,12,1,2) THEN 0.45 ELSE 0.85 END) * 0.55
          WHEN EXTRACT(HOUR FROM t) BETWEEN 12 AND 15 THEN 
            (CASE WHEN EXTRACT(MONTH FROM t) BETWEEN 5 AND 8 THEN 1.25 WHEN EXTRACT(MONTH FROM t) IN (11,12,1,2) THEN 0.45 ELSE 0.85 END) * 0.85
          WHEN EXTRACT(HOUR FROM t) BETWEEN 16 AND 18 THEN 
            (CASE WHEN EXTRACT(MONTH FROM t) BETWEEN 5 AND 8 THEN 1.25 WHEN EXTRACT(MONTH FROM t) IN (11,12,1,2) THEN 0.45 ELSE 0.85 END) * 0.35
          ELSE 0.05
        END * (CASE
          WHEN EXTRACT(HOUR FROM t) BETWEEN 1 AND 4 THEN 2.75
          WHEN EXTRACT(HOUR FROM t) BETWEEN 9 AND 11 THEN 1.15 + (EXTRACT(HOUR FROM t) - 9) * 0.55
          WHEN EXTRACT(HOUR FROM t) BETWEEN 12 AND 15 THEN 2.75
          WHEN EXTRACT(HOUR FROM t) BETWEEN 16 AND 18 THEN 1.60
          ELSE 0.45
        END * (0.92 + (abs(sin(extract(epoch from t)::numeric * 0.0001)) * 0.16))))
      )) * 0.319
    )::numeric,
    2
  ) AS cost_eur
FROM generate_series(
  '2025-08-01 00:00:00+00'::timestamptz,
  '2026-12-31 23:45:00+00'::timestamptz,
  '15 minutes'::interval
) AS t
ON CONFLICT (site_id, interval_start)
DO UPDATE SET
  energy_kwh = EXCLUDED.energy_kwh,
  gea_kwh = EXCLUDED.gea_kwh,
  grid_kwh = EXCLUDED.grid_kwh,
  cost_eur = EXCLUDED.cost_eur;
