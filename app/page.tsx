import { Suspense } from "react";
import { getDbPool } from "@/lib/db";

interface TicketRow {
  ticket_id: number;
  departure_city: string;
  destination_city: string;
  departure_datetime: string;
  arrival_datetime: string;
  price: number;
  seat_number: number;
}

async function TicketScheduleTable() {
  let tickets: TicketRow[] = [];
  let dbError = "";

  try {
    const pool = getDbPool();
    const result = await pool.query<TicketRow>(`
      SELECT
        ticket_id,
        departure_city,
        destination_city,
        departure_datetime,
        arrival_datetime,
        price,
        seat_number
      FROM ticket
      ORDER BY departure_datetime ASC
      LIMIT 20
    `);
    tickets = result.rows;
  } catch (err) {
    dbError = err instanceof Error ? err.message : "Database connection failed";
  }

  if (dbError) {
    return (
      <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        <strong>Database notice:</strong> {dbError}
      </div>
    );
  }

  if (tickets.length === 0) {
    return (
      <div className="mt-6 rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600">
        No tickets found yet.
      </div>
    );
  }

  return (
    <div className="mt-6 overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="border-b bg-slate-100 text-slate-700">
          <tr>
            <th className="p-3">Route</th>
            <th className="p-3">Departure</th>
            <th className="p-3">Arrival</th>
            <th className="p-3">Seat</th>
            <th className="p-3">Price</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((t) => (
            <tr key={t.ticket_id} className="border-b last:border-0">
              <td className="p-3 font-medium">
                {t.departure_city} → {t.destination_city}
              </td>
              <td className="p-3">
                {new Date(t.departure_datetime).toLocaleString()}
              </td>
              <td className="p-3">
                {new Date(t.arrival_datetime).toLocaleString()}
              </td>
              <td className="p-3">#{t.seat_number}</td>
              <td className="p-3">{t.price}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50 p-8 text-slate-900">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-3xl font-bold">Bus Ticketing System</h1>
        <p className="mt-1 text-sm text-slate-600">
          Live Schedules Powered by Neon
        </p>

        <Suspense
          fallback={
            <div className="mt-6 rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600">
              Loading live schedules...
            </div>
          }
        >
          <TicketScheduleTable />
        </Suspense>
      </div>
    </main>
  );
}