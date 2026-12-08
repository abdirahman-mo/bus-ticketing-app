"use server";

import { revalidatePath } from "next/cache";
import { getDbPool } from "@/lib/db";

export async function createBusAction(formData: FormData) {
  const busName = String(formData.get("bus_name") || "").trim();
  const totalSeats = Number(formData.get("total_seats") || 40);
  const amenities = String(formData.get("amenities") || "Standard").trim();
  const status = String(formData.get("status") || "Active").trim();

  if (!busName) return;

  const pool = getDbPool();
  await pool.query(
    "INSERT INTO bus (bus_name, total_seats, amenities, status) VALUES ($1, $2, $3, $4)",
    [busName, Number.isFinite(totalSeats) && totalSeats > 0 ? totalSeats : 40, amenities, status]
  );

  revalidatePath("/");
  revalidatePath("/buses");
}

export async function deleteBusAction(formData: FormData) {
  const busName = String(formData.get("bus_name") || "").trim();
  if (!busName) return;

  const pool = getDbPool();
  await pool.query("DELETE FROM bus WHERE bus_name = $1", [busName]);

  revalidatePath("/");
  revalidatePath("/buses");
}

