"use client";

import { useState } from "react";
import { createCustomerAction } from "./actions";

export function CustomerModal() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded bg-[#212529] px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white shadow-xs transition hover:bg-slate-700"
      >
        Add Customer Details +
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h2 className="text-base font-bold text-slate-800">Add A Customer</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-lg font-bold text-slate-400 hover:text-slate-700"
                aria-label="Close modal"
              >
                x
              </button>
            </div>

            <form
              action={async (formData) => {
                await createCustomerAction(formData);
                setOpen(false);
              }}
              className="space-y-4 p-5"
            >
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Full Name
                </label>
                <input
                  name="full_name"
                  type="text"
                  required
                  placeholder="e.g. Abdirahman Mohamed"
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Contact Number
                </label>
                <input
                  name="phone"
                  type="text"
                  placeholder="e.g. +251911000000"
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <input
                  name="email"
                  type="email"
                  placeholder="e.g. passenger@example.com"
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded bg-[#198754] px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

