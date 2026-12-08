import { Suspense } from "react";
import { getDbPool } from "@/lib/db";

interface SummaryRow {
  total_bookings: number;
  confirmed_bookings: number;
  cancelled_bookings: number;
  total_revenue: string;
}

interface RouteReportRow {
  origin_city: string;
  destination_city: string;
  booking_count: number;
  revenue: string;
}

async function ReportsContent() {
  const pool = getDbPool();

  const summaryRes = await pool.query<SummaryRow>(
    "SELECT " +
      "COUNT(*)::int AS total_bookings, " +
      "COUNT(*) FILTER (WHERE LOWER(COALESCE(status, \x27confirmed\x27)) <> \x27cancelled\x27)::int AS confirmed_bookings, " +
      "COUNT(*) FILTER (WHERE LOWER(COALESCE(status, \x27\x27)) = \x27cancelled\x27)::int AS cancelled_bookings, " +
      "COALESCE(SUM(CASE WHEN LOWER(COALESCE(status, \x27confirmed\x27)) <> \x27cancelled\x27 THEN COALESCE(fare_paid, 0) ELSE 0 END), 0)::text AS total_revenue " +
      "FROM booking"
  );

  const byRouteRes = await pool.query<RouteReportRow>(
    "SELECT " +
      "r.origin_city, " +
      "r.destination_city, " +
      "COUNT(b.booking_id)::int AS booking_count, " +
      "COALESCE(SUM(CASE WHEN LOWER(COALESCE(b.status, \x27confirmed\x27)) <> \x27cancelled\x27 THEN COALESCE(b.fare_paid, r.base_fare, 0) ELSE 0 END), 0)::text AS revenue " +
      "FROM route r " +
      "LEFT JOIN trip t ON t.route_id = r.route_id " +
      "LEFT JOIN booking b ON b.trip_id = t.trip_id " +
      "GROUP BY r.origin_city, r.destination_city " +
      "ORDER BY r.origin_city ASC, r.destination_city ASC"
  );

  const summary = summaryRes.rows[0] || {
    total_bookings: 0,
    confirmed_bookings: 0,
    cancelled_bookings: 0,
    total_revenue: "0",
  };
  const routeRows = byRouteRes.rows;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs uppercase text-zinc-500">Total Bookings</p>
          <p className="mt-1 text-2xl font-bold">{summary.total_bookings}</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs uppercase text-zinc-500">Active / Confirmed</p>
          <p className="mt-1 text-2xl font-bold">{summary.confirmed_bookings}</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs uppercase text-zinc-500">Cancelled</p>
          <p className="mt-1 text-2xl font-bold">{summary.cancelled_bookings}</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs uppercase text-zinc-500">Total Revenue</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {Number(summary.total_revenue).toFixed(2)}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950">
            <tr>
              <th className="px-4 py-3">Origin City</th>
              <th className="px-4 py-3">Destination City</th>
              <th className="px-4 py-3">Bookings</th>
              <th className="px-4 py-3">Revenue</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {routeRows.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-zinc-500">
                  No route report data available yet.
                </td>
              </tr>
            ) : (
              routeRows.map((row, idx) => (
                <tr
                  key={row.origin_city + "-" + row.destination_city + "-" + String(idx)}
                  className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40"
                >
                  <td className="px-4 py-3 font-medium">{row.origin_city}</td>
                  <td className="px-4 py-3 font-medium">{row.destination_city}</td>
                  <td className="px-4 py-3">{row.booking_count}</td>
                  <td className="px-4 py-3 font-semibold text-emerald-600 dark:text-emerald-400">
                    {Number(row.revenue).toFixed(2)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function ReportsPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Reports &amp; Analytics</h1>
        <p className="text-sm text-zinc-500">
          Booking volume, ticket statuses, and revenue performance across routes.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border border-zinc-200 bg-white p-6 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
            Loading reports...
          </div>
        }
      >
        <ReportsContent />
      </Suspense>
    </main>
  );
}

