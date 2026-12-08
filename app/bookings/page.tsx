import { Suspense } from "react";
import { getDbPool } from "@/lib/db";
import { createBooking, cancelBooking } from "@/app/actions/bookings";

interface BookingRow {
  booking_id: number;
  seat_number: number;
  fare_paid: string;
  status: string;
  booked_at: string;
  full_name: string;
  phone: string;
  origin_city: string;
  destination_city: string;
  departure_datetime: string;
  bus_code: string;
}

interface TripItem {
  trip_id: number;
  origin_city: string;
  destination_city: string;
  departure_datetime: string;
  base_fare: string;
  total_seats: number;
}

interface CustomerItem {
  customer_id: number;
  full_name: string;
  phone: string;
}

async function handleCreate(formData: FormData) {
  "use server";
  await createBooking(formData);
}

async function handleCancel(formData: FormData) {
  "use server";
  const bookingId = Number(formData.get("bookingId"));
  await cancelBooking(bookingId);
}

async function BookingsContent() {
  const pool = getDbPool();

  const bookingsSql =
    "SELECT bk.booking_id, bk.seat_number, bk.fare_paid::text AS fare_paid, " +
    "bk.status, bk.booked_at::text AS booked_at, c.full_name, c.phone, " +
    "r.origin_city, r.destination_city, t.departure_datetime::text AS departure_datetime, " +
    "b.bus_code " +
    "FROM booking bk " +
    "JOIN customer c ON c.customer_id = bk.customer_id " +
    "JOIN trip t ON t.trip_id = bk.trip_id " +
    "JOIN route r ON r.route_id = t.route_id " +
    "JOIN bus b ON b.bus_id = t.bus_id " +
    "ORDER BY bk.booking_id DESC";

  const tripsSql =
    "SELECT t.trip_id, r.origin_city, r.destination_city, " +
    "t.departure_datetime::text AS departure_datetime, " +
    "r.base_fare::text AS base_fare, b.total_seats " +
    "FROM trip t " +
    "JOIN route r ON r.route_id = t.route_id " +
    "JOIN bus b ON b.bus_id = t.bus_id " +
    "ORDER BY t.departure_datetime ASC";

  const customersSql =
    "SELECT customer_id, full_name, phone FROM customer ORDER BY full_name ASC";

  const [bookingsRes, tripsRes, customersRes] = await Promise.all([
    pool.query<BookingRow>(bookingsSql),
    pool.query<TripItem>(tripsSql),
    pool.query<CustomerItem>(customersSql),
  ]);

  const bookings = bookingsRes.rows;
  const trips = tripsRes.rows;
  const customers = customersRes.rows;

  return (
    <div className="space-y-8">
      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          Create New Reservation
        </h2>

        <form
          action={handleCreate}
          className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4"
        >
          <div>
            <label className="mb-1 block font-medium text-slate-700">
              Trip
            </label>
            <select
              name="tripId"
              required
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900"
            >
              <option value="">Select trip</option>
              {trips.map((t) => (
                <option key={t.trip_id} value={t.trip_id}>
                  {t.origin_city} → {t.destination_city} ({t.departure_datetime}
                  ) — ${Number(t.base_fare).toFixed(2)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-700">
              Customer
            </label>
            <select
              name="customerId"
              required
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900"
            >
              <option value="">Select customer</option>
              {customers.map((c) => (
                <option key={c.customer_id} value={c.customer_id}>
                  {c.full_name} ({c.phone})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-700">
              Seat #
            </label>
            <input
              type="number"
              name="seatNumber"
              min={1}
              required
              placeholder="e.g. 12"
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
            >
              Book Seat
            </button>
          </div>
        </form>
      </section>

      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            All Reservations ({bookings.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
              <tr>
                <th className="px-6 py-3">ID</th>
                <th className="px-6 py-3">Passenger</th>
                <th className="px-6 py-3">Route & Trip</th>
                <th className="px-6 py-3">Bus</th>
                <th className="px-6 py-3">Seat</th>
                <th className="px-6 py-3">Fare</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {bookings.map((bk) => (
                <tr key={bk.booking_id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-medium text-slate-700">
                    #{bk.booking_id}
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-900">
                      {bk.full_name}
                    </div>
                    <div className="text-xs text-slate-500">{bk.phone}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-900">
                      {bk.origin_city} → {bk.destination_city}
                    </div>
                    <div className="text-xs text-slate-500">
                      {bk.departure_datetime}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-700">{bk.bus_code}</td>
                  <td className="px-6 py-4 font-semibold text-slate-900">
                    #{bk.seat_number}
                  </td>
                  <td className="px-6 py-4 text-slate-900">
                    ${Number(bk.fare_paid).toFixed(2)}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={
                        "rounded-full px-2.5 py-1 text-xs font-medium " +
                        (bk.status === "Confirmed"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-700")
                      }
                    >
                      {bk.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {bk.status === "Confirmed" ? (
                      <form action={handleCancel}>
                        <input
                          type="hidden"
                          name="bookingId"
                          value={bk.booking_id}
                        />
                        <button
                          type="submit"
                          className="rounded border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                        >
                          Cancel
                        </button>
                      </form>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
              {bookings.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-8 text-center text-slate-500"
                  >
                    No bookings recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default function BookingsPage() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          Bookings & Reservations
        </h1>
        <p className="text-sm text-slate-600">
          Create new seat reservations, view passenger tickets, and cancel
          bookings.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="text-sm text-slate-500">Loading bookings...</div>
        }
      >
        <BookingsContent />
      </Suspense>
    </main>
  );
}