"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "Dashboard" },
  { href: "/buses", label: "Buses" },
  { href: "/routes", label: "Routes" },
  { href: "/customers", label: "Customers" },
  { href: "/bookings", label: "Bookings" },
  { href: "/seats", label: "Seats" },
  { href: "/reports", label: "Reports" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full shrink-0 bg-[#163A5F] text-white md:min-h-screen md:w-64">
      <div className="border-b border-white/10 px-5 py-4 text-lg font-bold tracking-wide">
        SBTBS
      </div>

      <div className="flex flex-col items-center border-b border-white/10 px-4 py-6 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-3xl font-bold text-[#163A5F] shadow">
          A
        </div>
        <p className="mt-3 text-sm font-semibold text-white">@admin</p>
        <p className="text-xs text-slate-300">System Administrator</p>
      </div>

      <nav className="flex flex-row flex-wrap gap-1 p-2 md:flex-col md:p-3">
        {navItems.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(item.href + "/");

          return (
            <Link
              key={item.href}
              href={item.href}
              className={
                isActive
                  ? "rounded bg-white px-4 py-2.5 text-sm font-semibold text-[#163A5F] shadow-sm"
                  : "rounded px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10 hover:text-white"
              }
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

