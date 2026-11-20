import { supabase } from '@/lib/supabase';

export interface SalesRecord {
  id: string;
  date: string;
  region: string;
  category: string;
  revenue: number;
  orders: number;
  visitors: number;
}

export interface DashboardFilters {
  regions: string[]; // empty = all
  categories: string[]; // empty = all
  days: number; // trailing window
}

export const ALL_REGIONS = ['North America', 'Europe', 'Asia Pacific', 'Latin America'];
export const ALL_CATEGORIES = ['Electronics', 'Apparel', 'Home & Garden', 'Health & Beauty'];
export const WINDOW_OPTIONS = [30, 90, 180, 365];

export function filterKey(f: DashboardFilters): string {
  return `${f.regions.slice().sort().join(',')}|${f.categories.slice().sort().join(',')}|${f.days}`;
}

export async function fetchRecords(filters: DashboardFilters): Promise<SalesRecord[]> {
  let query = supabase
    .from('sales_records')
    .select('id, date, region, category, revenue, orders, visitors')
    .gte('date', toDate(filters.days));

  if (filters.regions.length > 0) {
    query = query.in('region', filters.regions);
  }
  if (filters.categories.length > 0) {
    query = query.in('category', filters.categories);
  }

  const { data, error } = await query.order('date', { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    date: row.date,
    region: row.region,
    category: row.category,
    revenue: Number(row.revenue),
    orders: row.orders,
    visitors: row.visitors,
  }));
}

function toDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

export interface Totals {
  revenue: number;
  orders: number;
  visitors: number;
  conversionRate: number;
}

export function totalsFor(rows: SalesRecord[]): Totals {
  const revenue = rows.reduce((sum, r) => sum + r.revenue, 0);
  const orders = rows.reduce((sum, r) => sum + r.orders, 0);
  const visitors = rows.reduce((sum, r) => sum + r.visitors, 0);
  return {
    revenue,
    orders,
    visitors,
    conversionRate: visitors > 0 ? (orders / visitors) * 100 : 0,
  };
}

export function splitByHalf<T>(rows: T[]): [T[], T[]] {
  const mid = Math.floor(rows.length / 2);
  return [rows.slice(0, mid), rows.slice(mid)];
}

export function groupDaily(rows: SalesRecord[]): { date: string; revenue: number; orders: number; visitors: number }[] {
  const map = new Map<string, { date: string; revenue: number; orders: number; visitors: number }>();
  for (const r of rows) {
    const entry = map.get(r.date) ?? { date: r.date, revenue: 0, orders: 0, visitors: 0 };
    entry.revenue += r.revenue;
    entry.orders += r.orders;
    entry.visitors += r.visitors;
    map.set(r.date, entry);
  }
  return Array.from(map.values());
}

export function groupBy(
  rows: SalesRecord[],
  dimension: 'region' | 'category',
): { name: string; revenue: number; orders: number }[] {
  const map = new Map<string, { name: string; revenue: number; orders: number }>();
  for (const r of rows) {
    const key = r[dimension];
    const entry = map.get(key) ?? { name: key, revenue: 0, orders: 0 };
    entry.revenue += r.revenue;
    entry.orders += r.orders;
    map.set(key, entry);
  }
  return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
}

export function formatMoney(value: number, compact = true): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: compact ? 'compact' : 'standard',
    maximumFractionDigits: compact ? 1 : 0,
  }).format(value);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(value);
}
