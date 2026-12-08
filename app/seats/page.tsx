import { Suspense } from "react";
import Link from "next/link";
import { getDbPool } from "@/lib/db";
import { createBooking } from "@/app/actions/bookings";


interface TripOption {
  trip_id: number;
  origin_city: string;
  destination_city: string;
  departure_datetime: string;
  bus_name: string;
  bus_code: string;
  total_seats: number;
  base_fare: string;
}

interface CustomerOption {
  customer_id: number;
  full_name: string;
  phone: string;
}

interface BookedSeatRow {
  seat_number: number;
  full_name: string;
}

async function handleReserve(formData: FormData) {
  "use server";
  await createBooking(formData);
}

async function SeatsView({
  searchParams,
}: {
  searchParams: Promise<{ tripId?: string }>;
}) {
  const resolvedParams = await searchParams;
  const pool = getDbPool();

  const tripsSql =
    "SELECT t.trip_id, r.origin_city, r.destination_city, " +
    "t.departure_datetime::text AS departure_datetime, " +
    "b.bus_name, b.bus_code, b.total_seats, r.base_fare::text AS base_fare " +
    "FROM trip t " +
    "JOIN route r ON r.route_id = t.route_id " +
    "JOIN bus b ON b.bus_id = t.bus_id " +
    "ORDER BY t.departure_datetime ASC";

  const customersSql =
    "SELECT customer_id, full_name, phone FROM customer ORDER BY full_name ASC";

  const [tripsRes, customersRes] = await Promise.all([
    pool.query<TripOption>(tripsSql),
    pool.query<CustomerOption>(customersSql),
  ]);

  const trips = tripsRes.rows;
  const customers = customersRes.rows;

  const selectedTripId =
    Number(resolvedParams.tripId) || trips[0]?.trip_id || 0;
  const selectedTrip =
    trips.find((t) => t.trip_id === selectedTripId) ?? trips[0];

  let bookedSeats: BookedSeatRow[] = [];
  if (selectedTrip) {
    const bookedSql =
      "SELECT bk.seat_number, c.full_name " +
      "FROM booking bk " +
      "JOIN customer c ON c.customer_id = bk.customer_id " +
      "WHERE bk.trip_id = $1 AND bk.status = 'Confirmed'";
    const bookedRes = await pool.query<BookedSeatRow>(bookedSql, [
      selectedTrip.trip_id,
    ]);
    bookedSeats = bookedRes.rows;
  }

  const bookedMap = new Map<number, string>();
  for (const row of bookedSeats) {
    bookedMap.set(row.seat_number, row.full_name);
  }

  const totalSeats = selectedTrip ? Number(selectedTrip.total_seats) : 0;
  const seatNumbers = Array.from({ length: totalSeats }, (_, i) => i + 1);
  const availableSeatNumbers = seatNumbers.filter((n) => !bookedMap.has(n));

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900">
            Select Trip
          </h2>
          {selectedTrip && (
            <p className="text-xs text-slate-500">
              {selectedTrip.bus_name} ({selectedTrip.bus_code}) ·{" "}
              {selectedTrip.total_seats} seats · $
              {Number(selectedTrip.base_fare).toFixed(2)}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {trips.map((trip) => {
            const isSelected = selectedTrip?.trip_id === trip.trip_id;
            return (
              <Link
                key={trip.trip_id}
                href={"/seats?tripId=" + trip.trip_id}
                className={
                  "rounded-md border px-3 py-1.5 text-sm font-medium transition " +
                  (isSelected
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100")
                }
              >
                {trip.origin_city} → {trip.destination_city} (
                {trip.departure_datetime})
              </Link>
            );
          })}
        </div>
      </div>

      {selectedTrip ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-2">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-slate-900">
                Seat Grid ({bookedMap.size} Taken /{" "}
                {availableSeatNumbers.length} Open)
              </h3>
              <div className="flex items-center gap-4 text-xs text-slate-600">
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-3 w-3 rounded border border-emerald-400 bg-emerald-100" />
                  Open
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-3 w-3 rounded border border-rose-400 bg-rose-100" />
                  Taken
                </span>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6 md:grid-cols-8">
              {seatNumbers.map((seatNum) => {
                const passenger = bookedMap.get(seatNum);
                const isBooked = Boolean(passenger);
                return (
                  <div
                    key={seatNum}
                    title={
                      isBooked
                        ? "Seat #" + seatNum + " - Booked by " + passenger
                        : "Seat #" + seatNum + " - Available"
                    }
                    className={
                      "flex flex-col items-center justify-center rounded-md border py-2.5 text-xs font-semibold " +
                      (isBooked
                        ? "border-rose-300 bg-rose-100 text-rose-800"
                        : "border-emerald-300 bg-emerald-50 text-emerald-800")
                    }
                  >
                    <span>#{seatNum}</span>
                    <span className="mt-0.5 text-[10px] font-normal">
                      {isBooked ? "Taken" : "Open"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <h3 className="mb-3 text-base font-semibold text-slate-900">
              Reserve an Open Seat
            </h3>

            <form action={handleReserve} className="space-y-4 text-sm">
              <input
                type="hidden"
                name="tripId"
                value={selectedTrip.trip_id}
              />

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
                  Available Seat Number
                </label>
                <select
                  name="seatNumber"
                  required
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900"
                >
                  <option value="">Select open seat</option>
                  {availableSeatNumbers.map((num) => (
                    <option key={num} value={num}>
                      Seat #{num}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={availableSeatNumbers.length === 0}
                className="w-full rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                {availableSeatNumbers.length === 0
                  ? "Bus Full"
                  : "Confirm Seat Booking"}
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No trips available to display seats.
        </div>
      )}
    </div>
  );
}

export default function SeatsPage({
  searchParams,
}: {
  searchParams: Promise<{ tripId?: string }>;
}) {
  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          Bus Seat Map & Allocation
        </h1>
        <p className="text-sm text-slate-600">
          Inspect open and reserved seats per trip and book directly.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="text-sm text-slate-500">Loading seat map...</div>
        }
      >
        <SeatsView searchParams={searchParams} />
      </Suspense>
    </main>
  );
}