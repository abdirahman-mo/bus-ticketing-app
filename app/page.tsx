import { getDbPool } from "@/lib/db";

interface TicketRow {
  TicketID: number;
  DepartureCity: string;
  DestinationCity: string;
  DepartureDateTime: string;
  ArrivalDateTime: string;
  Price: number;
  SeatNumber: number;
}

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let tickets: TicketRow[] = [];
  let dbError = "";

  try {
    const pool = await getDbPool();
    const result = await pool.request().query<TicketRow>(`
      SELECT TOP 20
        TicketID,
        DepartureCity,
        DestinationCity,
        DepartureDateTime,
        ArrivalDateTime,
        Price,
        SeatNumber
      FROM Ticket
      ORDER BY DepartureDateTime ASC
    `);
    tickets = result.recordset;
  } catch (err) {
    dbError = err instanceof Error ? err.message : "Database connection failed";
  }

  return (
    <main className="min-h-screen bg-slate-50 p-8 text-slate-900">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-3xl font-bold">Bus Ticketing System</h1>
        <p className="mt-1 text-sm text-slate-600">
          TicketingSystemDB Live Schedules
        </p>

        {dbError ? (
          <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            <strong>Database notice:</strong> {dbError}
          </div>
        ) : tickets.length === 0 ? (
          <div className="mt-6 rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600">
            No tickets found yet.
          </div>
        ) : (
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
                  <tr key={t.TicketID} className="border-b last:border-0">
                    <td className="p-3 font-medium">
                      {t.DepartureCity} → {t.DestinationCity}
                    </td>
                    <td className="p-3">
                      {new Date(t.DepartureDateTime).toLocaleString()}
                    </td>
                    <td className="p-3">
                      {new Date(t.ArrivalDateTime).toLocaleString()}
                    </td>
                    <td className="p-3">#{t.SeatNumber}</td>
                    <td className="p-3">{t.Price}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}