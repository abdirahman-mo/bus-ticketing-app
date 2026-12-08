import { Suspense } from "react";
import { getDbPool } from "@/lib/db";

interface BusRow {
  bus_id: number;
  bus_code: string;
  bus_name: string;
  total_seats: number;
  status: string;
  trip_count: number;
}

async function BusesTable() {
  const pool = getDbPool();

  const busesRes = await pool.query<BusRow>(
    "SELECT " +
      "b.bus_id, " +
      "b.bus_code, " +
      "b.bus_name, " +
      "b.total_seats, " +
      "b.status, " +
      "COUNT(t.trip_id)::int AS trip_count " +
      "FROM bus b " +
      "LEFT JOIN trip t ON t.bus_id = b.bus_id " +
      "GROUP BY b.bus_id, b.bus_code, b.bus_name, b.total_seats, b.status " +
      "ORDER BY b.bus_id ASC"
  );

  const buses = busesRes.rows;

  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950">
          <tr>
            <th className="px-4 py-3">ID</th>
            <th className="px-4 py-3">Code</th>
            <th className="px-4 py-3">Bus Name</th>
            <th className="px-4 py-3">Total Seats</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Assigned Trips</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {buses.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-4 py-8 text-center text-zinc-500">
                No buses found in the database yet.
              </td>
            </tr>
          ) : (
            buses.map((bus) => (
              <tr key={bus.bus_id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                <td className="px-4 py-3 font-medium">#{bus.bus_id}</td>
                <td className="px-4 py-3 font-mono text-xs font-semibold">{bus.bus_code}</td>
                <td className="px-4 py-3 font-medium">{bus.bus_name}</td>
                <td className="px-4 py-3">{String(bus.total_seats) + " seats"}</td>
                <td className="px-4 py-3">{bus.status}</td>
                <td className="px-4 py-3">{bus.trip_count}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default function BusesPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Buses &amp; Fleet</h1>
        <p className="text-sm text-zinc-500">
          Fleet units, seat capacities, operational status, and assigned trips.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border border-zinc-200 bg-white p-6 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
            Loading buses...
          </div>
        }
      >
        <BusesTable />
      </Suspense>
    </main>
  );
}