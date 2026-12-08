import { Suspense } from "react";
import { getDbPool } from "@/lib/db";

interface RouteRow {
  origin_city: string;
  destination_city: string;
  distance_km: number | string | null;
  base_fare: number | string | null;
}

async function RoutesTable() {
  const pool = getDbPool();

  const routesRes = await pool.query<RouteRow>(
    "SELECT origin_city, destination_city, distance_km, base_fare FROM route ORDER BY origin_city ASC, destination_city ASC"
  );

  const routes = routesRes.rows;

  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950">
          <tr>
            <th className="px-4 py-3">Origin City</th>
            <th className="px-4 py-3">Destination City</th>
            <th className="px-4 py-3">Distance</th>
            <th className="px-4 py-3">Base Fare</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {routes.length === 0 ? (
            <tr>
              <td colSpan={4} className="px-4 py-8 text-center text-zinc-500">
                No routes found in the database yet.
              </td>
            </tr>
          ) : (
            routes.map((route, idx) => (
              <tr
                key={route.origin_city + "-" + route.destination_city + "-" + String(idx)}
                className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40"
              >
                <td className="px-4 py-3 font-medium">{route.origin_city}</td>
                <td className="px-4 py-3 font-medium">{route.destination_city}</td>
                <td className="px-4 py-3">
                  {route.distance_km != null ? String(route.distance_km) + " km" : "-"}
                </td>
                <td className="px-4 py-3 font-semibold text-emerald-600 dark:text-emerald-400">
                  {route.base_fare != null ? Number(route.base_fare).toFixed(2) : "-"}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Routes &amp; Fares</h1>
        <p className="text-sm text-zinc-500">
          Active corridors, distances, and base fares.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border border-zinc-200 bg-white p-6 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
            Loading routes...
          </div>
        }
      >
        <RoutesTable />
      </Suspense>
    </main>
  );
}

