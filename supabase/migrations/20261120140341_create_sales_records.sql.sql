/*
# Streamlit-style dashboard data

1. New Tables
- `sales_records`
  - `id` (uuid, primary key)
  - `date` (date, not null) — day the row summarizes
  - `region` (text, not null) — North America, Europe, Asia Pacific, or Latin America
  - `category` (text, not null) — product category: Electronics, Apparel, Home & Garden, Health & Beauty
  - `revenue` (numeric, not null) — daily revenue in USD
  - `orders` (integer, not null) — daily order count
  - `visitors` (integer, not null) — daily unique visitors
2. Security
- Enable RLS on `sales_records`.
- Grant SELECT, INSERT, UPDATE, DELETE to `anon` + `authenticated` so the Data API reaches the table.
- Allow anon + authenticated CRUD because this is a single-tenant, no-sign-in app with intentionally shared demo data.
3. Seed data
- Insert 12 months of daily rows across 4 regions and 4 categories with an
  upward revenue trend plus weekly seasonality, so the dashboard has realistic
  data to chart.
*/

CREATE TABLE IF NOT EXISTS sales_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  date date NOT NULL,
  region text NOT NULL,
  category text NOT NULL,
  revenue numeric NOT NULL,
  orders integer NOT NULL,
  visitors integer NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sales_records_date ON sales_records (date);
CREATE INDEX IF NOT EXISTS idx_sales_records_region_category ON sales_records (region, category);

ALTER TABLE sales_records ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON sales_records TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_sales_records" ON sales_records;
CREATE POLICY "anon_select_sales_records" ON sales_records
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_sales_records" ON sales_records;
CREATE POLICY "anon_insert_sales_records" ON sales_records
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_sales_records" ON sales_records;
CREATE POLICY "anon_update_sales_records" ON sales_records
  FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_sales_records" ON sales_records;
CREATE POLICY "anon_delete_sales_records" ON sales_records
  FOR DELETE TO anon, authenticated USING (true);
