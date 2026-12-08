"use server";

import { revalidatePath } from "next/cache";
import { getDbPool } from "@/lib/db";

interface TripFareRow {
  total_seats: number;
  base_fare: string;
}

interface ExistingBookingRow {
  booking_id: number;
  status: string;
}

export async function createBooking(formData: FormData) {
  const tripId = Number(formData.get("tripId"));
  const customerId = Number(formData.get("customerId"));
  const seatNumber = Number(formData.get("seatNumber"));

  if (!tripId || !customerId || !seatNumber || seatNumber < 1) {
    return { error: "Please select a valid trip, customer, and seat number." };
  }

  const pool = getDbPool();

  try {
    const tripSql =
      "SELECT b.total_seats, r.base_fare::text AS base_fare " +
      "FROM trip t " +
      "JOIN bus b ON b.bus_id = t.bus_id " +
      "JOIN route r ON r.route_id = t.route_id " +
      "WHERE t.trip_id = $1";

    const tripInfo = await pool.query<TripFareRow>(tripSql, [tripId]);

    if (tripInfo.rows.length === 0) {
      return { error: "Selected trip was not found." };
    }

    const totalSeats = tripInfo.rows[0].total_seats;
    const baseFare = Number(tripInfo.rows[0].base_fare);

    if (seatNumber > totalSeats) {
      return {
        error:
          "Seat #" +
          seatNumber +
          " exceeds this bus capacity (" +
          totalSeats +
          " seats).",
      };
    }

    const existingSql =
      "SELECT booking_id, status FROM booking WHERE trip_id = $1 AND seat_number = $2";
    const existing = await pool.query<ExistingBookingRow>(existingSql, [
      tripId,
      seatNumber,
    ]);

    if (
      existing.rows.length > 0 &&
      existing.rows[0].status === "Confirmed"
    ) {
      return {
        error: "Seat #" + seatNumber + " is already booked for this trip.",
      };
    }

    if (existing.rows.length > 0) {
      const updateSql =
        "UPDATE booking " +
        "SET customer_id = $1, fare_paid = $2, status = 'Confirmed', booked_at = CURRENT_TIMESTAMP " +
        "WHERE booking_id = $3";
      await pool.query(updateSql, [
        customerId,
        baseFare,
        existing.rows[0].booking_id,
      ]);
    } else {
      const insertSql =
        "INSERT INTO booking (trip_id, customer_id, seat_number, fare_paid, status) " +
        "VALUES ($1, $2, $3, $4, 'Confirmed')";
      await pool.query(insertSql, [tripId, customerId, seatNumber, baseFare]);
    }

    revalidatePath("/");
    revalidatePath("/bookings");
    revalidatePath("/seats");
    revalidatePath("/routes");
    revalidatePath("/reports");
    return { success: "Seat #" + seatNumber + " confirmed!" };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to save booking.",
    };
  }
}

export async function cancelBooking(bookingId: number) {
  if (!bookingId) return;
  const pool = getDbPool();
  await pool.query(
    "UPDATE booking SET status = 'Cancelled' WHERE booking_id = $1",
    [bookingId]
  );
  revalidatePath("/");
  revalidatePath("/bookings");
  revalidatePath("/seats");
  revalidatePath("/routes");
  revalidatePath("/reports");
}