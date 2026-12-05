import { Suspense } from "react";
import Link from "next/link";
import { getDbPool } from "@/lib/db";

interface TripOverviewRow {
  trip_id: number;
  origin_city: string;
  destination_city: string;
  departure_datetime: string;
  arrival_datetime: string;
  base_fare: string;
  bus_code: string;
  bus_name: string;
  total_seats: number;
  booked_seats: number;
  status: string;
}

interface DashboardStats {
  totalBookings: number;
  activeBuses: number;
  totalRoutes: number;
  confirmedRevenue: string;
}

async function DashboardContent() {
  let stats: DashboardStats = {
    totalBookings: 0,
    activeBuses: 0,
    totalRoutes: 0,
    confirmedRevenue: "0.00",
  };
  let trips: TripOverviewRow[] = [];
  let dbError = "";

  try {
    const pool = getDbPool();

    const [bookingsRes, busesRes, routesRes, revenueRes, tripsRes] =
      await Promise.all([
        pool.query<{ count: string }>(
          SELECT COUNT(*)::text AS count FROM booking WHERE status = 'Confirmed'
        ),
        pool.query<{ count: string }>(
          SELECT COUNT(*)::text AS count FROM bus WHERE status = 'Active'
        ),
        pool.query<{ count: string }>(
          SELECT COUNT(*)::text AS count FROM route
        ),
        pool.query<{ total: string }>(
          SELECT COALESCE(SUM(fare_paid), 0)::numeric(10,2)::text AS total FROM booking WHERE status = 'Confirmed'
        ),
        pool.query<TripOverviewRow>(`
          SELECT
            t.trip_id,
            r.origin_city,
            r.destination_city,
            t.departure_datetime,
            t.arrival_datetime,
            r.base_fare::text AS base_fare,
            b.bus_code,
            b.bus_name,
            b.total_seats,
            COUNT(bk.booking_id) FILTER (WHERE bk.status = 'Confirmed')::int AS booked_seats,
            t.status
          FROM trip t
          JOIN route r ON r.route_id = t.route_id
          JOIN bus b ON b.bus_id = t.bus_id
          LEFT JOIN booking bk ON bk.trip_id = t.trip_id
          GROUP BY t.trip_id, r.origin_city, r.destination_city, t.departure_datetime, t.arrival_datetime, r.base_fare, b.bus_code, b.bus_name, b.total_seats, t.status
          ORDER BY t.departure_datetime ASC
        `),
      ]);

    stats = {
      totalBookings: Number(bookingsRes.rows[0]?.count ?? 0),
      activeBuses: Number(busesRes.rows[0]?.count ?? 0),
      totalRoutes: Number(routesRes.rows[0]?.count ?? 0),
      confirmedRevenue: revenueRes.rows[0]?.total ?? "0.00",
    };
    trips = tripsRes.rows;
  } catch (err) {
    dbError = err instanceof Error ? err.message : "Database query failed";
  }

  if (dbError) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        <strong>Database notice:</strong> {dbError}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase text-slate-500">
            Confirmed Bookings
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.totalBookings}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase text-slate-500">
            Active Buses
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.activeBuses}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase text-slate-500">
            Routes
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.totalRoutes}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase text-slate-500">
            Confirmed Revenue
          </p>
          <p className="mt-2 text-2xl font-bold text-emerald-700">
            {stats.confirmedRevenue} ETB
          </p>
        </div>
      </div>

      {/* Scheduled Trips & Availability */}
      <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Scheduled Trips & Seat Availability
            </h2>
            <p className="text-xs text-slate-500">
              Live availability calculated from bus capacity minus confirmed bookings
            </p>
          </div>
          <Link
            href="/bookings"
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            + New Booking
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-slate-700">
              <tr>
                <th className="p-3">Route</th>
                <th className="p-3">Bus</th>
                <th className="p-3">Departure</th>
                <th className="p-3">Seats Left</th>
                <th className="p-3">Fare</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {trips.map((trip) => {
                const seatsLeft = trip.total_seats - trip.booked_seats;
                return (
                  <tr
                    key={trip.trip_id}
                    className="border-b last:border-0 hover:bg-slate-50"
                  >
                    <td className="p-3 font-medium">
                      {trip.origin_city} → {trip.destination_city}
                    </td>
                    <td className="p-3">
                      {trip.bus_name}{" "}
                      <span className="text-xs text-slate-500">
                        ({trip.bus_code})
                      </span>
                    </td>
                    <td className="p-3">
                      {new Date(trip.departure_datetime).toLocaleString()}
                    </td>
                    <td className="p-3">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                        {seatsLeft} / {trip.total_seats} open
                      </span>
                    </td>
                    <td className="p-3">{trip.base_fare} ETB</td>
                    <td className="p-3">
                      <Link
                        href={/seats?tripId=${trip.trip_id}}
                        className="font-medium text-blue-600 hover:underline"
                      >
                        View Seats
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          Operations Dashboard
        </h1>
        <p className="text-sm text-slate-600">
          Overview of bookings, active buses, routes, and live seat availability
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600">
            Loading dashboard metrics...
          </div>
        }
      >
        <DashboardContent />
      </Suspense>
    </main>
  );
}