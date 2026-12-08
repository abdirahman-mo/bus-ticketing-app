"use server";

import { revalidatePath } from "next/cache";
import { getDbPool } from "@/lib/db";

export async function createCustomerAction(formData: FormData) {
  const fullName = String(formData.get("full_name") || "").trim();
  const phone = String(formData.get("phone") || "").trim();
  const email = String(formData.get("email") || "").trim();

  if (!fullName) return;

  const pool = getDbPool();
  await pool.query(
    "INSERT INTO customer (full_name, phone, email) VALUES ($1, $2, $3)",
    [fullName, phone || null, email || null]
  );

  revalidatePath("/");
  revalidatePath("/customers");
}

export async function deleteCustomerAction(formData: FormData) {
  const customerId = Number(formData.get("customer_id"));
  if (!Number.isFinite(customerId) || customerId <= 0) return;

  const pool = getDbPool();
  await pool.query("DELETE FROM customer WHERE customer_id = $1", [customerId]);

  revalidatePath("/");
  revalidatePath("/customers");
}

