"use server";

import { revalidatePath } from "next/cache";
import { getDbPool } from "@/lib/db";

export async function createBooking(formData: FormData) {
  const tripId = Number(formData.get("trip_id"));
  const customerId = Number(formData.get("customer_id"));
  const seatNumber = Number(formData.get("seat_number"));
  const fareRaw = String(formData.get("fare_paid") || "").trim();

  if (!Number.isFinite(tripId) || tripId <= 0) return;
  if (!Number.isFinite(customerId) || customerId <= 0) return;
  if (!Number.isFinite(seatNumber) || seatNumber <= 0) return;

  const pool = getDbPool();

  let farePaid = Number(fareRaw);
  if (!fareRaw || !Number.isFinite(farePaid) || farePaid < 0) {
    const fareRes = await pool.query<{ base_fare: string | number | null }>(
      "SELECT r.base_fare FROM trip t JOIN route r ON r.route_id = t.route_id WHERE t.trip_id = $1",
      [tripId]
    );
    farePaid = Number(fareRes.rows[0]?.base_fare ?? 0);
  }

  await pool.query(
    "INSERT INTO booking (trip_id, customer_id, seat_number, fare_paid, status) VALUES ($1, $2, $3, $4, \x27Confirmed\x27)",
    [tripId, customerId, seatNumber, farePaid]
  );

  revalidatePath("/");
  revalidatePath("/bookings");
  revalidatePath("/seats");
  revalidatePath("/reports");
}

export async function cancelBooking(bookingId: number) {
  if (!Number.isFinite(bookingId) || bookingId <= 0) return;
  const pool = getDbPool();
  await pool.query(
    "UPDATE booking SET status = \x27Cancelled\x27 WHERE booking_id = $1",
    [bookingId]
  );
  revalidatePath("/");
  revalidatePath("/bookings");
  revalidatePath("/seats");
  revalidatePath("/routes");
  revalidatePath("/reports");
}

export async function deleteBooking(formData: FormData) {
  const bookingId = Number(formData.get("booking_id"));
  if (!Number.isFinite(bookingId) || bookingId <= 0) return;

  const pool = getDbPool();
  await pool.query("DELETE FROM booking WHERE booking_id = $1", [bookingId]);

  revalidatePath("/");
  revalidatePath("/bookings");
  revalidatePath("/seats");
  revalidatePath("/reports");
}

