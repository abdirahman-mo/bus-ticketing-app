"use client";

import { useState } from "react";
import { createBusAction } from "./actions";

export function BusModal() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded bg-[#212529] px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white shadow-xs transition hover:bg-slate-700"
      >
        Add Bus Details +
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h2 className="text-base font-bold text-slate-800">Add A Bus</h2>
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
                await createBusAction(formData);
                setOpen(false);
              }}
              className="space-y-4 p-5"
            >
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Bus Number / Name
                </label>
                <input
                  name="bus_name"
                  type="text"
                  required
                  placeholder="e.g. Highland Coach 04"
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Total Seats
                  </label>
                  <input
                    name="total_seats"
                    type="number"
                    min="1"
                    required
                    defaultValue="40"
                    className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Status
                  </label>
                  <select
                    name="status"
                    defaultValue="Active"
                    className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  >
                    <option value="Active">Active</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Amenities
                </label>
                <input
                  name="amenities"
                  type="text"
                  defaultValue="AC, Reclining Seats"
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

