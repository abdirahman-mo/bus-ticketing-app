import { Suspense } from "react";
import { getDbPool } from "@/lib/db";
import { CustomerModal } from "./CustomerModal";
import { deleteCustomerAction } from "./actions";

interface CustomerRow {
  customer_id: number;
  full_name: string;
  phone: string | null;
  email: string | null;
}

async function CustomersTable() {
  const pool = getDbPool();
  const res = await pool.query<CustomerRow>(
    "SELECT customer_id, full_name, phone, email FROM customer ORDER BY customer_id ASC"
  );

  return (
    <div className="overflow-x-auto rounded border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
          <tr>
            <th className="px-4 py-3">#</th>
            <th className="px-4 py-3">Full Name</th>
            <th className="px-4 py-3">Phone</th>
            <th className="px-4 py-3">Email</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {res.rows.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                No customers found. Click Add Customer Details + to add one.
              </td>
            </tr>
          ) : (
            res.rows.map((customer) => (
              <tr key={customer.customer_id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium">{customer.customer_id}</td>
                <td className="px-4 py-3 font-semibold text-slate-800">{customer.full_name}</td>
                <td className="px-4 py-3">{customer.phone || "-"}</td>
                <td className="px-4 py-3 text-slate-600">{customer.email || "-"}</td>
                <td className="px-4 py-3">
                  <form action={deleteCustomerAction} className="inline">
                    <input type="hidden" name="customer_id" value={customer.customer_id} />
                    <button
                      type="submit"
                      className="rounded bg-[#DC3545] px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700"
                    >
                      DELETE
                    </button>
                  </form>
                </td>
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
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-800">Customer Status</h1>
        <CustomerModal />
      </div>

      <Suspense
        fallback={
          <div className="rounded border border-slate-200 bg-white p-6 text-sm text-slate-500">
            Loading customers...
          </div>
        }
      >
        <CustomersTable />
      </Suspense>
    </div>
  );
}

