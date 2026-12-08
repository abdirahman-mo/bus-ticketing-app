import { Suspense } from "react";
import { getDbPool } from "@/lib/db";
import { BusModal } from "./BusModal";
import { deleteBusAction } from "./actions";

interface BusRow {
  bus_name: string;
  total_seats: number;
  amenities: string | null;
  status: string | null;
}

async function BusesTable() {
  const pool = getDbPool();
  const res = await pool.query<BusRow>(
    "SELECT bus_name, total_seats, amenities, status FROM bus ORDER BY bus_name ASC"
  );

  return (
    <div className="overflow-x-auto rounded border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
          <tr>
            <th className="px-4 py-3">#</th>
            <th className="px-4 py-3">Bus Name</th>
            <th className="px-4 py-3">Total Seats</th>
            <th className="px-4 py-3">Amenities</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {res.rows.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                No buses found. Click Add Bus Details + to add one.
              </td>
            </tr>
          ) : (
            res.rows.map((bus, idx) => (
              <tr key={bus.bus_name + "-" + String(idx)} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium">{idx + 1}</td>
                <td className="px-4 py-3 font-semibold text-slate-800">{bus.bus_name}</td>
                <td className="px-4 py-3">{bus.total_seats} seats</td>
                <td className="px-4 py-3 text-slate-600">{bus.amenities || "Standard"}</td>
                <td className="px-4 py-3">
                  <span
                    className={
                      (bus.status || "").toLowerCase() === "active"
                        ? "rounded bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800"
                        : "rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800"
                    }
                  >
                    {bus.status || "Active"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <form action={deleteBusAction} className="inline">
                    <input type="hidden" name="bus_name" value={bus.bus_name} />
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

export default function BusesPage() {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-800">Bus Status</h1>
        <BusModal />
      </div>

      <Suspense
        fallback={
          <div className="rounded border border-slate-200 bg-white p-6 text-sm text-slate-500">
            Loading buses...
          </div>
        }
      >
        <BusesTable />
      </Suspense>
    </div>
  );
}

