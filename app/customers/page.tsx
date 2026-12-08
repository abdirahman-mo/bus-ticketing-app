import { Suspense } from "react";
import { getDbPool } from "@/lib/db";

interface CustomerRow {
  customer_id: number;
  full_name: string;
  phone: string | null;
  email: string | null;
  booking_count: number;
}

async function CustomersTable() {
  const pool = getDbPool();

  const customersRes = await pool.query<CustomerRow>(
    "SELECT " +
      "c.customer_id, " +
      "c.full_name, " +
      "c.phone, " +
      "c.email, " +
      "COUNT(b.booking_id)::int AS booking_count " +
      "FROM customer c " +
      "LEFT JOIN booking b ON b.customer_id = c.customer_id " +
      "GROUP BY c.customer_id, c.full_name, c.phone, c.email " +
      "ORDER BY c.customer_id ASC"
  );

  const customers = customersRes.rows;

  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950">
          <tr>
            <th className="px-4 py-3">ID</th>
            <th className="px-4 py-3">Full Name</th>
            <th className="px-4 py-3">Phone</th>
            <th className="px-4 py-3">Email</th>
            <th className="px-4 py-3">Bookings</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {customers.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-4 py-8 text-center text-zinc-500">
                No customers found in the database yet.
              </td>
            </tr>
          ) : (
            customers.map((customer) => (
              <tr key={customer.customer_id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                <td className="px-4 py-3 font-medium">#{customer.customer_id}</td>
                <td className="px-4 py-3 font-medium">{customer.full_name}</td>
                <td className="px-4 py-3">{customer.phone || "—"}</td>
                <td className="px-4 py-3">{customer.email || "—"}</td>
                <td className="px-4 py-3">{customer.booking_count}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default function CustomersPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Customers</h1>
        <p className="text-sm text-zinc-500">
          Passenger directory, contact details, and total booking history.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border border-zinc-200 bg-white p-6 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
            Loading customers...
          </div>
        }
      >
        <CustomersTable />
      </Suspense>
    </main>
  );
}