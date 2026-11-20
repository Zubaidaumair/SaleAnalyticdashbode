import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  CircleDollarSign,
  Filter,
  Loader2,
  MousePointerClick,
  RefreshCw,
  Search,
  Users,
} from 'lucide-react';
import { LineChart, BarChart } from '@/components/charts';
import {
  ALL_CATEGORIES,
  ALL_REGIONS,
  WINDOW_OPTIONS,
  fetchRecords,
  filterKey,
  formatMoney,
  formatNumber,
  groupBy,
  groupDaily,
  splitByHalf,
  totalsFor,
  type DashboardFilters,
  type SalesRecord,
} from '@/lib/dashboardData';

const DIMENSION_LABELS: Record<'region' | 'category', string> = {
  region: 'Region',
  category: 'Category',
};

function MetricCard({
  label,
  value,
  delta,
  icon,
}: {
  label: string;
  value: string;
  delta: number;
  icon: React.ReactNode;
}) {
  const up = delta >= 0;
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 hover:border-zinc-700 transition-colors">
      <div className="flex items-center justify-between">
        <span className="text-sm text-zinc-400">{label}</span>
        <span className="text-emerald-400">{icon}</span>
      </div>
      <div className="mt-2 text-3xl font-semibold text-zinc-50 tabular-nums">{value}</div>
      <div className="mt-1 text-sm">
        <span className={up ? 'text-emerald-400' : 'text-red-400'}>
          {up ? '▲' : '▼'} {Math.abs(delta).toFixed(1)}%
        </span>
        <span className="text-zinc-500"> vs prior period</span>
      </div>
    </div>
  );
}

export default function App() {
  const [filters, setFilters] = useState<DashboardFilters>({ regions: [], categories: [], days: 90 });
  const [records, setRecords] = useState<SalesRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dimension, setDimension] = useState<'region' | 'category'>('region');
  const [tableSearch, setTableSearch] = useState('');
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchRecords(filters)
      .then((rows) => {
        if (!cancelled) setRecords(rows);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load data');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [filterKey(filters), reloadNonce]);

  const { metrics, dailySeries, breakdown, tableRows } = useMemo(() => {
    const totals = totalsFor(records);
    const [firstHalf, secondHalf] = splitByHalf(records);
    const prev = totalsFor(firstHalf);
    const curr = totalsFor(secondHalf);

    const delta = (a: number, b: number) => (b > 0 ? ((a - b) / b) * 100 : 0);

    const daily = groupDaily(records).map((d) => ({
      label: new Date(d.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      value: d.revenue,
    }));

    const breakdownRows = groupBy(records, dimension).map((g) => ({
      label: g.name,
      value: g.revenue,
      orders: g.orders,
    }));

    const searchText = tableSearch.trim().toLowerCase();
    const table = records
      .filter((r) => {
        if (!searchText) return true;
        return (
          r.region.toLowerCase().includes(searchText) ||
          r.category.toLowerCase().includes(searchText) ||
          r.date.includes(searchText)
        );
      })
      .slice(-100)
      .reverse();

    return {
      metrics: { totals, revenueDelta: delta(curr.revenue, prev.revenue), ordersDelta: delta(curr.orders, prev.orders), visitorsDelta: delta(curr.visitors, prev.visitors) },
      dailySeries: daily,
      breakdown: breakdownRows,
      tableRows: table,
    };
  }, [records, dimension, tableSearch]);

  const toggleFilter = (kind: 'regions' | 'categories', value: string) => {
    setFilters((f) => {
      const list = f[kind];
      const next = list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
      return { ...f, [kind]: next };
    });
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 bg-zinc-900 border-r border-zinc-800 flex flex-col">
        <div className="px-5 py-5 border-b border-zinc-800 flex items-center gap-2">
          <BarChart3 className="h-6 w-6 text-emerald-400" />
          <div>
            <div className="font-semibold leading-tight">Sales Dashboard</div>
            <div className="text-xs text-zinc-500">streamlit-style analytics</div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2 flex items-center gap-1.5">
              <Filter className="h-3.5 w-3.5" /> Date range
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {WINDOW_OPTIONS.map((d) => (
                <button
                  key={d}
                  onClick={() => setFilters((f) => ({ ...f, days: d }))}
                  className={`px-2 py-1.5 rounded-lg text-sm border transition-colors ${
                    filters.days === d
                      ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300'
                      : 'bg-zinc-800/50 border-zinc-700 text-zinc-300 hover:border-zinc-600'
                  }`}
                >
                  {d} days
                </button>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">Region</h3>
            <div className="space-y-1.5">
              {ALL_REGIONS.map((r) => {
                const checked = filters.regions.length === 0 || filters.regions.includes(r);
                return (
                  <label key={r} className="flex items-center gap-2.5 text-sm text-zinc-300 cursor-pointer hover:text-zinc-100">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleFilter('regions', r)}
                      className="h-4 w-4 rounded border-zinc-600 bg-zinc-800 accent-emerald-500"
                    />
                    {r}
                  </label>
                );
              })}
            </div>
          </section>

          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">Category</h3>
            <div className="space-y-1.5">
              {ALL_CATEGORIES.map((c) => {
                const checked = filters.categories.length === 0 || filters.categories.includes(c);
                return (
                  <label key={c} className="flex items-center gap-2.5 text-sm text-zinc-300 cursor-pointer hover:text-zinc-100">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleFilter('categories', c)}
                      className="h-4 w-4 rounded border-zinc-600 bg-zinc-800 accent-emerald-500"
                    />
                    {c}
                  </label>
                );
              })}
            </div>
          </section>
        </div>

        <div className="px-5 py-4 border-t border-zinc-800 text-xs text-zinc-500">
          Data refreshed from your database
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-8 py-8">
          <header className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold">Sales Analytics</h1>
              <p className="text-sm text-zinc-500 mt-1">
                Last {filters.days} days · {filters.regions.length === 0 ? 'All regions' : `${filters.regions.length} region(s)`} ·{' '}
                {filters.categories.length === 0 ? 'All categories' : `${filters.categories.length} category(ies)`}
              </p>
            </div>
            <button
              onClick={() => setReloadNonce((n) => n + 1)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm font-medium hover:bg-zinc-700 transition-colors"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </header>

          {error && (
            <div className="mb-6 rounded-lg border border-red-900 bg-red-950/50 px-4 py-3 text-sm text-red-300">
              Something went wrong loading the data: {error}
            </div>
          )}

          {loading && records.length === 0 ? (
            <div className="flex items-center justify-center py-40 text-zinc-500">
              <Loader2 className="h-6 w-6 animate-spin mr-2" /> Loading dashboard…
            </div>
          ) : (
            <>
              {/* Metric row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricCard
                  label="Revenue"
                  value={formatMoney(metrics.totals.revenue)}
                  delta={metrics.revenueDelta}
                  icon={<CircleDollarSign className="h-5 w-5" />}
                />
                <MetricCard
                  label="Orders"
                  value={formatNumber(metrics.totals.orders)}
                  delta={metrics.ordersDelta}
                  icon={<Activity className="h-5 w-5" />}
                />
                <MetricCard
                  label="Visitors"
                  value={formatNumber(metrics.totals.visitors)}
                  delta={metrics.visitorsDelta}
                  icon={<Users className="h-5 w-5" />}
                />
                <MetricCard
                  label="Conversion"
                  value={`${metrics.totals.conversionRate.toFixed(2)}%`}
                  delta={metrics.ordersDelta - metrics.visitorsDelta}
                  icon={<MousePointerClick className="h-5 w-5" />}
                />
              </div>

              {/* Revenue over time */}
              <section className="mt-8 bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                <h2 className="text-lg font-semibold mb-1">Revenue over time</h2>
                <p className="text-sm text-zinc-500 mb-4">Daily total across the selected filters</p>
                <div className="h-64">
                  <LineChart data={dailySeries} formatValue={(v) => formatMoney(v)} />
                </div>
              </section>

              {/* Breakdown */}
              <section className="mt-6 bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                <div className="flex items-center justify-between mb-1">
                  <h2 className="text-lg font-semibold">Revenue by {DIMENSION_LABELS[dimension].toLowerCase()}</h2>
                  <div className="flex rounded-lg border border-zinc-700 overflow-hidden">
                    {(['region', 'category'] as const).map((d) => (
                      <button
                        key={d}
                        onClick={() => setDimension(d)}
                        className={`px-3 py-1.5 text-sm transition-colors ${
                          dimension === d ? 'bg-emerald-500/15 text-emerald-300' : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        {DIMENSION_LABELS[d]}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-sm text-zinc-500 mb-4">Total revenue split by {DIMENSION_LABELS[dimension].toLowerCase()}</p>
                <div className="h-64">
                  <BarChart data={breakdown} formatValue={(v) => formatMoney(v)} />
                </div>
              </section>

              {/* Data table */}
              <section className="mt-6 bg-zinc-900 border border-zinc-800 rounded-xl p-6 mb-8">
                <div className="flex items-center justify-between mb-4 gap-4 flex-wrap">
                  <div>
                    <h2 className="text-lg font-semibold">Recent records</h2>
                    <p className="text-sm text-zinc-500">Latest 100 rows matching the filters</p>
                  </div>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                    <input
                      value={tableSearch}
                      onChange={(e) => setTableSearch(e.target.value)}
                      placeholder="Search records…"
                      className="w-64 pl-9 pr-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
                <div className="overflow-x-auto rounded-lg border border-zinc-800">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-zinc-800/60 text-left text-zinc-400">
                        <th className="px-4 py-2.5 font-medium">Date</th>
                        <th className="px-4 py-2.5 font-medium">Region</th>
                        <th className="px-4 py-2.5 font-medium">Category</th>
                        <th className="px-4 py-2.5 font-medium text-right">Revenue</th>
                        <th className="px-4 py-2.5 font-medium text-right">Orders</th>
                        <th className="px-4 py-2.5 font-medium text-right">Visitors</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tableRows.map((r) => (
                        <tr key={r.id} className="border-t border-zinc-800 hover:bg-zinc-800/40 transition-colors">
                          <td className="px-4 py-2.5 text-zinc-300">{r.date}</td>
                          <td className="px-4 py-2.5">{r.region}</td>
                          <td className="px-4 py-2.5">{r.category}</td>
                          <td className="px-4 py-2.5 text-right tabular-nums">{formatMoney(r.revenue, false)}</td>
                          <td className="px-4 py-2.5 text-right tabular-nums">{r.orders.toLocaleString()}</td>
                          <td className="px-4 py-2.5 text-right tabular-nums">{r.visitors.toLocaleString()}</td>
                        </tr>
                      ))}
                      {tableRows.length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-4 py-8 text-center text-zinc-500">
                            No records match your filters.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
