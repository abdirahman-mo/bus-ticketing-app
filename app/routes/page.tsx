import { Suspense } from "react";
import { getDbPool } from "@/lib/db";
import { RouteModal } from "./RouteModal";
import { deleteRouteAction } from "./actions";

interface RouteRow {
  route_id: number;
  origin_city: string;
  destination_city: string;
  distance_km: string | number | null;
  base_fare: string | number | null;
}

async function RoutesTable() {
  const pool = getDbPool();
  const res = await pool.query<RouteRow>(
    "SELECT route_id, origin_city, destination_city, distance_km, base_fare FROM route ORDER BY route_id ASC"
  );

  return (
    <div className="overflow-x-auto rounded border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
          <tr>
            <th className="px-4 py-3">#</th>
            <th className="px-4 py-3">Origin City</th>
            <th className="px-4 py-3">Destination City</th>
            <th className="px-4 py-3">Distance</th>
            <th className="px-4 py-3">Base Fare</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {res.rows.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                No routes found. Click Add Route Details + to add one.
              </td>
            </tr>
          ) : (
            res.rows.map((route) => (
              <tr key={route.route_id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium">{route.route_id}</td>
                <td className="px-4 py-3 font-semibold text-slate-800">{route.origin_city}</td>
                <td className="px-4 py-3 font-semibold text-slate-800">{route.destination_city}</td>
                <td className="px-4 py-3">{route.distance_km ?? 0} km</td>
                <td className="px-4 py-3 font-semibold text-emerald-700">
                  {Number(route.base_fare ?? 0).toFixed(2)}
                </td>
                <td className="px-4 py-3">
                  <form action={deleteRouteAction} className="inline">
                    <input type="hidden" name="route_id" value={route.route_id} />
                    <button
                      type="submit"
                      className="rounded bg-[#DC3545] px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700"
                    >
                      DELETE
                    </button>
                  </form>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default function RoutesPage() {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-800">Route Status</h1>
        <RouteModal />
      </div>

      <Suspense
        fallback={
          <div className="rounded border border-slate-200 bg-white p-6 text-sm text-slate-500">
            Loading routes...
          </div>
        }
      >
        <RoutesTable />
      </Suspense>
    </div>
  );
}

