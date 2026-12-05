"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "Dashboard" },
  { href: "/routes", label: "Routes & Availability" },
  { href: "/bookings", label: "Bookings" },
  { href: "/seats", label: "Seats" },
  { href: "/buses", label: "Buses" },
  { href: "/customers", label: "Customers" },
  { href: "/reports", label: "Reports" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <div>
          <Link href="/" className="text-xl font-bold text-slate-900">
            Selam & Highland Bus System
          </Link>
          <p className="text-xs text-slate-500">
            Dispatch, Fleet, Seat & Reservation Operations
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-2">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                  active
                    ? "bg-blue-600 text-white"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}