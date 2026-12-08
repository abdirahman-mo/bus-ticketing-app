"use server";

import { revalidatePath } from "next/cache";
import { getDbPool } from "@/lib/db";

export async function createRouteAction(formData: FormData) {
  const originCity = String(formData.get("origin_city") || "").trim();
  const destinationCity = String(formData.get("destination_city") || "").trim();
  const distanceRaw = String(formData.get("distance_km") || "0").trim();
  const fareRaw = String(formData.get("base_fare") || "0").trim();

  if (!originCity || !destinationCity) return;

  const distanceKm = Number.isFinite(Number(distanceRaw)) ? Number(distanceRaw) : 0;
  const baseFare = Number.isFinite(Number(fareRaw)) ? Number(fareRaw) : 0;

  const pool = getDbPool();
  await pool.query(
    "INSERT INTO route (origin_city, destination_city, distance_km, base_fare) VALUES ($1, $2, $3, $4)",
    [originCity, destinationCity, distanceKm, baseFare]
  );

  revalidatePath("/");
  revalidatePath("/routes");
}

export async function deleteRouteAction(formData: FormData) {
  const routeId = Number(formData.get("route_id"));
  if (!Number.isFinite(routeId) || routeId <= 0) return;

  const pool = getDbPool();
  await pool.query("DELETE FROM route WHERE route_id = $1", [routeId]);

  revalidatePath("/");
  revalidatePath("/routes");
}

